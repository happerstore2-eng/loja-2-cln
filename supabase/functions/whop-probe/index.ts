// ===== Whop: paid payments normalized to the Shopify order shape =====
let whopProductNames: Map<string, string> | null = null;

async function loadWhopProductNames(token: string): Promise<Map<string, string>> {
  if (whopProductNames) return whopProductNames;
  const map = new Map<string, string>();
  try {
    const r = await fetch("https://api.whop.com/api/v2/products?per=50&page=1", {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (r.ok) {
      const j = await r.json();
      for (const p of j.data || []) {
        if (p?.id) map.set(String(p.id), String(p.name || p.title || p.id));
      }
    }
  } catch (e) {
    console.warn("[whop products]", (e as Error).message);
  }
  whopProductNames = map;
  return map;
}

async function fetchWhopOrders(token: string, sinceIso: string): Promise<any[]> {
  const sinceSec = Math.floor(new Date(sinceIso).getTime() / 1000);
  const names = await loadWhopProductNames(token);
  const out: any[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`https://api.whop.com/api/v2/payments?per=50&page=${page}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) throw new Error(`whop ${r.status}: ${(await r.text()).slice(0, 200)}`);
    const j = await r.json();
    const rows: any[] = j.data || [];
    let older = false;
    for (const p of rows) {
      const created = Number(p.created_at || 0);
      if (created && created < sinceSec) { older = true; continue; }
      if (String(p.status || "").toLowerCase() !== "paid") continue;
      const revenue = Number(p.final_amount ?? p.total ?? 0);
      const refunded = Number(p.refunded_amount || 0);
      if (revenue <= 0) continue;
      const qty = Math.max(1, Number(p.metadata?.quantity || p.membership_metadata?.quantity || 1));
      const productId = String(p.product || p.access_pass || "");
      out.push({
        id: p.id,
        name: p.id,
        created_at: new Date(created * 1000).toISOString(),
        cancelled_at: refunded >= revenue ? new Date(created * 1000).toISOString() : null,
        financial_status: refunded > 0 ? "refunded" : "paid",
        total_price: revenue - refunded,
        currency: String(p.currency || "usd").toUpperCase(),
        line_items: [{
          title: names.get(productId) || productId || "Whop product",
          quantity: qty,
          price: qty > 0 ? Number(p.subtotal ?? revenue) / qty : Number(p.subtotal ?? revenue),
          product_id: `whop:${productId}`,
          variant_id: null,
          sku: null,
        }],
      });
    }
    const totalPages = Number(j.pagination?.total_page || j.pagination?.total_pages || 1);
    if (older || page >= totalPages) break;
  }
  return out;
}

Deno.serve(async () => {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  try {
    const orders = await fetchWhopOrders(Deno.env.get("WHOP_API_KEY")!, since);
    return new Response(JSON.stringify(orders, null, 2), { headers: { "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500 });
  }
});
