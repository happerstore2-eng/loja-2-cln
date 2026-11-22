import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';

/**
 * Isolated MerryLume balcony lights offer. Each bundle tier has its own configured Checkouts variant per size,
 * priced per unit (tier total ÷ units), so the cart charges exactly the bundle total with one line per size.
 */
export const BALCONY_LIGHTS_OFFER = {
  name: 'MerryLume™ Balcony Lights LED',
  price: 79,
  compareAt: 114.55,
  currency: 'USD',
  fallbackCountry: 'US',
} as const;

export const BALCONY_LIGHTS_SIZES = [
  { id: 'M', label: 'Medium (1.8M)', slug: 'medium' },
  { id: 'L', label: 'Large (2.1M)', slug: 'large' },
] as const;

export type BalconySizeId = (typeof BALCONY_LIGHTS_SIZES)[number]['id'];

export const BALCONY_LIGHTS_BUNDLES = [
  { units: 1, total: 79, title: 'Buy 1 Balcony Light', subtitle: 'Perfect for one balcony or window', badge: '' },
  { units: 2, total: 149, title: 'Buy 2 & Save', subtitle: '2 Balcony LED Lights for more space!', badge: 'Most Popular' },
  { units: 3, total: 189, title: 'Buy 3 & Save', subtitle: 'Best value — light up the whole home', badge: 'Best Value' },
] as const;

export type BalconyBundleUnits = (typeof BALCONY_LIGHTS_BUNDLES)[number]['units'];

export const balconyBundle = (units: BalconyBundleUnits) => BALCONY_LIGHTS_BUNDLES.find((b) => b.units === units)!;

/** Checkouts key for a size inside a bundle tier, e.g. balcony-lights-medium-x2. */
export const balconyVariantKey = (size: BalconySizeId, units: BalconyBundleUnits) =>
  `balcony-lights-${BALCONY_LIGHTS_SIZES.find((s) => s.id === size)!.slug}-x${units}`;

export const balconyUnitPrice = (units: BalconyBundleUnits) => balconyBundle(units).total / units;

export const BALCONY_LIGHTS_CHECKOUT_KEYS = BALCONY_LIGHTS_BUNDLES.flatMap((b) =>
  BALCONY_LIGHTS_SIZES.map((s) => ({ key: balconyVariantKey(s.id, b.units), size: s, units: b.units, unitPrice: balconyUnitPrice(b.units) })),
);

export function formatBalconyPrice(amount: number, currency: CurrencyCode) {
  return formatPrice(amount / currencies[BALCONY_LIGHTS_OFFER.currency].rate, currency);
}

export const balconyDiscountPercent = () => Math.floor((1 - BALCONY_LIGHTS_OFFER.price / BALCONY_LIGHTS_OFFER.compareAt) * 100);
export const balconyBundleSaving = (units: BalconyBundleUnits) => BALCONY_LIGHTS_OFFER.price * units - balconyBundle(units).total;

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
 * One cart line per chosen size, each from that size's variant for the selected bundle tier.
 * A missing or invalid ID throws — sizes and tiers never fall back to each other.
 */
export function balconyCartInput(units: BalconyBundleUnits, sizes: BalconySizeId[], variantIds: Record<string, string | undefined>, country: string = BALCONY_LIGHTS_OFFER.fallbackCountry) {
  if (sizes.length !== units) throw new Error(`Choose a size for each of the ${units} lights.`);
  const counts = new Map<BalconySizeId, number>();
  sizes.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
  const lines = [...counts].map(([size, quantity]) => {
    const id = (variantIds[balconyVariantKey(size, units)] || '').replace('gid://shopify/ProductVariant/', '');
    const label = BALCONY_LIGHTS_SIZES.find((s) => s.id === size)?.label ?? size;
    if (!/^\d+$/.test(id)) throw new Error(`${label} is not available for checkout yet.`);
    return { merchandiseId: `gid://shopify/ProductVariant/${id}`, quantity };
  });
  return { lines, buyerIdentity: { countryCode: balconyCheckoutCountry(country) } };
}
