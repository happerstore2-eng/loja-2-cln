// Admin: lista pedidos Whop e envia e-mail de rastreio ao subir os códigos.
import { createClient } from "npm:@supabase/supabase-js@2";
import { applyTracking } from "../_shared/whop-orders.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-admin-password",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), {
    status: s,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const adminPwd = Deno.env.get("CHECKOUT_ADMIN_PASSWORD") || "";
    const provided = req.headers.get("x-admin-password") || "";
    if (!adminPwd || provided !== adminPwd) return json({ error: "unauthorized" }, 401);

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "");

    const sb = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    if (action === "list") {
      const { data, error } = await sb
        .from("whop_orders")
        .select("*")
        .order("paid_at", { ascending: false })
        .limit(300);
      if (error) throw error;
      return json({ orders: data || [] });
    }

    // Upload em lote: linhas "identificador,codigo" (identificador = e-mail,
    // número do pedido ou id do pagamento). Envia o e-mail de envio na hora.
    if (action === "upload_tracking") {
      const raw = String(body.text || "");
      const lines = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (!lines.length) return json({ error: "nothing to import" }, 400);

      const { data: orders, error } = await sb
        .from("whop_orders")
        .select("payment_id, order_number, email, customer_name, plan_id, product_name, tracking_code, shipped_email_sent_at");
      if (error) throw error;

      const results: unknown[] = [];
      for (const line of lines.slice(0, 500)) {
        const parts = line.split(/[,;\t]+/).map((p) => p.trim()).filter(Boolean);
        if (parts.length < 2) {
          results.push({ line, ok: false, reason: "formato inválido" });
          continue;
        }
        const key = parts[0].toLowerCase();
        const code = parts[1];
        const order = (orders || []).find(
          (o) =>
            String(o.payment_id).toLowerCase() === key ||
            String(o.order_number || "").toLowerCase() === key ||
            String(o.email || "").toLowerCase() === key ||
            String(o.customer_name || "").trim().toLowerCase() === key,
        );
        if (!order) {
          results.push({ line, ok: false, reason: "pedido não encontrado" });
          continue;
        }
        const r = await applyTracking(sb, order as any, code);
        results.push({ line, ok: true, ...r });
      }
      return json({ results });
    }

    if (action === "send_tracking") {
      const paymentId = String(body.payment_id || "");
      const code = String(body.tracking_code || "").trim();
      if (!paymentId || !code) return json({ error: "missing fields" }, 400);
      const { data: order, error } = await sb
        .from("whop_orders")
        .select("payment_id, order_number, email, customer_name, plan_id, product_name, tracking_code, shipped_email_sent_at")
        .eq("payment_id", paymentId)
        .maybeSingle();
      if (error) throw error;
      if (!order) return json({ error: "order not found" }, 404);
      return json(await applyTracking(sb, order as any, code));
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    console.error(e);
    return json({ error: String((e as Error).message) }, 500);
  }
});
