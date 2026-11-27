import { afterEach, describe, expect, it, vi } from 'vitest';
import { KIDS_LASER_TAG_OFFER, LASER_TAG_BATTERY_TOTAL } from '@/lib/kidsLaserTagOffer';
import { buildConfiguredLuxuryCheckoutUrl, buildLuxuryCheckoutUrl, configuredVariantId, invalidateLuxuryCheckoutCache, LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';
import { supabase } from '@/integrations/supabase/client';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn() } }));
vi.mock('@/stores/localeStore', () => ({ useLocaleStore: { getState: () => ({ country: 'US' }) } }));

afterEach(() => {
  vi.resetAllMocks();
  invalidateLuxuryCheckoutCache();
});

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
    expect(LUXURY_PRODUCT_KEYS.some(({ key }) => key === 'kids-laser-tag-blaster-set')).toBe(true);
    expect(configuredVariantId({ id: 'active', variants: { 'kids-laser-tag-blaster-set': '55030919758008', 'chanel-25-mini': '54315176853688' } }, KIDS_LASER_TAG_OFFER.key)).toBe('55030919758008');
  });
  it.each([buildConfiguredLuxuryCheckoutUrl, buildLuxuryCheckoutUrl])('builds the standard cart URL using the active admin configuration', async (builder) => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: [{ id: 'active', name: 'Configured checkout', domain: 'checkout.example.com', variants: { 'kids-laser-tag-blaster-set': '55030919758008' } }], error: null } as never);
    const url = await builder('kids-laser-tag-blaster-set', 1, 'USD', 'US');
    expect(url).toBe('https://checkout.example.com/cart/55030919758008:1?checkout&currency=USD&country=US&checkout%5Bshipping_address%5D%5Bcountry_code%5D=US');
    expect(supabase.rpc).toHaveBeenCalledExactlyOnceWith('get_active_checkout_config');
  });
  it('does not use fallback IDs or another product when the configured variant is missing', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: [{ id: 'active', name: 'Checkout', domain: 'checkout.example.com', variants: { 'chanel-25-mini': '54315176853688' } }], error: null } as never);
    expect(await buildConfiguredLuxuryCheckoutUrl('kids-laser-tag-blaster-set', 1)).toBeNull();
  });
  it('registers the exact legacy fallback variant without enabling configured checkout on fallback', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: null, error: null } as never);
    expect(await buildConfiguredLuxuryCheckoutUrl('kids-laser-tag-blaster-set', 1)).toBeNull();
    expect(new URL(await buildLuxuryCheckoutUrl('kids-laser-tag-blaster-set', 1)).pathname).toBe('/cart/55030919758008:1');
  });
});