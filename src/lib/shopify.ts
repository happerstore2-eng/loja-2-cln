import { toast } from "sonner";

const SHOPIFY_API_VERSION = '2025-07';

// Display store (full names + images)
const SHOPIFY_STORE_PERMANENT_DOMAIN = 'vjsbzy-0d.myshopify.com';
const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
const SHOPIFY_STOREFRONT_TOKEN = '0e11c560ff5ccc86606e8b4aa1cb6b33';

// Checkout store uses direct permalink URLs now (no API token needed)
// See src/lib/checkoutMapping.ts for checkout URL generation
export interface ShopifyProduct {
  node: {
    id: string;
    title: string;
    description: string;
    handle: string;
    vendor: string;
    productType: string;
    tags: string[];
    compareAtPriceRange?: {
      minVariantPrice: { amount: string; currencyCode: string };
      maxVariantPrice: { amount: string; currencyCode: string };
    };
    priceRange: {
      minVariantPrice: { amount: string; currencyCode: string };
    };
    images: {
      edges: Array<{ node: { url: string; altText: string | null } }>;
    };
    variants: {
      edges: Array<{
        node: {
          id: string;
          title: string;
          price: { amount: string; currencyCode: string };
          compareAtPrice?: { amount: string; currencyCode: string } | null;
          availableForSale: boolean;
          selectedOptions: Array<{ name: string; value: string }>;
        };
      }>;
    };
    options: Array<{ name: string; values: string[] }>;
  };
}

async function makeStorefrontRequest(url: string, token: string, query: string, variables: Record<string, unknown> = {}) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': token,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (response.status === 402) {
    toast.error("Shopify: Payment required", {
      description: "Your store needs an active Shopify billing plan.",
    });
    return;
  }

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  if (data.errors) {
    throw new Error(`Shopify error: ${data.errors.map((e: { message: string }) => e.message).join(', ')}`);
  }
  return data;
}

/** Request to display store (vjsbzy-0d) — products, images, full names */
export async function storefrontApiRequest(query: string, variables: Record<string, unknown> = {}) {
  return makeStorefrontRequest(SHOPIFY_STOREFRONT_URL, SHOPIFY_STOREFRONT_TOKEN, query, variables);
}

/** @deprecated Checkout now uses direct permalink URLs. Kept for reference. */
export async function checkoutApiRequest(query: string, variables: Record<string, unknown> = {}) {
  console.warn('checkoutApiRequest is deprecated — checkout uses permalink URLs now');
  return null;
}

/**
 * Fetches the USD→<currency> conversion rate that Shopify actually uses for
 * presentment prices in the buyer's country. Query asks the Storefront API
 * for the first product's price twice — once in the shop base currency (USD)
 * and once @inContext(country: $country) which forces the local presentment
 * currency — and derives the ratio. This keeps site prices in sync with
 * what Shopify will charge at checkout.
 */
const SHOPIFY_USD_QUERY = `
  query ShopifyBaseRate {
    products(first: 1) {
      edges { node { priceRange { minVariantPrice { amount currencyCode } } } }
    }
  }
`;

const SHOPIFY_CTX_QUERY = `
  query ShopifyCtxRate($country: CountryCode!) @inContext(country: $country) {
    products(first: 1) {
      edges { node { priceRange { minVariantPrice { amount currencyCode } } } }
    }
  }
`;

export async function fetchShopifyUsdRate(
  country: string,
): Promise<{ rate: number; currency: string } | null> {
  try {
    const [usdRes, ctxRes] = await Promise.all([
      storefrontApiRequest(SHOPIFY_USD_QUERY),
      storefrontApiRequest(SHOPIFY_CTX_QUERY, { country: country.toUpperCase() }),
    ]);
    const usdEdge = usdRes?.data?.products?.edges?.[0]?.node?.priceRange?.minVariantPrice;
    const ctxEdge = ctxRes?.data?.products?.edges?.[0]?.node?.priceRange?.minVariantPrice;
    if (!usdEdge || !ctxEdge) return null;
    const usd = parseFloat(usdEdge.amount);
    const local = parseFloat(ctxEdge.amount);
    if (!usd || !local || usdEdge.currencyCode !== 'USD') return null;
    return { rate: local / usd, currency: ctxEdge.currencyCode };
  } catch {
    return null;
  }
}

/** @deprecated Use fetchShopifyUsdRate('DE') instead. */
export async function fetchShopifyUsdToEurRate(): Promise<number | null> {
  const r = await fetchShopifyUsdRate('DE');
  return r?.currency === 'EUR' ? r.rate : null;
}


export const PRODUCTS_QUERY = `
  query GetProducts($first: Int!, $query: String) {
    products(first: $first, query: $query) {
      edges {
        node {
          id
          title
          description
          handle
          vendor
          productType
          tags
          compareAtPriceRange {
            minVariantPrice { amount currencyCode }
            maxVariantPrice { amount currencyCode }
          }
          priceRange {
            minVariantPrice { amount currencyCode }
          }
          images(first: 5) {
            edges { node { url altText } }
          }
          variants(first: 20) {
            edges {
              node {
                id
                title
                price { amount currencyCode }
                compareAtPrice { amount currencyCode }
                availableForSale
                selectedOptions { name value }
              }
            }
          }
          options { name values }
        }
      }
    }
  }
`;

export const PRODUCT_BY_HANDLE_QUERY = `
  query GetProductByHandle($handle: String!) {
    productByHandle(handle: $handle) {
      id
      title
      description
      descriptionHtml
      handle
      vendor
      productType
      tags
      compareAtPriceRange {
        minVariantPrice { amount currencyCode }
        maxVariantPrice { amount currencyCode }
      }
      priceRange {
        minVariantPrice { amount currencyCode }
      }
      images(first: 10) {
        edges { node { url altText } }
      }
      variants(first: 30) {
        edges {
          node {
            id
            title
            price { amount currencyCode }
            compareAtPrice { amount currencyCode }
            availableForSale
            selectedOptions { name value }
          }
        }
      }
      options { name values }
    }
  }
`;
