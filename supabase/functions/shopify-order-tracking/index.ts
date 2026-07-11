import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

const SHOPIFY_DOMAIN = (Deno.env.get("SHOPIFY_STORE_DOMAIN") || "")
  .trim()
  .replace(/^https?:?\/\//i, "")
  .replace(/\/+$/, "");
// Prefer custom-app token with read_orders/read_all_orders scope; fall back to native integration token.
const SHOPIFY_TOKEN =
  Deno.env.get("SHOPIFY_ORDERS_TOKEN") || Deno.env.get("SHOPIFY_ADMIN_ACCESS_TOKEN");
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

interface OrderResult {
  name: string;
  created_at: string;
  financial_status?: string | null;
  fulfillment_status?: string | null;
  shipping_address?: ShopifyAddress | null;
}

// REST search by order name (e.g. "#1024")
async function fetchOrderByName(query: string): Promise<OrderResult | null> {
  const url = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/orders.json?status=any&limit=1&name=${encodeURIComponent(query)}&fields=id,name,order_number,created_at,financial_status,fulfillment_status,shipping_address`;
  const res = await fetch(url, {
    headers: {
      "X-Shopify-Access-Token": SHOPIFY_TOKEN!,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    console.warn(`REST name lookup "${query}" -> ${res.status}`);
    return null;
  }
  const data = await res.json();
  return data.orders?.[0] ?? null;
}

async function runGraphqlOrderQuery(queryStr: string): Promise<OrderResult | null> {
  const url = `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/graphql.json`;
  const gql = {
    query: `
      query($q: String!) {
        orders(first: 1, query: $q) {
          edges {
            node {
              name
              createdAt
              displayFinancialStatus
              displayFulfillmentStatus
              shippingAddress {
                address1
                city
                province
                provinceCode
                zip
                country
                countryCode
                name
              }
            }
          }
        }
      }
    `,
    variables: { q: queryStr },
  };
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "X-Shopify-Access-Token": SHOPIFY_TOKEN!,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(gql),
  });
  if (!res.ok) {
    console.warn(`GraphQL "${queryStr}" -> ${res.status}`);
    return null;
  }
  const data = await res.json();
  if (data?.errors) {
    console.warn(`GraphQL errors for "${queryStr}":`, JSON.stringify(data.errors));
  }
  const node = data?.data?.orders?.edges?.[0]?.node;
  if (!node) {
    console.log(`No match for "${queryStr}"`);
    return null;
  }
  console.log(`Matched ${node.name} via "${queryStr}"`);
  return {
    name: node.name,
    created_at: node.createdAt,
    financial_status: node.displayFinancialStatus ?? null,
    fulfillment_status: node.displayFulfillmentStatus ?? null,
    shipping_address: node.shippingAddress
      ? {
          address1: node.shippingAddress.address1,
          city: node.shippingAddress.city,
          province: node.shippingAddress.province,
          province_code: node.shippingAddress.provinceCode,
          zip: node.shippingAddress.zip,
          country: node.shippingAddress.country,
          country_code: node.shippingAddress.countryCode,
          name: node.shippingAddress.name,
        }
      : null,
  };
}

async function fetchOrderByTracking(tracking: string): Promise<OrderResult | null> {
  // Shopify Admin's GraphQL search does fuzzy/partial matching on tracking
  // numbers and returns false positives. Only trust an exact match against
  // fulfillments[].tracking_number / tracking_numbers via REST.
  return await scanOrdersForTracking(tracking);
}

interface RestOrder {
  name: string;
  created_at: string;
  financial_status?: string | null;
  fulfillment_status?: string | null;
  shipping_address?: ShopifyAddress | null;
  fulfillments?: Array<{
    tracking_number?: string | null;
    tracking_numbers?: string[] | null;
  }> | null;
}

async function scanOrdersForTracking(tracking: string): Promise<OrderResult | null> {
  const target = tracking.trim().toUpperCase();
  const fields = "name,created_at,financial_status,fulfillment_status,shipping_address,fulfillments";
  let url: string | null =
    `https://${SHOPIFY_DOMAIN}/admin/api/${API_VERSION}/orders.json?status=any&limit=250&fields=${fields}`;
  let pages = 0;
  while (url && pages < 6) {
    pages++;
    const res: Response = await fetch(url, {
      headers: {
        "X-Shopify-Access-Token": SHOPIFY_TOKEN!,
        "Content-Type": "application/json",
      },
    });
    if (!res.ok) {
      console.warn(`scanOrdersForTracking page ${pages} -> ${res.status}`);
      return null;
    }
    const data = await res.json();
    const orders: RestOrder[] = data.orders ?? [];
    for (const o of orders) {
      const nums: string[] = [];
      for (const f of o.fulfillments ?? []) {
        if (f.tracking_number) nums.push(f.tracking_number);
        if (Array.isArray(f.tracking_numbers)) nums.push(...f.tracking_numbers);
      }
      if (nums.some((n) => (n || "").trim().toUpperCase() === target)) {
        console.log(`scan matched order ${o.name} for tracking ${tracking}`);
        return {
          name: o.name,
          created_at: o.created_at,
          financial_status: o.financial_status ?? null,
          fulfillment_status: o.fulfillment_status ?? null,
          shipping_address: o.shipping_address ?? null,
        };
      }
    }
    // Parse Link header for next page (cursor pagination)
    const link = res.headers.get("link") || res.headers.get("Link");
    const nextMatch = link?.match(/<([^>]+)>;\s*rel="next"/);
    url = nextMatch ? nextMatch[1] : null;
  }
  console.log(`scan did not match tracking ${tracking} after ${pages} page(s)`);
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (!SHOPIFY_DOMAIN || !SHOPIFY_TOKEN) {
      throw new Error("Shopify credentials are not configured");
    }

    let raw = "";
    if (req.method === "GET") {
      raw = (new URL(req.url).searchParams.get("order") ?? "").trim();
    } else {
      const body = await req.json().catch(() => ({}));
      raw = String(body?.order ?? "").trim();
    }

    if (!raw || raw.length < 2) {
      return new Response(
        JSON.stringify({ error: "Order number is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const numeric = raw.replace(/[^0-9]/g, "");
    const isLikelyOrderName = raw.startsWith("#") || (numeric.length > 0 && numeric.length === raw.length);
    const isLikelyTracking = /[a-zA-Z]/.test(raw) && raw.length >= 6;

    let order: OrderResult | null = null;

    // 1) Order name (#1024 / 1024)
    if (isLikelyOrderName) {
      const candidates = Array.from(new Set([
        raw.startsWith("#") ? raw : `#${raw}`,
        raw,
        numeric ? `#${numeric}` : "",
        numeric,
      ].filter(Boolean)));
      for (const q of candidates) {
        order = await fetchOrderByName(q);
        if (order) break;
      }
    }

    // 2) Carrier tracking number
    if (!order && isLikelyTracking) {
      order = await fetchOrderByTracking(raw);
    }

    // 3) Last resort: free-text search regardless
    if (!order) {
      order = await runGraphqlOrderQuery(raw);
    }

    if (!order) {
      return new Response(
        JSON.stringify({ found: false }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const addr = order.shipping_address ?? null;
    // Privacy: only return city/state/country — never street-level address or zip —
    // since this endpoint is unauthenticated and Shopify order numbers can be enumerated.
    const shipping_address = addr
      ? [addr.city, addr.province_code ?? addr.province, addr.country_code ?? addr.country]
          .filter(Boolean)
          .join(", ")
      : null;

    const firstName = (addr?.name ?? "").trim().split(/\s+/)[0] || null;

    return new Response(
      JSON.stringify({
        found: true,
        order_number: order.name,
        created_at: order.created_at,
        shipping_address,
        shipping_city: addr?.city ?? null,
        shipping_state: addr?.province_code ?? addr?.province ?? null,
        shipping_country: addr?.country_code ?? addr?.country ?? null,
        customer_first_name: firstName,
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
