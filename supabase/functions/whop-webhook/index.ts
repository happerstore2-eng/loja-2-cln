// Whop webhook -> server-side Purchase tracking (Meta CAPI + TikTok Events API)
import { createClient } from "npm:@supabase/supabase-js@2";
import { findAttribution, fbUserData, ttUserData } from "../_shared/whop-attribution.ts";
import { recordWhopOrder, whopMemberEmail } from "../_shared/whop-orders.ts";
import { resolveWhopAddress } from "../_shared/whop-address.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function sha256(value: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value.trim().toLowerCase()));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmacHex(secret: string, payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ ok: true, ignored: req.method });

  const raw = await req.text();

  const secret = Deno.env.get("WHOP_WEBHOOK_SECRET");
  if (secret) {
    // Aceita qualquer cabeçalho de assinatura enviado pela Whop.
    let header = "";
    const headerNames: string[] = [];
    for (const [k, v] of req.headers) {
      headerNames.push(k);
      if (!header && /signature/i.test(k)) header = v;
    }

    // Suporta "abc123", "t=<ts>,v1=<hex>" e valores em base64.
    const parts = header.split(",").map((s) => s.trim());
    const ts = parts.find((s) => s.startsWith("t="))?.slice(2) || "";
    const provided = (parts.find((s) => s.startsWith("v1="))?.slice(3) || header).trim();
    const providedHex = provided.toLowerCase();
    let providedFromB64 = "";
    try {
      const bin = atob(provided.replace(/-/g, "+").replace(/_/g, "/"));
      providedFromB64 = Array.from(bin, (c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
    } catch { /* não é base64 */ }

    const candidates = [await hmacHex(secret, raw)];
    if (ts) candidates.push(await hmacHex(secret, `${ts}.${raw}`));

    const valid = Boolean(provided) &&
      candidates.some((c) => timingSafeEqual(c, providedHex) || timingSafeEqual(c, providedFromB64));

    if (!valid) {
      // Nunca devolve erro: a Whop desativa o webhook após respostas não-2xx.
      console.error("whop-webhook: assinatura não confere", {
        headers: headerNames,
        signaturePreview: provided.slice(0, 12),
      });
      return json({ ok: true, unverified: true });
    }
  }


  let body: any;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: true, error: "invalid json" });
  }



  const action = String(body?.action || body?.event || "");
  const p = body?.data || body?.payment || {};
  if (!/succeed|paid|success/i.test(action)) return json({ skipped: action || "no action" });
  if (String(p?.status || "paid").toLowerCase() === "failed") return json({ skipped: "failed payment" });

  const value = Number(p.final_amount ?? p.total ?? p.subtotal ?? 0);
  const currency = String(p.currency || "usd").toUpperCase();
  const qty = Math.max(1, Number(p.metadata?.quantity || p.membership_metadata?.quantity || 1));
  const productId = String(p.product || p.product_id || p.access_pass || "");
  const eventId = String(p.id || crypto.randomUUID());
  let email = String(p.metadata?.customer_email || p.membership_metadata?.customer_email || p.user_email || "").trim();
  if (!email && p.user) email = await whopMemberEmail(String(p.user));

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: pixels } = await sb
    .from("pixel_configs")
    .select("platform,pixel_id,api_token,enabled")
    .eq("enabled", true);

  const results: unknown[] = [];
  const emailHash = email ? await sha256(email) : null;
  const attr = await findAttribution(sb, {
    sessionId: String(p.checkout_session_id || p.checkout_session || p.metadata?.session_id || ""),
    planId: String(p.plan_id || p.plan || ""),
    eventTimeSec: Number(p.paid_at || p.created_at || Math.floor(Date.now() / 1000)),
  });

  for (const px of pixels || []) {
    if (!px.api_token) continue;
    try {
      if (px.platform === "facebook") {
        const r = await fetch(
          `https://graph.facebook.com/v18.0/${px.pixel_id}/events?access_token=${encodeURIComponent(px.api_token)}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              data: [{
                event_name: "Purchase",
                event_time: Number(p.paid_at || p.created_at || Math.floor(Date.now() / 1000)),
                event_id: eventId,
                action_source: "website",
                user_data: fbUserData(emailHash, attr),
                custom_data: {
                  value,
                  currency,
                  num_items: qty,
                  content_type: "product",
                  content_ids: productId ? [productId] : undefined,
                  order_id: eventId,
                },
              }],
            }),
          },
        );
        results.push({ pixel: px.pixel_id, status: r.status });
      } else if (px.platform === "tiktok") {
        const r = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Access-Token": px.api_token },
          body: JSON.stringify({
            event_source: "web",
            event_source_id: px.pixel_id,
            data: [{
              event: "CompletePayment",
              event_time: Number(p.paid_at || p.created_at || Math.floor(Date.now() / 1000)),
              event_id: eventId,
              user: ttUserData(emailHash, attr),
              properties: {
                value,
                currency,
                contents: productId ? [{ content_id: productId, quantity: qty, price: value / qty }] : undefined,
                content_type: "product",
                order_id: eventId,
              },
            }],
          }),
        });
        results.push({ pixel: px.pixel_id, status: r.status });
      }
    } catch (e) {
      results.push({ pixel: px.pixel_id, error: String((e as Error).message) });
    }
  }

  // Registra o pedido e envia a confirmação por e-mail (idempotente).
  try {
    await recordWhopOrder(sb, {
      paymentId: eventId,
      email,
      customerName: String(p.metadata?.customer_name || p.membership_metadata?.customer_name || ""),
      planId: String(p.plan_id || p.plan || ""),
      amount: value,
      currency,
      quantity: qty,
      paidAtSec: Number(p.paid_at || p.created_at || Math.floor(Date.now() / 1000)),
      shippingAddress: resolveWhopAddress(p),
    });
  } catch (e) {
    console.error("recordWhopOrder failed:", (e as Error).message);
  }

  return json({ ok: true, event_id: eventId, value, currency, sent: results });
});
