import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

Deno.serve(async () => {
  const token = Deno.env.get("WHOP_API_KEY")!;
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const products: { id: string; title: string }[] = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`https://api.whop.com/api/v2/products?per=50&page=${page}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!r.ok) return new Response(await r.text(), { status: 500 });
    const j = await r.json();
    for (const p of j.data || []) products.push({ id: String(p.id), title: String(p.name || p.title || p.id) });
    const total = Number(j.pagination?.total_page || j.pagination?.total_pages || 1);
    if (page >= total) break;
  }

  const costFor = (title: string): number | null => {
    const t = title.toLowerCase();
    if (t.includes("toothbrush") || t.includes("camerajet") || t.includes("dyson")) return 18;
    if (t.includes("25")) return 53;
    return null;
  };

  const out: any[] = [];
  for (const p of products) {
    const key = `whop:${p.id}`;
    const { data: ex } = await sb.from("product_costs").select("product_id,cost").eq("product_id", key).maybeSingle();
    const seed = costFor(p.title);
    if (ex) {
      if (seed != null && Number(ex.cost || 0) === 0) {
        await sb.from("product_costs").update({ cost: seed, product_title: p.title, name: p.title }).eq("product_id", key);
        out.push({ key, title: p.title, cost: seed, action: "updated" });
      } else out.push({ key, title: p.title, cost: ex.cost, action: "kept" });
      continue;
    }
    await sb.from("product_costs").insert({
      sku: `whop-${p.id}`, product_id: key, product_title: p.title, name: p.title, cost: seed ?? 0,
    });
    out.push({ key, title: p.title, cost: seed ?? 0, action: "created" });
  }

  return new Response(JSON.stringify({ count: products.length, out }, null, 2), {
    headers: { "Content-Type": "application/json" },
  });
});
