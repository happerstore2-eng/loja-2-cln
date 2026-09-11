// Temporário: completa e-mails dos pedidos a partir da Whop, envia o rastreio
// para a Whop e dispara o e-mail de "pedido enviado".
import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { pushTrackingToWhop, trackingUrlFor } from "../_shared/whop-orders.ts";

const TOKEN = "fix-tracking-9f2a1c7b";

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), {
    status: s,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if ((req.headers.get("x-fix-token") || "") !== TOKEN) return json({ error: "unauthorized" }, 401);

  const apiKey = Deno.env.get("WHOP_API_KEY");
  if (!apiKey) return json({ error: "missing WHOP_API_KEY" }, 500);


  if (new URL(req.url).searchParams.get("probe") === "1") {
    const uid = "user_N5cxbJNoOEQxQ";
    const mem = "mem_6JHklxPgnkFaMI";
    const urls = [
      `https://api.whop.com/api/v2/users/${uid}`,
      `https://api.whop.com/api/v2/members/${uid}`,
      `https://api.whop.com/api/v2/memberships/${mem}`,
      `https://api.whop.com/api/v5/company/members/${uid}`,
    ];
    const probes: unknown[] = [];
    for (const u of urls) {
      const r = await fetch(u, { headers: { Authorization: `Bearer ${apiKey}` } });
      probes.push({ u, status: r.status, body: (await r.text()).slice(0, 600) });
    }
    return json({ probes });
  }

  const sb = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  // 1) Carrega pagamentos da Whop (várias páginas) para completar e-mail/nome.
  const byId = new Map<string, any>();
  for (let page = 1; page <= 5; page++) {
    const res = await fetch(`https://api.whop.com/api/v2/payments?page=${page}&per=50`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (!res.ok) break;
    const data = (await res.json())?.data || [];
    for (const p of data) byId.set(String(p.id), p);
    if (data.length < 50) break;
  }

  const { data: orders, error } = await sb
    .from("whop_orders")
    .select("payment_id, order_number, email, customer_name, tracking_code, shipped_email_sent_at");
  if (error) return json({ error: error.message }, 500);

  const out: unknown[] = [];

  for (const o of orders || []) {
    const p = byId.get(o.payment_id);
    let email = o.email || "";
    let name = o.customer_name || "";

    if (p) {
      const pe = String(
        p.metadata?.customer_email || p.user_email || p.email || p.user?.email || "",
      ).trim();
      const pn = String(
        p.metadata?.customer_name ||
          [p.billing_first_name, p.billing_last_name].filter(Boolean).join(" ") ||
          p.shipping_address?.name || p.billing_address?.name || "",
      ).trim();
      const patch: Record<string, unknown> = {};
      if (!email && pe) { email = pe; patch.email = pe; }
      if (!name && pn) { name = pn; patch.customer_name = pn; }
      if (Object.keys(patch).length) {
        await sb.from("whop_orders").update(patch).eq("payment_id", o.payment_id);
      }
    }

    const code = String(o.tracking_code || "").trim();
    if (!code) continue;

    const whop = await pushTrackingToWhop(o.payment_id, code);

    let emailed = false;
    if (email && !o.shipped_email_sent_at) {
      const url = trackingUrlFor(code);
      const { error: e2 } = await sb.functions.invoke("send-transactional-email", {
        body: {
          templateName: "order-shipped",
          recipientEmail: email,
          idempotencyKey: `whop-shipped-${o.payment_id}-${code}`,
          templateData: {
            orderNumber: o.order_number,
            customerName: name || undefined,
            trackingCode: code,
            trackingUrl: url,
            siteTrackingUrl: `https://panthari-oficial.com/tracking?nums=${encodeURIComponent(code)}`,
          },
        },
      });
      if (!e2) {
        emailed = true;
        await sb
          .from("whop_orders")
          .update({ shipped_email_sent_at: new Date().toISOString(), tracking_url: url })
          .eq("payment_id", o.payment_id);
      } else {
        out.push({ order: o.order_number, emailError: e2.message });
      }
    }

    out.push({ order: o.order_number, email: email || null, code, whop, emailed });
  }

  const sample = byId.get("pay_wyek7W462kUUkT") || [...byId.values()][0] || null;
  return json({ foundPayments: byId.size, sample, results: out });
});
