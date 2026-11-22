import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';

/**
 * Isolated MerryLume balcony lights offer. One configured Checkouts variant per size at full price; bundles are a
 * percentage off the whole order, applied at checkout through the owner's Shopify discount code for that tier.
 */
export const BALCONY_LIGHTS_OFFER = {
  name: 'MerryLume™ Balcony Lights LED',
  price: 79,
  compareAt: 114.55,
  currency: 'USD',
  fallbackCountry: 'US',
} as const;

export const BALCONY_LIGHTS_SIZES = [
  { id: 'M', label: 'Medium (1.8M)', slug: 'medium', price: 79, compareAt: 114.55 },
  { id: 'L', label: 'Large (2.1M)', slug: 'large', price: 99, compareAt: 139.99 },
] as const;

export type BalconySizeId = (typeof BALCONY_LIGHTS_SIZES)[number]['id'];

export const balconySize = (size: BalconySizeId) => BALCONY_LIGHTS_SIZES.find((s) => s.id === size)!;

/** Bundle discounts apply to every size alike; each tier's coupon must exist in the checkout store with the same %. */
export const BALCONY_LIGHTS_BUNDLES = [
  { units: 1, discount: 0, code: '', title: 'Buy 1 Balcony Light', subtitle: 'Perfect for one balcony or window', badge: '' },
  { units: 2, discount: 0.2, code: 'LIGHTS20', title: 'Buy 2 & Save', subtitle: '2 Balcony LED Lights for more space!', badge: 'Most Popular' },
  { units: 3, discount: 0.3, code: 'LIGHTS30', title: 'Buy 3 & Save', subtitle: 'Best value — light up the whole home', badge: 'Best Value' },
] as const;

export type BalconyBundleUnits = (typeof BALCONY_LIGHTS_BUNDLES)[number]['units'];

export const balconyBundle = (units: BalconyBundleUnits) => BALCONY_LIGHTS_BUNDLES.find((b) => b.units === units)!;

const cents = (n: number) => Math.round(n * 100) / 100;

/** Discounted price of one light inside a bundle tier, e.g. balconyUnitPrice(2, 'M') === 63.2. */
export const balconyUnitPrice = (units: BalconyBundleUnits, size: BalconySizeId) =>
  cents(balconySize(size).price * (1 - balconyBundle(units).discount));

/** Bundle total when every light is the same size, e.g. balconyBundleTotal(2, 'L') === 158.4. */
export const balconyBundleTotal = (units: BalconyBundleUnits, size: BalconySizeId) => cents(balconyUnitPrice(units, size) * units);

/** Checkouts key for a size at full price, e.g. balcony-lights-medium. */
export const balconyVariantKey = (size: BalconySizeId) => `balcony-lights-${balconySize(size).slug}`;

export const BALCONY_LIGHTS_CHECKOUT_KEYS = BALCONY_LIGHTS_SIZES.map((s) => ({ key: balconyVariantKey(s.id), size: s, unitPrice: s.price }));

export function formatBalconyPrice(amount: number, currency: CurrencyCode) {
  return formatPrice(amount / currencies[BALCONY_LIGHTS_OFFER.currency].rate, currency);
}

export const balconyDiscountPercent = (size: BalconySizeId = 'M') => {
  const s = balconySize(size);
  return Math.floor((1 - s.price / s.compareAt) * 100);
};
export const balconyBundleSavingPercent = (units: BalconyBundleUnits) => Math.round(balconyBundle(units).discount * 100);

/** Checkout market for the visitor's geolocated country; falls back to the US only when the store does not sell there. */
export function balconyCheckoutCountry(buyer: string | null | undefined, available: string[] = []) {
  const list = available.map((c) => c.toUpperCase());
  const raw = (buyer || '').toUpperCase();
  const code = raw === 'UK' ? 'GB' : raw;
  if (/^[A-Z]{2}$/.test(code) && (!list.length || list.includes(code))) return code;
  if (!list.length || list.includes(BALCONY_LIGHTS_OFFER.fallbackCountry)) return BALCONY_LIGHTS_OFFER.fallbackCountry;
  return list[0];
}

/**
 * One full-price cart line per chosen size plus the tier's discount code.
 * A missing or invalid ID throws — sizes never fall back to each other.
 */
export function balconyCartInput(units: BalconyBundleUnits, sizes: BalconySizeId[], variantIds: Record<string, string | undefined>, country: string = BALCONY_LIGHTS_OFFER.fallbackCountry) {
  if (sizes.length !== units) throw new Error(`Choose a size for each of the ${units} lights.`);
  const counts = new Map<BalconySizeId, number>();
  sizes.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
  const lines = [...counts].map(([size, quantity]) => {
    const id = (variantIds[balconyVariantKey(size)] || '').replace('gid://shopify/ProductVariant/', '');
    const label = BALCONY_LIGHTS_SIZES.find((s) => s.id === size)?.label ?? size;
    if (!/^\d+$/.test(id)) throw new Error(`${label} is not available for checkout yet.`);
    return { merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity };
  });
  const code = balconyBundle(units).code;
  return { lines, ...(code ? { discountCodes: [code] } : {}), buyerIdentity: { countryCode: balconyCheckoutCountry(country) } };
}
