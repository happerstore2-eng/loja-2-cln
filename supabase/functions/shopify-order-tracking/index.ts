import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SHOPIFY_DOMAIN = Deno.env.get("SHOPIFY_STORE_DOMAIN");
const SHOPIFY_TOKEN = Deno.env.get("SHOPIFY_ADMIN_ACCESS_TOKEN");
const API_VERSION = "2024-10";

interface ShopifyAddress {
  city?: string | null;
  province?: string | null;
  province_code?: string | null;
  zip?: string | null;
  country?: string | null;
  country_code?: string | null;
  address1?: string | null;
  address2?: string | null;
  name?: string | null;
}

interface ShopifyOrder {
  id: number;
  name: string;
  order_number: number;
  created_at: string;
  financial_status?: string | null;
  fulfillment_status?: string | null;
  shipping_address?: ShopifyAddress | null;
}

async function fetchOrder(query: string): Promise<ShopifyOrder | null> {
  const url = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/orders.json?status=any&limit=1&name=${encodeURIComponent(query)}&fields=id,name,order_number,created_at,financial_status,fulfillment_status,shipping_address`;
  const res = await fetch(url, {
    headers: {
      "X-Shopify-Access-Token": SHOPIFY_TOKEN!,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Shopify API error [${res.status}]: ${text.slice(0, 200)}`);
  }
  const data = await res.json();
  const orders: ShopifyOrder[] = data.orders ?? [];
  return orders[0] ?? null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!SHOPIFY_DOMAIN || !SHOPIFY_TOKEN) {
      throw new Error("Shopify credentials are not configured");
    }

    let orderNumber = "";
    if (req.method === "GET") {
      const url = new URL(req.url);
      orderNumber = (url.searchParams.get("order") ?? "").trim();
    } else {
      const body = await req.json().catch(() => ({}));
      orderNumber = String(body?.order ?? "").trim();
    }

    if (!orderNumber || orderNumber.length < 2) {
      return new Response(
        JSON.stringify({ error: "Order number is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // Shopify order names always start with "#" (e.g. "#1024"). Normalize.
    const numeric = orderNumber.replace(/[^0-9]/g, "");
    const candidates = Array.from(new Set([
      orderNumber.startsWith("#") ? orderNumber : `#${orderNumber}`,
      orderNumber,
      numeric ? `#${numeric}` : "",
      numeric,
    ].filter(Boolean)));

    let order: ShopifyOrder | null = null;
    for (const q of candidates) {
      order = await fetchOrder(q);
      if (order) break;
    }

    if (!order) {
      return new Response(
        JSON.stringify({ found: false }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const addr = order.shipping_address ?? null;
    const shipping_address = addr
      ? [addr.address1, addr.city, addr.province_code ?? addr.province, addr.zip, addr.country_code ?? addr.country]
          .filter(Boolean)
          .join(", ")
      : null;

    return new Response(
      JSON.stringify({
        found: true,
        order_number: order.name,
        created_at: order.created_at,
        shipping_address,
        shipping_city: addr?.city ?? null,
        shipping_state: addr?.province_code ?? addr?.province ?? null,
        shipping_country: addr?.country_code ?? addr?.country ?? null,
        financial_status: order.financial_status ?? null,
        fulfillment_status: order.fulfillment_status ?? null,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("shopify-order-tracking error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
