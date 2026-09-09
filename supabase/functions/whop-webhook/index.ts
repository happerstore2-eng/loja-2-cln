// Whop webhook -> server-side Purchase tracking (Meta CAPI + TikTok Events API)
import { createClient } from "npm:@supabase/supabase-js@2";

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

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method not allowed" }, 405);

  let body: any;
  try {
    body = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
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
  const email = String(p.metadata?.customer_email || p.membership_metadata?.customer_email || p.user_email || "");

  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: pixels } = await sb
    .from("pixel_configs")
    .select("platform,pixel_id,api_token,enabled")
    .eq("enabled", true);

  const results: unknown[] = [];
  const emailHash = email ? await sha256(email) : null;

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
                user_data: emailHash ? { em: [emailHash] } : {},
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
              user: emailHash ? { email: emailHash } : {},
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

  return json({ ok: true, event_id: eventId, value, currency, sent: results });
});
