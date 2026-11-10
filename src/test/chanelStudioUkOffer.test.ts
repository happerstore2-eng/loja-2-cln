import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn() } }));

import { supabase } from '@/integrations/supabase/client';
import { LUXURY_PRODUCT_KEYS, invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { CHANEL_STUDIO_UK_GALLERY, CHANEL_STUDIO_UK_OFFER, buildChanelStudioUkCheckoutUrl, formatStudioUkPounds } from '@/lib/chanelStudioUkOffer';
import kitHero from '@/assets/chanel25black/bag-hero-new.png.asset.json';

const mockConfig = (variants: Record<string, string>) =>
  vi.mocked(supabase.rpc).mockResolvedValue({ data: [{
    id: 'active', name: 'Active', domain: 'https://checkout.example.com/', variants,
  }], error: null } as never);

describe('FARFETCH UK CHANEL 25 offer', () => {
  beforeEach(() => invalidateLuxuryCheckoutCache());

  it('sells for £149 with 15 units in stock', () => {
    expect(formatStudioUkPounds(CHANEL_STUDIO_UK_OFFER.price)).toBe('£149');
    expect(CHANEL_STUDIO_UK_OFFER.units).toBe(15);
  });

  it('leads with the kit photo: bag, earrings and box together', () => {
    expect(CHANEL_STUDIO_UK_GALLERY[0]).toBe(kitHero.url);
  });

  it('carries no comparative price', () => {
    expect(CHANEL_STUDIO_UK_OFFER).not.toHaveProperty('compareAt');
  });

  it('has its own product in Checkouts', () => {
    expect(LUXURY_PRODUCT_KEYS.some((p) => p.key === CHANEL_STUDIO_UK_OFFER.key)).toBe(true);
  });

  it('opens the UK checkout in pounds with its own variant', async () => {
    mockConfig({ [CHANEL_STUDIO_UK_OFFER.key]: '555', 'chanel-25-mini': '123' });
    expect(await buildChanelStudioUkCheckoutUrl(1)).toBe(
      'https://checkout.example.com/cart/555:1?checkout&currency=GBP&country=GB&checkout%5Bshipping_address%5D%5Bcountry_code%5D=GB',
    );
  });

  it('never substitutes another bag when the UK variant is missing', async () => {
    mockConfig({ 'chanel-25-mini': '123', 'chanel-25-mini-kit': '456' });
    expect(await buildChanelStudioUkCheckoutUrl(1)).toBeNull();
  });
});
