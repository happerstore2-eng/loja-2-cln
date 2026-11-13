import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';

/** Isolated Ninja PossibleCooker bundle: one configured variant that already includes the free knife set. */
export const NINJA_COOKER_OFFER = {
  key: 'ninja-possiblecooker-knife-bundle',
  name: 'Ninja Foodi 8-in-1 PossibleCooker',
  price: 99,
  /** Project rule: compare-at is 1.45x the base price when no reference price is supplied. */
  compareAt: 143.55,
  currency: 'USD',
  fallbackCountry: 'US',
  gift: { name: 'Ninja Foodi StaySharp 5-Piece Knife Block with Integrated Sharpener', worth: 139.99, currency: 'GBP' },
} as const;

/** Converts through shared currency rules; a value already in the visitor's currency is shown as-is. */
export function formatNinjaPrice(amount: number, currency: CurrencyCode, baseCurrency: CurrencyCode = NINJA_COOKER_OFFER.currency) {
  if (baseCurrency !== 'USD' && baseCurrency === currency) {
    const info = currencies[currency];
    return `${info.symbol}${amount.toFixed(info.decimals)}`;
  }
  return formatPrice(amount / currencies[baseCurrency].rate, currency);
}

export const ninjaDiscountPercent = () => Math.round((1 - NINJA_COOKER_OFFER.price / NINJA_COOKER_OFFER.compareAt) * 100);

/** Checkout market for the visitor's geolocated country; falls back to the US only when the store does not sell there. */
export function ninjaCheckoutCountry(buyer: string | null | undefined, available: string[] = []) {
  const list = available.map((c) => c.toUpperCase());
  const raw = (buyer || '').toUpperCase();
  const code = raw === 'UK' ? 'GB' : raw;
  if (/^[A-Z]{2}$/.test(code) && (!list.length || list.includes(code))) return code;
  if (!list.length || list.includes(NINJA_COOKER_OFFER.fallbackCountry)) return NINJA_COOKER_OFFER.fallbackCountry;
  return list[0];
}

/** One bundle line; invalid IDs throw instead of substituting another product. */
export function ninjaCartInput(variantId: string, quantity: number, country: string = NINJA_COOKER_OFFER.fallbackCountry) {
  const id = variantId.replace('gid://shopify/ProductVariant/', '');
  if (!/^\d+$/.test(id)) throw new Error('Invalid Ninja bundle variant.');
  const qty = Math.min(10, Math.max(1, Math.floor(quantity) || 1));
  return {
    lines: [{ merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity: qty }],
    buyerIdentity: { countryCode: ninjaCheckoutCountry(country) },
  };
}
