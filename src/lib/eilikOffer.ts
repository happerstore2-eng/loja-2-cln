import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';

/** Isolated Eilik offer priced in GBP (UK base market), one Checkouts variant per colour; shown and sold in the visitor's own market. */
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

/** Visitor-facing price: exact pounds for GBP, otherwise converted from GBP through the shared currency rules. */
export function formatEilikPrice(amountGbp: number, currency: CurrencyCode) {
  if (currency === 'GBP') return formatEilikPounds(amountGbp);
  return formatPrice(amountGbp / currencies.GBP.rate, currency);
}

/** Checkout market for the visitor's geolocated country; only falls back to the UK when the store does not sell there. */
export function eilikCheckoutCountry(buyer: string | null | undefined, available: string[] = []) {
  const list = available.map((c) => c.toUpperCase());
  const raw = (buyer || '').toUpperCase();
  const code = raw === 'UK' ? 'GB' : raw;
  if (/^[A-Z]{2}$/.test(code) && (!list.length || list.includes(code))) return code;
  if (!list.length || list.includes(EILIK_OFFER.country)) return EILIK_OFFER.country;
  return list[0];
}

export const eilikColor = (id: EilikColorId) => EILIK_COLORS.find((c) => c.id === id) ?? EILIK_COLORS[0];

/** One cart line for the selected colour; invalid IDs throw instead of substituting another product. */
export function eilikCartInput(variantId: string, quantity: number, country: string = EILIK_OFFER.country) {
  const id = variantId.replace('gid://shopify/ProductVariant/', '');
  if (!/^\d+$/.test(id)) throw new Error('Invalid Eilik variant.');
  const qty = Math.min(10, Math.max(1, Math.floor(quantity) || 1));
  return {
    lines: [{ merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity: qty }],
    buyerIdentity: { countryCode: eilikCheckoutCountry(country) },
  };
}
