/** Isolated UK Eilik offer: one robot per unit at a fixed GBP price, one Checkouts variant per colour. */
export const EILIK_OFFER = {
  price: 79,
  compareAt: 299,
  currency: 'GBP',
  country: 'GB',
  /** Every Eilik ships with a free Flyball; the configured colour variant must include it. */
  gift: { name: 'Flyball LED Flying Ball', worth: 59 },
} as const;

export const EILIK_COLORS = [
  { id: 'blue', name: 'Eilik Blue', option: 'Eilik(Blue)', key: 'eilik-blue-uk' },
  { id: 'pink', name: 'Eilik Pink', option: 'Eilik(Pink)', key: 'eilik-pink-uk' },
] as const;

export type EilikColorId = (typeof EILIK_COLORS)[number]['id'];

export const formatEilikPounds = (amount: number) =>
  `£${new Intl.NumberFormat('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)}`;

export const eilikColor = (id: EilikColorId) => EILIK_COLORS.find((c) => c.id === id) ?? EILIK_COLORS[0];

/** One cart line for the selected colour; invalid IDs throw instead of substituting another product. */
export function eilikCartInput(variantId: string, quantity: number) {
  const id = variantId.replace('gid://shopify/ProductVariant/', '');
  if (!/^\d+$/.test(id)) throw new Error('Invalid Eilik variant.');
  const qty = Math.min(10, Math.max(1, Math.floor(quantity) || 1));
  return {
    lines: [{ merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity: qty }],
    buyerIdentity: { countryCode: EILIK_OFFER.country },
  };
}
