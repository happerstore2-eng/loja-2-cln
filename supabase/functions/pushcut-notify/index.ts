// Polls each Shopify store that has a Pushcut URL and sends one notification per new order.
// Triggered every minute by pg_cron. Amounts are always shown in USD.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const API_VERSION = "2024-10";
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

let ratesCache: { at: number; rates: Record<string, number> } | null = null;
async function toUsd(amount: number, currency: string): Promise<number> {
  if (!currency || currency === "USD") return amount;
  if (!ratesCache || Date.now() - ratesCache.at > 3600_000) {
    const r = await fetch("https://open.er-api.com/v6/latest/USD").then((x) => x.json()).catch(() => null);
    if (r?.rates) ratesCache = { at: Date.now(), rates: r.rates };
  }
  const rate = ratesCache?.rates?.[currency];
  return rate ? amount / rate : amount;
}

export function buildMessage(items: number, usd: number, name: string) {
  return {
    title: "Nova Venda",
    text: `Você tem um novo pedido de ${items} ${items === 1 ? "item" : "itens"} totalizando $${usd.toFixed(2)} de ${name}.`,
  };
}

async function orderUsd(o: any): Promise<number> {
  const shop = o.current_total_price_set?.shop_money || o.total_price_set?.shop_money;
  const pres = o.current_total_price_set?.presentment_money || o.total_price_set?.presentment_money;
  if (shop?.currency_code === "USD") return Number(shop.amount);
  if (pres?.currency_code === "USD") return Number(pres.amount);
  return toUsd(Number(shop?.amount ?? o.total_price ?? 0), shop?.currency_code || o.currency);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: stores } = await supabase
    .from("shopify_stores")
    .select("id,label,domain,access_token,pushcut_url,pushcut_name,pushcut_since")
    .eq("enabled", true)
    .not("pushcut_url", "is", null);

  let sent = 0;
  for (const s of stores || []) {
    if (!s.pushcut_url) continue;
    const since = s.pushcut_since || new Date(Date.now() - 10 * 60_000).toISOString();
    const url = `https://${s.domain}/admin/api/${API_VERSION}/orders.json?status=any&limit=50&created_at_min=${encodeURIComponent(since)}&fields=id,name,created_at,line_items,total_price,currency,total_price_set,current_total_price_set`;
    const res = await fetch(url, { headers: { "X-Shopify-Access-Token": s.access_token } }).catch(() => null);
    if (!res?.ok) { console.error("[pushcut] shopify", s.domain, res?.status); continue; }
    const orders = (await res.json())?.orders || [];
    for (const o of orders) {
      const key = `${s.id}:${o.id}`;
      const { error: dup } = await supabase.from("pushcut_sent").insert({ order_key: key });
      if (dup) continue; // already notified
      const items = (o.line_items || []).reduce((n: number, li: any) => n + Number(li.quantity || 0), 0);
      const msg = buildMessage(items, await orderUsd(o), s.pushcut_name || s.label);
      const r = await fetch(s.pushcut_url, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(msg),
      }).catch(() => null);
      if (!r?.ok) { await supabase.from("pushcut_sent").delete().eq("order_key", key); continue; }
      sent++;
    }
  }
  return json({ ok: true, sent });
});
