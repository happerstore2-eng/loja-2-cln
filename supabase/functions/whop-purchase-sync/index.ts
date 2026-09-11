// Fallback tracking: polls Whop payments and sends Purchase events to
// Meta CAPI + TikTok Events API for any paid order not yet reported.
import { createClient } from "npm:@supabase/supabase-js@2";
import { findAttribution, fbUserData, ttUserData } from "../_shared/whop-attribution.ts";
import { recordWhopOrder, whopMemberEmail } from "../_shared/whop-orders.ts";
import { forwardOrderToQuickdrop } from "../_shared/quickdrop.ts";
import { resolveWhopAddress } from "../_shared/whop-address.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-internal-key",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
};

const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

async function sha256(value: string) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value.trim().toLowerCase()),
  );
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sendPurchase(
  sb: ReturnType<typeof createClient>,
  p: {
    eventId: string;
    value: number;
    currency: string;
    qty: number;
    productId: string;
    email: string;
    eventTime: number;
    sessionId?: string;
    planId?: string;
  },
) {
  const { data: pixels } = await sb
    .from("pixel_configs")
    .select("platform,pixel_id,api_token,enabled")
    .eq("enabled", true);

  const emailHash = p.email ? await sha256(p.email) : null;
  const attr = await findAttribution(sb, {
    sessionId: p.sessionId,
    planId: p.planId,
    eventTimeSec: p.eventTime,
  });
  const results: unknown[] = [];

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
                event_time: p.eventTime,
                event_id: p.eventId,
                action_source: "website",
                event_source_url: "https://panthari-oficial.com",
                user_data: fbUserData(emailHash, attr),
                custom_data: {
                  value: p.value,
                  currency: p.currency,
                  num_items: p.qty,
                  content_type: "product",
                  content_ids: p.productId ? [p.productId] : undefined,
                  order_id: p.eventId,
                },
              }],
            }),
          },
        );
        results.push({ pixel: px.pixel_id, status: r.status, body: (await r.text()).slice(0, 300) });
      } else if (px.platform === "tiktok") {
        const r = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Access-Token": px.api_token },
          body: JSON.stringify({
            event_source: "web",
            event_source_id: px.pixel_id,
            data: [{
              event: "CompletePayment",
              event_time: p.eventTime,
              event_id: p.eventId,
              page: { url: "https://panthari-oficial.com" },
              user: ttUserData(emailHash, attr),
              properties: {
                value: p.value,
                currency: p.currency,
                contents: p.productId
                  ? [{ content_id: p.productId, quantity: p.qty, price: p.value / p.qty }]
                  : undefined,
                content_type: "product",
                order_id: p.eventId,
              },
            }],
          }),
        });
        results.push({ pixel: px.pixel_id, status: r.status, body: (await r.text()).slice(0, 300) });
      }
    } catch (e) {
      results.push({ pixel: px.pixel_id, error: String((e as Error).message) });
    }
  }
  return results;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
  const syncKey = Deno.env.get("WHOP_SYNC_KEY") || "";
  const provided = req.headers.get("x-internal-key") || "";
  const ok = provided === serviceKey ||
    (syncKey && provided === syncKey) ||
    (adminPwd && provided === adminPwd);
  if (!ok) {
    return json({ error: "unauthorized" }, 401);
  }

  const apiKey = Deno.env.get("WHOP_API_KEY");
  if (!apiKey) return json({ error: "missing WHOP_API_KEY" }, 500);

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, serviceKey);

  const res = await fetch("https://api.whop.com/api/v2/payments?page=1&per=50", {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`whop payments failed [${res.status}]: ${text.slice(0, 300)}`);
    return json({ error: "whop request failed", status: res.status, details: text.slice(0, 300) }, res.status);
  }
  const payments = (JSON.parse(text)?.data || []) as any[];

  const sent: unknown[] = [];
  for (const p of payments) {
    const status = String(p.status || "").toLowerCase();
    if (status && !/paid|succe/.test(status)) continue;
    const paymentId = String(p.id || "");
    if (!paymentId) continue;

    const value = Number(p.final_amount ?? p.subtotal ?? 0);
    const currency = String(p.currency || "usd").toUpperCase();
    const qty = Math.max(1, Number(p.metadata?.quantity || 1));
    const eventTime = Number(p.paid_at || p.created_at || Math.floor(Date.now() / 1000));
    let email = String(
      p.metadata?.customer_email || p.user_email || p.email || p.user?.email || "",
    ).trim();
    if (!email && p.user) email = await whopMemberEmail(String(p.user));

    // Registra o pedido e dispara o e-mail de confirmação (uma única vez).
    try {
      await recordWhopOrder(sb, {
        paymentId,
        email,
        customerName: String(
          p.metadata?.customer_name ||
            [p.billing_first_name, p.billing_last_name].filter(Boolean).join(" ") ||
            p.shipping_address?.name || p.billing_address?.name || "",
        ),
        planId: String(p.plan_id || p.plan || ""),
        amount: value,
        currency,
        quantity: qty,
        paidAtSec: eventTime,
        shippingAddress: resolveWhopAddress(p),
      });
    } catch (e) {
      console.error("recordWhopOrder failed:", (e as Error).message);
    }

    const { data: exists } = await sb
      .from("whop_events_sent")
      .select("payment_id")
      .eq("payment_id", paymentId)
      .maybeSingle();
    if (exists) continue;

    const results = await sendPurchase(sb, {
      eventId: paymentId,
      value,
      currency,
      qty,
      productId: String(p.product || p.product_id || p.plan_id || ""),
      email,
      eventTime,
      sessionId: String(p.checkout_session_id || p.checkout_session || p.metadata?.session_id || ""),
      planId: String(p.plan_id || p.plan || ""),
    });

    await sb.from("whop_events_sent").insert({ payment_id: paymentId, value, currency });

    sent.push({ payment_id: paymentId, value, currency, results });
  }
  // Reenvia automaticamente os pedidos pagos que ainda não entraram na Quickdrop
  // (ex.: produto que ainda não estava mapeado na hora da compra).
  const retried: unknown[] = [];
  const { data: pending } = await sb
    .from("whop_orders")
    .select("payment_id")
    .is("quickdrop_order_no", null)
    .not("paid_at", "is", null)
    .order("paid_at", { ascending: false })
    .limit(25);
  for (const o of pending || []) {
    try {
      retried.push({ payment_id: o.payment_id, ...(await forwardOrderToQuickdrop(sb, o.payment_id)) });
    } catch (e) {
      retried.push({ payment_id: o.payment_id, ok: false, reason: (e as Error).message });
    }
  }

  return json({ ok: true, checked: payments.length, sent, quickdrop_retried: retried });
});

