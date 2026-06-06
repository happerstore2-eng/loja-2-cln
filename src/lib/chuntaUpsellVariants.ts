// Chunta store upsell variant IDs (DIFFERENT store from Nike Mind 001)
// Do NOT mix with src/lib/insoleVariants.ts (those are Mind 001 store).

export const CHUNTA_SHIPPING_PROTECTION_VARIANT_ID =
  "gid://shopify/ProductVariant/59563444535377";

export const CHUNTA_SOCKS_6X_VARIANT_ID =
  "gid://shopify/ProductVariant/59563444207697";

export const CHUNTA_INSOLE_SIZE_VARIANTS: Array<{ size: string; variantId: string }> = [
  { size: "US 5 - 5.5",  variantId: "gid://shopify/ProductVariant/59563442077777" },
  { size: "US 6 - 7",    variantId: "gid://shopify/ProductVariant/59563442110545" },
  { size: "US 7.5 - 8",  variantId: "gid://shopify/ProductVariant/59563442143313" },
  { size: "US 8.5 - 9",  variantId: "gid://shopify/ProductVariant/59563442176081" },
  { size: "US 9.5 - 10", variantId: "gid://shopify/ProductVariant/59563442208849" },
  { size: "US 11 - 12",  variantId: "gid://shopify/ProductVariant/59563442241617" },
];

export function pickChuntaInsoleVariantForShoeSize(shoeSize: string) {
  const n = parseFloat(String(shoeSize).replace(",", "."));
  if (!isFinite(n)) return CHUNTA_INSOLE_SIZE_VARIANTS[4];
  if (n <= 5.5) return CHUNTA_INSOLE_SIZE_VARIANTS[0];
  if (n <= 7)   return CHUNTA_INSOLE_SIZE_VARIANTS[1];
  if (n <= 8)   return CHUNTA_INSOLE_SIZE_VARIANTS[2];
  if (n <= 9)   return CHUNTA_INSOLE_SIZE_VARIANTS[3];
  if (n <= 10)  return CHUNTA_INSOLE_SIZE_VARIANTS[4];
  return CHUNTA_INSOLE_SIZE_VARIANTS[5];
}
