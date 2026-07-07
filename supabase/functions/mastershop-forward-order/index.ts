import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

/**
 * Forwards a normalized COD order to Mastershop.
 * Called fire-and-forget from submit-*-co-order edge functions.
 *
 * Expected input body (normalized order):
 * {
 *   source: string,
 *   identificador: string,
 *   product_id: string,
 *   variant_id: string,
 *   product_name?: string,
 *   color: string,
 *   talla?: string,
 *   cantidad: number,
 *   unit_price: number,
 *   total: number,
 *   currency: "COP",
 *   customer: { nombres, apellidos, telefono, email },
 *   shipping: { direccion, ciudad, departamento, pais },
 *   nota?: string
 * }
 *
 * NOTE: The Mastershop request body below uses a common REST shape. Once we
 * see the first real response, adjust field names to match the docs exactly.
 */

const BASE_URL = "https://prod.api.mastershop.com";
const ORDERS_PATH = "/orders";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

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

  const fullName = [o?.customer?.nombres, o?.customer?.apellidos].filter(Boolean).join(" ").trim();

  // Best-guess Mastershop order payload. Fields likely present based on
  // Colombian COD platform conventions and the app schema (departamento/ciudad).
  const payload = {
    external_id: o.identificador,
    source: o.source,
    payment_method: "cash_on_delivery",
    currency: o.currency || "COP",
    total: o.total,
    notes: o.nota || "",
    customer: {
      name: fullName || String(o?.customer?.nombres || ""),
      first_name: o?.customer?.nombres || "",
      last_name: o?.customer?.apellidos || "",
      phone: o?.customer?.telefono || "",
      email: o?.customer?.email || "",
    },
    shipping_address: {
      address: o?.shipping?.direccion || "",
      city: o?.shipping?.ciudad || "",
      state: o?.shipping?.departamento || "",
      country: o?.shipping?.pais || "CO",
    },
    items: [
      {
        product_id: o.product_id,
        variant_id: o.variant_id,
        name: o.product_name || `${o.product_id} ${o.color || ""}`.trim(),
        variant: [o.color, o.talla].filter(Boolean).join(" / "),
        quantity: o.cantidad || 1,
        unit_price: o.unit_price,
        total: o.total,
      },
    ],
  };

  console.log("[ms-forward-order] →", o.identificador, JSON.stringify(payload).slice(0, 600));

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
