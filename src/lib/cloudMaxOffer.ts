/** Cloud Max UK landing offer: Buy 1 Get 1 Free — two pairs for one price (GBP). */
export const CLOUDMAX_BOGO_PRICE = 129;
export const CLOUDMAX_PAIRS = 2;
/** Value of the two pairs at the selling price — the free pair is worth one full pair. */
export const CLOUDMAX_BOGO_VALUE = CLOUDMAX_BOGO_PRICE * CLOUDMAX_PAIRS;

/** Groups the chosen pairs into checkout lines (`id:qty`), merging identical variants. */
export function cloudMaxCheckoutLines(variantIds: string[]): string[] {
  const counts = new Map<string, number>();
  variantIds.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));
  return [...counts].map(([id, qty]) => `${id}:${qty}`);
}
