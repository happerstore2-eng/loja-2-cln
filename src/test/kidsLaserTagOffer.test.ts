import { afterEach, describe, expect, it, vi } from 'vitest';
import { KIDS_LASER_TAG_CHECKOUT } from '@/lib/checkoutMapping';
import { KIDS_LASER_TAG_OFFER, LASER_TAG_BATTERY_TOTAL, laserTagCartInput } from '@/lib/kidsLaserTagOffer';
import { buildConfiguredLuxuryCheckoutUrl, buildLuxuryCheckoutUrl, LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';

afterEach(() => vi.unstubAllGlobals());

describe('isolated laser tag offer', () => {
  it('sells for exactly US$59', () => expect(KIDS_LASER_TAG_OFFER.price).toBe(59));
  it('compares against exactly US$199', () => expect(KIDS_LASER_TAG_OFFER.compareAt).toBe(199));
  it('includes four players', () => expect(KIDS_LASER_TAG_OFFER.players).toBe(4));
  it('is designed for ages eight and up', () => expect(KIDS_LASER_TAG_OFFER.minimumAge).toBe(8));
  it('requires 24 AAA batteries for all eight pieces', () => {
    expect(LASER_TAG_BATTERY_TOTAL).toBe(24);
    expect(KIDS_LASER_TAG_OFFER.batteryType).toBe('AAA');
  });
  it('registers the exact variant as a single set in Checkouts', () => {
    expect(KIDS_LASER_TAG_CHECKOUT.variantId).toBe('55030919758008');
    expect(LUXURY_PRODUCT_KEYS.some(({ key }) => key === 'kids-laser-tag-blaster-set')).toBe(true);
    expect(laserTagCartInput()).toEqual({ lines: [{ merchandiseId: 'gid://shopify/ProductVariant/55030919758008', quantity: 1 }], buyerIdentity: { countryCode: 'US' } });
  });
  it.each([buildConfiguredLuxuryCheckoutUrl, buildLuxuryCheckoutUrl])('uses only LUXBAGFINDS regardless of global store or visitor country', async (builder) => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { cartCreate: { cart: { checkoutUrl: 'https://www.checkout.luxbagfinds.com/checkouts/cn/real-cart' }, userErrors: [] } } }) });
    vi.stubGlobal('fetch', fetcher);
    expect(await builder('kids-laser-tag-blaster-set', 1, 'GBP', 'GB')).toBe('https://www.checkout.luxbagfinds.com/checkouts/cn/real-cart?channel=online_store');
    expect(fetcher).toHaveBeenCalledOnce();
    const [endpoint, request] = fetcher.mock.calls[0];
    expect(endpoint).toBe('https://n7u5ie-hz.myshopify.com/api/2026-10/graphql.json');
    expect(JSON.parse(request.body).variables.input.lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/55030919758008', quantity: 1 }]);
  });
  it('reports an unavailable variant without substituting another product', async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ data: { cartCreate: { cart: null, userErrors: [{ message: 'Variant unavailable' }] } } }) });
    vi.stubGlobal('fetch', fetcher);
    await expect(buildConfiguredLuxuryCheckoutUrl('kids-laser-tag-blaster-set', 1)).rejects.toThrow('Variant unavailable');
    expect(fetcher).toHaveBeenCalledOnce();
  });
});