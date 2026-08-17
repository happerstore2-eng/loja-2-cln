import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

/**
 * Forwards a normalized COD order to Mastershop.
 * API docs: https://documenter.getpostman.com/view/33212980/2sB3WnxNAk
 * Endpoint: POST https://prod.api.mastershop.com/api/orders
 * Auth header: ms-api-key: <MASTERSHOP_API_KEY>
 */

const BASE_URL = "https://prod.api.mastershop.com";
const ORDERS_PATH = "/api/orders";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // Internal-only: require the service-role key as bearer token.
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  const auth = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!serviceKey || auth !== serviceKey) {
    return json({ error: "Unauthorized" }, 401);
  }

  const apiKey = Deno.env.get("MASTERSHOP_API_KEY");
  if (!apiKey) {
    console.warn("[ms-forward-order] MASTERSHOP_API_KEY missing — skipping");
    return json({ skipped: "MASTERSHOP_API_KEY not configured" }, 200);
  }

  let o: any;
  try {
    o = await req.json();
  } catch {
    return json({ error: "invalid json" }, 400);
  }

  const firstName = String(o?.customer?.nombres || "").trim();
  const lastName = String(o?.customer?.apellidos || "").trim();
  const fullName = [firstName, lastName].filter(Boolean).join(" ") || firstName || "Cliente";
  const phone = String(o?.customer?.telefono || "").replace(/\D/g, "");
  const email = String(o?.customer?.email || "").trim() || `${phone || "sincorreo"}@sin-correo.co`;

  const address = {
    country: "CO",
    state: String(o?.shipping?.departamento || ""),
    city: String(o?.shipping?.ciudad || ""),
    address1: String(o?.shipping?.direccion || ""),
    address2: null,
    company: null,
    zip: null,
    full_name: fullName,
    first_name: firstName || fullName,
    last_name: lastName || ".",
    phone,
  };

  const quantity = Number(o.cantidad) || 1;
  const unitPrice = Number(o.unit_price) || 0;
  const total = Number(o.total) || unitPrice * quantity;

  const productIdNum = parseInt(String(o.product_id || "").replace(/\D/g, ""), 10);
  const variantIdNum = parseInt(String(o.variant_id || "").replace(/\D/g, ""), 10);

  const payload: Record<string, unknown> = {
    id_order: String(o.identificador),
    notes: o.nota ? [String(o.nota)] : [],
    tags: [String(o.source || "cod")],
    shipping_address: address,
    billing_address: address,
    order_transaction: {
      total,
      currency: o.currency || "COP",
      payment_method: "cod",
    },
    customer: {
      full_name: fullName,
      first_name: firstName || fullName,
      last_name: lastName || ".",
      email,
      phone,
      tags: [],
      documentType: null,
      documentNumber: null,
    },
    order_items: [
      {
        id_product: Number.isFinite(productIdNum) ? productIdNum : null,
        id_variant: Number.isFinite(variantIdNum) ? variantIdNum : null,
        quantity,
        sku: String(o.variant_id || o.product_id || ""),
        name: [o.product_name, o.color, o.talla].filter(Boolean).join(" ") || String(o.product_id || "Producto"),
        weight: 1,
        price: unitPrice,
      },
    ],
  };

  console.log("[ms-forward-order] →", o.identificador, JSON.stringify(payload).slice(0, 800));

  try {
    const r = await fetch(`${BASE_URL}${ORDERS_PATH}`, {
      method: "POST",
      headers: {
        "ms-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    const text = await r.text();
    const parsed = safeJson(text);
    if (!r.ok) {
      console.error("[ms-forward-order] FAIL", r.status, typeof parsed === "string" ? parsed.slice(0, 800) : JSON.stringify(parsed).slice(0, 800));
    } else {
      console.log("[ms-forward-order] OK", r.status, typeof parsed === "string" ? parsed.slice(0, 400) : JSON.stringify(parsed).slice(0, 400));
    }
    return json({ status: r.status, ok: r.ok, response: parsed }, 200);
  } catch (e: any) {
    console.error("[ms-forward-order] error", e?.message);
    return json({ error: e?.message || "request failed" }, 502);
  }
});

function json(b: unknown, status = 200) {
  return new Response(JSON.stringify(b), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
function safeJson(s: string) {
  try { return JSON.parse(s); } catch { return s; }
}
