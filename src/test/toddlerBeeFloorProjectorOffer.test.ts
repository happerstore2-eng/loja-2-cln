import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildToddlerBeeCheckoutUrl } from '@/lib/toddlerBeeFloorProjectorCheckout';
import {
  BEE_CHECKOUT_PRODUCTS,
  BEE_MYSTERY,
  BEE_PACKS,
  TODDLER_BEE_HANDLE,
  TODDLER_BEE_TITLE,
  beeDiffMoney,
  beeMoney,
  beeSavePercent,
  beeSumMoney,
} from '@/lib/toddlerBeeFloorProjectorOffer';
import { invalidateLuxuryCheckoutCache, LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';
import { supabase } from '@/integrations/supabase/client';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn() } }));
vi.mock('@/stores/localeStore', () => ({ useLocaleStore: { getState: () => ({ country: 'US' }) } }));

const sql = readFileSync(path.resolve('drizzle/migrations/0016_register_toddler_bee_floor_projector_bp69.sql'), 'utf8');

const VARIANTS = Object.fromEntries([
  ...BEE_PACKS.map((pack) => [pack.key, pack.variantId]),
  [BEE_MYSTERY.key, BEE_MYSTERY.variantId],
]);

afterEach(() => {
  vi.resetAllMocks();
  invalidateLuxuryCheckoutCache();
});

describe('toddler bee floor projector offer', () => {
  it('prices the default 2x pack plus the mystery box at $135.97', () => {
    expect(TODDLER_BEE_TITLE).toBe('Toddler Bee Floor Projector BP-69');
    expect(beeMoney(BEE_PACKS[0].price, 'USD')).toBe('$69.99');
    expect(beeMoney(BEE_PACKS[0].compareAt, 'USD')).toBe('$119.99');
    expect(beeSavePercent(69.99, 119.99)).toBe(42);
    expect(beeSavePercent(125.98, 239.98)).toBe(48);
    expect(beeSavePercent(178.47, 359.97)).toBe(50);
    expect(beeDiffMoney(69.99, 119.99, 'USD')).toBe('$50.00');
    expect(beeDiffMoney(125.98, 239.98, 'USD')).toBe('$114.00');
    expect(beeDiffMoney(178.47, 359.97, 'USD')).toBe('$181.50');
    expect(beeSumMoney([125.98, 9.99], 'USD')).toBe('$135.97');
    expect(beeSumMoney([69.99, 9.99], 'USD')).toBe('$79.98');
    expect(beeSumMoney([178.47, 9.99], 'USD')).toBe('$188.46');
    expect(beeSumMoney([125.98], 'USD')).toBe('$125.98');
    expect(beeMoney(69.99, 'GBP')).toMatch(/^£/);
    expect(beeMoney(69.99, 'GBP')).not.toBe('$69.99');
  });

  it('registers four distinct variant ids in Checkouts', () => {
    const keys = BEE_CHECKOUT_PRODUCTS.map((item) => item.key);
    expect(new Set(keys).size).toBe(4);
    expect(keys.every((key) => LUXURY_PRODUCT_KEYS.some((item) => item.key === key))).toBe(true);
    expect(LUXURY_PRODUCT_KEYS.some((item) => item.key === TODDLER_BEE_HANDLE)).toBe(false);
    const blob = JSON.stringify(BEE_CHECKOUT_PRODUCTS);
    expect(blob).not.toMatch(/buzzlit|whiskerlit|™|🐭/i);
  });

  it('builds the default 2x cart with the mystery box on the active store', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: [{ id: 'active', name: 'SP 3 - SMITH', domain: 'checkout.luxbagfinds.com', variants: { ...VARIANTS, 'chanel-25-mini': '54315176853688' } }],
      error: null,
    } as never);
    const url = await buildToddlerBeeCheckoutUrl(BEE_PACKS[1].key, [BEE_MYSTERY.key], 'USD', 'US');
    expect(url).toBe('https://checkout.luxbagfinds.com/cart/55064104861880:1,55064105255096:1?checkout&currency=USD&country=US&checkout%5Bshipping_address%5D%5Bcountry_code%5D=US');
    expect(url).not.toContain('54315176853688');
  });

  it('keeps only the selected pack when the mystery box is unchecked', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: [{ id: 'active', name: 'SP 3 - SMITH', domain: 'checkout.luxbagfinds.com', variants: VARIANTS }],
      error: null,
    } as never);
    const url = await buildToddlerBeeCheckoutUrl(BEE_PACKS[2].key, [], 'GBP', 'GB');
    expect(url).toContain('/cart/55064104894648:1?');
    expect(url).toContain('currency=GBP');
    expect(url).toContain('country=GB');
    expect(url).not.toContain(BEE_MYSTERY.variantId);
  });

  it('does not substitute another product when a variant id is missing', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: [{ id: 'active', name: 'SP 3 - SMITH', domain: 'checkout.luxbagfinds.com', variants: { 'chanel-25-mini': '54315176853688', [BEE_PACKS[0].key]: BEE_PACKS[0].variantId } }],
      error: null,
    } as never);
    await expect(buildToddlerBeeCheckoutUrl(BEE_PACKS[0].key, [BEE_MYSTERY.key], 'USD', 'US')).rejects.toThrow(/add-on is not configured/i);
    await expect(buildToddlerBeeCheckoutUrl(BEE_PACKS[1].key, [], 'AUD', 'AU')).rejects.toThrow(/pack is not configured/i);
  });

  it('does not sell from the fallback store', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: null, error: null } as never);
    await expect(buildToddlerBeeCheckoutUrl(BEE_PACKS[0].key, [], 'USD', 'US')).rejects.toThrow(/not configured/i);
  });

  it('registers the product and all four ids in the migration', () => {
    expect(sql).toContain("domain = 'checkout.luxbagfinds.com'");
    expect(sql).toContain('SP 3 - SMITH');
    expect(sql).toContain('INSERT INTO public.admin_products');
    expect(sql).toContain("'toddler-bee-floor-projector-bp-69'");
    expect(sql).toContain('69.99');
    expect(sql).toContain('119.99');
    expect(sql).toContain('show_on_home = false');
    for (const id of Object.values(VARIANTS)) expect(sql).toContain(`'${id}'`);
    for (const image of ['gallery-1.png', 'gallery-2.png', 'gallery-3.png', 'gallery-4.png', 'gallery-5.png', 'gallery-6.png', 'gallery-7.png']) {
      expect(sql).toContain(`'/assets/projector-bp69/${image}'`);
    }
    expect(sql).not.toMatch(/buzzlit|whiskerlit|™|🐭/i);
  });
});
