import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';

/** Isolated rodent repellent offer: one configured variant that already contains 3 boxes (buy 1, get 2 free). */
export const RODENT_REPELLENT_OFFER = {
  key: 'rodent-repellent-buy1-get2',
  name: 'Powerful Professional Rodent Repellent',
  price: 39,
  compareAt: 99,
  currency: 'USD',
  boxes: 3,
  paidBoxes: 1,
  pouchesPerBox: 12,
  fallbackCountry: 'US',
} as const;

export function formatRodentPrice(amount: number, currency: CurrencyCode) {
  return formatPrice(amount / currencies[RODENT_REPELLENT_OFFER.currency].rate, currency);
}

export const rodentDiscountPercent = () => Math.round((1 - RODENT_REPELLENT_OFFER.price / RODENT_REPELLENT_OFFER.compareAt) * 100);

/** Checkout market for the visitor's geolocated country; falls back to the US only when the store does not sell there. */
export function rodentCheckoutCountry(buyer: string | null | undefined, available: string[] = []) {
  const list = available.map((c) => c.toUpperCase());
  const raw = (buyer || '').toUpperCase();
  const code = raw === 'UK' ? 'GB' : raw;
  if (/^[A-Z]{2}$/.test(code) && (!list.length || list.includes(code))) return code;
  if (!list.length || list.includes(RODENT_REPELLENT_OFFER.fallbackCountry)) return RODENT_REPELLENT_OFFER.fallbackCountry;
  return list[0];
}

/** One bundle line; invalid IDs throw instead of substituting another product. */
export function rodentCartInput(variantId: string, quantity: number, country: string = RODENT_REPELLENT_OFFER.fallbackCountry) {
  const id = variantId.replace('gid://shopify/ProductVariant/', '');
  if (!/^\d+$/.test(id)) throw new Error('Invalid rodent repellent bundle variant.');
  const qty = Math.min(10, Math.max(1, Math.floor(quantity) || 1));
  return {
    lines: [{ merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity: qty }],
    buyerIdentity: { countryCode: rodentCheckoutCountry(country) },
  };
}
