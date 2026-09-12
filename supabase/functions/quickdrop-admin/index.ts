// Admin: mapeamento de produtos e envio de pedidos para a Quickdrop.
import { createClient } from "npm:@supabase/supabase-js@2";
import { forwardOrderToQuickdrop, quickdropCall, QUICKDROP_PANTHARI_SHOP_ID } from "../_shared/quickdrop.ts";
import { resolveWhopAddress } from "../_shared/whop-address.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const provided = req.headers.get("x-admin-password") || "";
    const bearer = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const body = await req.json().catch(() => ({}));
    const authorized = (adminPwd && provided === adminPwd) || (serviceKey && bearer === serviceKey);
    if (!authorized) return json({ error: "unauthorized" }, 401);
    const action = String(body.action || "");

    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (action === "list") {
      const [{ data: products }, { data: orders }] = await Promise.all([
        sb.from("quickdrop_products").select("*").order("plan_id"),
        sb
          .from("whop_orders")
          .select(
            "payment_id, order_number, plan_id, product_name, customer_name, email, quantity, amount, currency, paid_at, shipping_address, quickdrop_order_no, quickdrop_sent_at, quickdrop_error",
          )
          .order("paid_at", { ascending: false })
          .limit(200),
      ]);
      return json({ products: products || [], orders: orders || [], shopId: QUICKDROP_PANTHARI_SHOP_ID });
    }

    if (action === "save_product") {
      const planId = String(body.plan_id || "").trim();
      if (!planId) return json({ error: "plan_id required" }, 400);
      const { error } = await sb.from("quickdrop_products").upsert({
        plan_id: planId,
        product_name: String(body.product_name || ""),
        sku: String(body.sku || "").trim(),
        supplier_product_id: String(body.supplier_product_id || "").trim(),
        supplier_variant_id: String(body.supplier_variant_id || "").trim() || null,
        view_url: String(body.view_url || "").trim(),
        image_url: String(body.image_url || "").trim(),
        quoted_price: Number(body.quoted_price || 0),
      });
      if (error) throw error;
      return json({ ok: true });
    }

    if (action === "delete_product") {
      const planId = String(body.plan_id || "");
      const { error } = await sb.from("quickdrop_products").delete().eq("plan_id", planId);
      if (error) throw error;
      return json({ ok: true });
    }

    if (action === "save_address") {
      const paymentId = String(body.payment_id || "");
      if (!paymentId) return json({ error: "payment_id required" }, 400);
      const a = (body.address || {}) as Record<string, unknown>;
      const address = {
        name: String(a.name || ""),
        line1: String(a.line1 || ""),
        line2: String(a.line2 || ""),
        city: String(a.city || ""),
        state: String(a.state || ""),
        postal_code: String(a.postal_code || ""),
        country: String(a.country || ""),
      };
      const { error } = await sb
        .from("whop_orders")
        .update({ shipping_address: address })
        .eq("payment_id", paymentId);
      if (error) throw error;
      if (body.send) {
        return json(await forwardOrderToQuickdrop(sb, paymentId, { force: true }));
      }
      return json({ ok: true });
    }

    if (action === "send_order") {
      const paymentId = String(body.payment_id || "");
      if (!paymentId) return json({ error: "payment_id required" }, 400);
      return json(await forwardOrderToQuickdrop(sb, paymentId, { force: Boolean(body.force) }));
    }

    if (action === "send_pending") {
      const { data: pending } = await sb
        .from("whop_orders")
        .select("payment_id")
        .is("quickdrop_order_no", null)
        .limit(100);
      const results = [];
      for (const o of pending || []) {
        results.push({ payment_id: o.payment_id, ...(await forwardOrderToQuickdrop(sb, o.payment_id)) });
      }
      return json({ results });
    }

    if (action === "backfill_addresses") {
      const key = Deno.env.get("WHOP_API_KEY") || "";
      const { data: pending } = await sb
        .from("whop_orders")
        .select("payment_id, shipping_address")
        .is("quickdrop_order_no", null)
        .limit(50);
      const out: unknown[] = [];
      for (const o of pending || []) {
        const r = await fetch(`https://api.whop.com/api/v2/payments/${o.payment_id}`, {
          headers: { Authorization: `Bearer ${key}` },
        });
        if (!r.ok) {
          out.push({ payment_id: o.payment_id, ok: false, reason: `whop ${r.status}` });
          continue;
        }
        const p = await r.json();
        const addr = resolveWhopAddress(p);
        if (!addr) {
          out.push({ payment_id: o.payment_id, ok: false, reason: "sem endereço na Whop" });
          continue;
        }
        await sb.from("whop_orders").update({ shipping_address: addr }).eq("payment_id", o.payment_id);
        out.push({
          payment_id: o.payment_id,
          ...(await forwardOrderToQuickdrop(sb, o.payment_id, { force: true })),
        });
      }
      return json({ out });
    }

    if (action === "whop_raw") {
      const key = Deno.env.get("WHOP_API_KEY") || "";
      const pid = String(body.payment_id || "");
      const urls = pid
        ? [
          `https://api.whop.com/api/v2/payments/${pid}`,
          `https://api.whop.com/api/v5/company/payments/${pid}`,
        ]
        : ["https://api.whop.com/api/v2/payments?page=1&per=3"];
      const out: unknown[] = [];
      for (const u of urls) {
        const r = await fetch(u, { headers: { Authorization: `Bearer ${key}` } });
        const t = await r.text();
        out.push({ url: u, status: r.status, body: t.slice(0, 4000) });
      }
      return json({ out });
    }

    if (action === "test_connection") {
      const res = await quickdropCall("/customopen/queryorder", {
        ShopId: QUICKDROP_PANTHARI_SHOP_ID,
        BeginOrderTime: new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 19).replace("T", " "),
        EndOrderTime: new Date(Date.now() + 864e5).toISOString().slice(0, 19).replace("T", " "),
        PageIndex: 1,
        PageSize: 1,
      });
      return json({ ok: !res.HasError, message: res.Message });
    }

    if (action === "qd_raw") {
      const path = String(body.path || "");
      const payload = (body.payload || {}) as Record<string, unknown>;
      if (!path.startsWith("/customopen/")) return json({ error: "invalid path" }, 400);
      const res = await quickdropCall(path, payload);
      return json(res);
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message) }, 500);
  }
});
