import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BLUE_HALO_BIRD_WATCH_OFFER } from '@/lib/blueHaloBirdWatchOffer';
import { buildConfiguredLuxuryCheckoutUrl, buildLuxuryCheckoutUrl, configuredVariantId, invalidateLuxuryCheckoutCache, LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';
import { supabase } from '@/integrations/supabase/client';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn() } }));
vi.mock('@/stores/localeStore', () => ({ useLocaleStore: { getState: () => ({ country: 'US' }) } }));

afterEach(() => {
  vi.resetAllMocks();
  invalidateLuxuryCheckoutCache();
});

describe('isolated blue halo bird watch offer', () => {
  it('sells the $129 tier', () => {
    expect(BLUE_HALO_BIRD_WATCH_OFFER.price).toBe(129);
    expect(BLUE_HALO_BIRD_WATCH_OFFER.variantId).toBe('55039149768888');
  });

  it('registers the exact variant as a single product in Checkouts', () => {
    expect(LUXURY_PRODUCT_KEYS.some(({ key }) => key === BLUE_HALO_BIRD_WATCH_OFFER.key)).toBe(true);
    expect(configuredVariantId({ id: 'active', variants: { [BLUE_HALO_BIRD_WATCH_OFFER.key]: BLUE_HALO_BIRD_WATCH_OFFER.variantId, 'chanel-25-mini': '54315176853688' } }, BLUE_HALO_BIRD_WATCH_OFFER.key)).toBe('55039149768888');
  });

  it.each([
    ['USD', 'US'],
    ['AUD', 'AU'],
    ['GBP', 'GB'],
    ['CAD', 'CA'],
  ] as const)('builds the %s checkout on the active admin domain', async (currency, country) => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: [{ id: 'active', name: 'Configured checkout', domain: 'checkout.luxbagfinds.com', variants: { [BLUE_HALO_BIRD_WATCH_OFFER.key]: BLUE_HALO_BIRD_WATCH_OFFER.variantId } }], error: null } as never);
    const url = await buildConfiguredLuxuryCheckoutUrl(BLUE_HALO_BIRD_WATCH_OFFER.key, 1, currency, country);
    expect(url).toBe(`https://checkout.luxbagfinds.com/cart/55039149768888:1?checkout&currency=${currency}&country=${country}&checkout%5Bshipping_address%5D%5Bcountry_code%5D=${country}`);
    expect(supabase.rpc).toHaveBeenCalledExactlyOnceWith('get_active_checkout_config');
  });

  it('does not use fallback IDs or another product when the configured variant is missing', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: [{ id: 'active', name: 'Checkout', domain: 'checkout.luxbagfinds.com', variants: { 'chanel-25-mini': '54315176853688' } }], error: null } as never);
    expect(await buildConfiguredLuxuryCheckoutUrl(BLUE_HALO_BIRD_WATCH_OFFER.key, 1)).toBeNull();
  });

  it('registers the exact legacy fallback variant without enabling configured checkout on fallback', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: null, error: null } as never);
    expect(await buildConfiguredLuxuryCheckoutUrl(BLUE_HALO_BIRD_WATCH_OFFER.key, 1)).toBeNull();
    expect(new URL(await buildLuxuryCheckoutUrl(BLUE_HALO_BIRD_WATCH_OFFER.key, 1)).pathname).toBe('/cart/55039149768888:1');
  });

  it('registers the variant on the active luxbagfinds checkout in the migration', () => {
    const sql = readFileSync(path.resolve('drizzle/migrations/0007_register_blue_halo_bird_watch_active_checkout_variant.sql'), 'utf8');
    expect(sql).toContain("jsonb_build_object('blue-halo-bird-watch-br-129', '55039149768888')");
    expect(sql).toContain("domain = 'checkout.luxbagfinds.com'");
  });
});
