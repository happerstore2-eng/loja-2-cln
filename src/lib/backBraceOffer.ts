import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';

/** Isolated back brace offer: one configured Checkouts variant per size, sold per unit (Buy 1 / Buy 2). */
export const BACK_BRACE_OFFER = {
  name: 'True Joint™ Back Brace',
  price: 49.99,
  compareAt: 79.99,
  currency: 'USD',
  fallbackCountry: 'US',
  maxUnits: 2,
} as const;

export const BACK_BRACE_SIZES = [
  { id: 'SM', label: 'S/M', key: 'back-brace-sm', waist: 'Waist 66–89 cm (26"–35")', weight: 'Weight 45–85 kg' },
  { id: 'LXL', label: 'L/XL', key: 'back-brace-lxl', waist: 'Waist 91–114 cm (36"–45")', weight: 'Weight 50–125 kg' },
] as const;

export type BackBraceSizeId = (typeof BACK_BRACE_SIZES)[number]['id'];

export function formatBackBracePrice(amount: number, currency: CurrencyCode) {
  return formatPrice(amount / currencies[BACK_BRACE_OFFER.currency].rate, currency);
}

export const backBraceDiscountPercent = () => Math.floor((1 - BACK_BRACE_OFFER.price / BACK_BRACE_OFFER.compareAt) * 100);

/** Checkout market for the visitor's geolocated country; falls back to the US only when the store does not sell there. */
export function backBraceCheckoutCountry(buyer: string | null | undefined, available: string[] = []) {
  const list = available.map((c) => c.toUpperCase());
  const raw = (buyer || '').toUpperCase();
  const code = raw === 'UK' ? 'GB' : raw;
  if (/^[A-Z]{2}$/.test(code) && (!list.length || list.includes(code))) return code;
  if (!list.length || list.includes(BACK_BRACE_OFFER.fallbackCountry)) return BACK_BRACE_OFFER.fallbackCountry;
  return list[0];
}

/**
 * One cart line per chosen size, each from its own configured variant. A missing or invalid ID throws —
 * sizes never fall back to each other.
 */
export function backBraceCartInput(sizes: BackBraceSizeId[], variantIds: Partial<Record<BackBraceSizeId, string>>, country: string = BACK_BRACE_OFFER.fallbackCountry) {
  const picked = sizes.slice(0, BACK_BRACE_OFFER.maxUnits);
  if (!picked.length) throw new Error('Choose a size.');
  const counts = new Map<BackBraceSizeId, number>();
  picked.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
  const lines = [...counts].map(([size, quantity]) => {
    const id = (variantIds[size] || '').replace('gid://shopify/ProductVariant/', '');
    const label = BACK_BRACE_SIZES.find((s) => s.id === size)?.label ?? size;
    if (!/^\d+$/.test(id)) throw new Error(`Size ${label} is not available for checkout yet.`);
    return { merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity };
  });
  return { lines, buyerIdentity: { countryCode: backBraceCheckoutCountry(country) } };
}
