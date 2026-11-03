import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn() } }));

import { supabase } from '@/integrations/supabase/client';
import { invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { buildChanelJapanCheckoutUrl } from '@/lib/chanelJapanCheckout';

describe('Japanese checkout redirect', () => {
  beforeEach(() => {
    invalidateLuxuryCheckoutCache();
    vi.mocked(supabase.rpc).mockResolvedValue({ data: [{
      id: 'active', name: 'Active', domain: 'https://checkout.example.com/',
      variants: { 'chanel-25-jp': '67946715218205', 'chanel-25-mini': '123' },
    }], error: null } as never);
  });

  it('preserves the working bag cart flag with Japanese language and yen', async () => {
    expect(await buildChanelJapanCheckoutUrl(2)).toBe(
      'https://checkout.example.com/cart/67946715218205:2?checkout&currency=JPY&country=JP&checkout%5Bshipping_address%5D%5Bcountry_code%5D=JP&locale=ja',
    );
  });

  it('does not substitute an international bag when the Japanese ID is missing', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: [{
      id: 'active', name: 'Active', domain: 'checkout.example.com',
      variants: { 'chanel-25-mini': '123' },
    }], error: null } as never);
    expect(await buildChanelJapanCheckoutUrl(1)).toBeNull();
  });
});