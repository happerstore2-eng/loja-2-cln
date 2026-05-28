// Ultra Max Comfort Insoles — size variants (real Shopify variant IDs)
export const INSOLE_PRODUCT_HANDLE = "4d-cloud-comfort-insoles";
export const INSOLE_TITLE = "Ultra Max Comfort Insoles";
export const INSOLE_PRICE_USD = 18.9;
export const INSOLE_COMPARE_USD = 59;

export const INSOLE_SIZE_VARIANTS: Array<{ size: string; variantId: string }> = [
  { size: "US 5 - 5.5",  variantId: "gid://shopify/ProductVariant/59563442077777" },
  { size: "US 6 - 7",    variantId: "gid://shopify/ProductVariant/59563442110545" },
  { size: "US 7.5 - 8",  variantId: "gid://shopify/ProductVariant/59563442143313" },
  { size: "US 8.5 - 9",  variantId: "gid://shopify/ProductVariant/59563442176081" },
  { size: "US 9.5 - 10", variantId: "gid://shopify/ProductVariant/59563442208849" },
  { size: "US 11 - 12",  variantId: "gid://shopify/ProductVariant/59563442241617" },
];

export const INSOLE_VARIANT_IDS = new Set(INSOLE_SIZE_VARIANTS.map(v => v.variantId));

export function pickInsoleVariantForShoeSize(shoeSize: string) {
  const n = parseFloat((shoeSize || "").replace(/[^0-9.]/g, ""));
  if (!isFinite(n)) return INSOLE_SIZE_VARIANTS[4];
  if (n <= 5.5) return INSOLE_SIZE_VARIANTS[0];
  if (n <= 7)   return INSOLE_SIZE_VARIANTS[1];
  if (n <= 8)   return INSOLE_SIZE_VARIANTS[2];
  if (n <= 9)   return INSOLE_SIZE_VARIANTS[3];
  if (n <= 10)  return INSOLE_SIZE_VARIANTS[4];
  return INSOLE_SIZE_VARIANTS[5];
}

// Cloud Comfort Socks (6-pack) — one size
export const SOCKS_HANDLE = "cloud-comfort-socks-6pack";
export const SOCKS_TITLE = "6x Pairs of Cloud Comfort Socks";
export const SOCKS_VARIANT_ID = "gid://shopify/ProductVariant/43379292635226";
export const SOCKS_PRICE_USD = 12.9;
export const SOCKS_COMPARE_USD = 36.9;
