/** Cloud Max UK landing offer: Buy 1 Get 1 Free — two pairs for one price (GBP). */
export const CLOUDMAX_BOGO_PRICE = 129;
export const CLOUDMAX_PAIRS = 2;
/** Value of the two pairs at the selling price — the free pair is worth one full pair. */
export const CLOUDMAX_BOGO_VALUE = CLOUDMAX_BOGO_PRICE * CLOUDMAX_PAIRS;

/** Colourways with their own Checkouts key prefix. */
export const CLOUDMAX_COLORS = [
  { id: 'white', name: 'Pure White', checkoutKey: 'cloudmax-uk-white' },
  { id: 'pink', name: 'Blush Pink', checkoutKey: 'cloudmax-uk-pink' },
  { id: 'black', name: 'Stealth Black', checkoutKey: 'cloudmax-uk-black' },
  { id: 'black-white', name: 'Black / White', checkoutKey: 'cloudmax-uk-black-white' },
  { id: 'cloudtilt-black-ivory', name: 'Cloudtilt · Black / Ivory', checkoutKey: 'cloudmax-uk-cloudtilt-black-ivory' },
  { id: 'cloudtilt-eclipse-black', name: 'Cloudtilt · Eclipse / Black', checkoutKey: 'cloudmax-uk-cloudtilt-eclipse-black' },
] as const;
export type CloudMaxColorId = (typeof CLOUDMAX_COLORS)[number]['id'];

export const CLOUDMAX_UK_SIZES = ['UK 4', 'UK 4.5', 'UK 5', 'UK 5.5', 'UK 6', 'UK 6.5', 'UK 7', 'UK 7.5', 'UK 8', 'UK 8.5', 'UK 9', 'UK 10'];

/** Checkouts key for one colour + UK size, e.g. `cloudmax-uk-black:UK8`. */
export function cloudMaxVariantKey(colorId: string, size: string): string {
  const color = CLOUDMAX_COLORS.find((c) => c.id === colorId);
  if (!color) throw new Error(`Unknown Cloud Max colour: ${colorId}`);
  return `${color.checkoutKey}:UK${size.replace(/^UK\s*/i, '').trim()}`;
}

/** Every colour × size entry shown in Checkouts. */
export const CLOUDMAX_CHECKOUT_KEYS = CLOUDMAX_COLORS.flatMap((c) =>
  CLOUDMAX_UK_SIZES.map((size) => ({ key: cloudMaxVariantKey(c.id, size), label: `Cloud Max UK · ${c.name} · ${size} · £${CLOUDMAX_BOGO_PRICE}` })),
);

/** Groups the chosen pairs into checkout lines, merging identical variants. */
export function cloudMaxCheckoutLines(variantIds: string[]): { merchandiseId: string; quantity: number }[] {
  const counts = new Map<string, number>();
  variantIds.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
  return [...counts].map(([id, quantity]) => ({
    merchandiseId: id.startsWith('gid://') ? id : `gid://shopify/ProductVariant/${id}`,
    quantity,
  }));
}

/**
 * Cart totals for Buy 1 Get 1 Free: every second pair is free, so the buyer
 * pays for half the pairs, rounded up. Must match the checkout store's
 * automatic Buy 1 Get 1 discount (applied once per qualifying pair).
 */
export function cloudMaxCartTotals(pairs: number) {
  const count = Math.max(0, Math.floor(pairs));
  const freePairs = Math.floor(count / 2);
  const subtotal = count * CLOUDMAX_BOGO_PRICE;
  const discount = freePairs * CLOUDMAX_BOGO_PRICE;
  return { pairs: count, freePairs, subtotal, discount, total: subtotal - discount, nextPairFree: count % 2 === 1 };
}
