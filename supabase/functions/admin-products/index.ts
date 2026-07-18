// Admin CRUD for admin_products (products managed in /admin/products).
import { corsHeaders as baseCors } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  ...baseCors,
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
};

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), {
    status: s,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

function slugify(s: string) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 80);
}

async function syncProductCost(
  sb: any,
  handle: string,
  title: string,
  cost: number | null,
) {
  const productId = `admin:${handle}`;
  if (cost == null || !Number.isFinite(cost)) {
    await sb.from("product_costs").delete().eq("product_id", productId);
    return;
  }

  const syntheticSku = `product-${productId}`;
  const { data: existing, error: lookupError } = await sb
    .from("product_costs")
    .select("sku")
    .eq("product_id", productId)
    .maybeSingle();
  if (lookupError) throw lookupError;

  if (existing?.sku) {
    const { error } = await sb
      .from("product_costs")
      .update({ product_title: title, name: title, cost, updated_at: new Date().toISOString() })
      .eq("product_id", productId);
    if (error) throw error;
    return;
  }

  const { error } = await sb
    .from("product_costs")
    .insert({ sku: syntheticSku, product_id: productId, product_title: title, name: title, cost });
  if (error) throw error;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const provided = req.headers.get("x-admin-password") || "";
    if (!adminPwd || provided !== adminPwd) return json({ error: "unauthorized" }, 401);

    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (action === "verify") return json({ ok: true });

    if (action === "list") {
      const { data, error } = await sb
        .from("admin_products")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return json({ products: data || [] });
    }

    if (action === "upsert") {
      const p = body.product || {};
      const title = String(p.title || "").trim();
      if (!title) return json({ error: "title required" }, 400);
      const handle = String(p.handle || "").trim() || slugify(title);
      const price = Number(p.price ?? 0);
      const compareAt = p.compare_at === "" || p.compare_at == null ? null : Number(p.compare_at);
      const cost = p.cost === "" || p.cost == null ? null : Number(p.cost);
      const images = Array.isArray(p.images) ? p.images.filter((x: unknown) => typeof x === "string" && x.length > 0) : [];

      const reviewSlotKey = p.review_slot_key ? String(p.review_slot_key) : handle;

      const row = {
        handle,
        title,
        vendor: String(p.vendor || ""),
        description: String(p.description || ""),
        price,
        compare_at: compareAt,
        images,
        cost,
        review_slot_key: reviewSlotKey,
        show_on_home: p.show_on_home !== false,
        sort_order: Number.isFinite(Number(p.sort_order)) ? Number(p.sort_order) : 0,
      };

      if (p.id) {
        const { data: before, error: beforeError } = await sb
          .from("admin_products")
          .select("handle")
          .eq("id", p.id)
          .maybeSingle();
        if (beforeError) throw beforeError;

        const { data, error } = await sb
          .from("admin_products")
          .update(row)
          .eq("id", p.id)
          .select()
          .single();
        if (error) throw error;
        if (before?.handle && before.handle !== handle) {
          await sb.from("product_costs").delete().eq("product_id", `admin:${before.handle}`);
        }
        await syncProductCost(sb, handle, title, cost);
        return json({ product: data });
      }

      const { data, error } = await sb
        .from("admin_products")
        .insert(row)
        .select()
        .single();
      if (error) throw error;
      await syncProductCost(sb, handle, title, cost);
      return json({ product: data });
    }

    if (action === "delete") {
      const id = String(body.id || "");
      if (!id) return json({ error: "id required" }, 400);
      const { data: existing, error: lookupError } = await sb
        .from("admin_products")
        .select("handle")
        .eq("id", id)
        .maybeSingle();
      if (lookupError) throw lookupError;
      const { error } = await sb.from("admin_products").delete().eq("id", id);
      if (error) throw error;
      if (existing?.handle) {
        await sb.from("product_costs").delete().eq("product_id", `admin:${existing.handle}`);
      }
      return json({ ok: true });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error("admin-products error", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});
