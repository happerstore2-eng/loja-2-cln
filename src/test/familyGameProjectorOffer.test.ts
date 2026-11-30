import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildFamilyGameProjectorCheckoutUrl } from '@/lib/familyGameProjectorCheckout';
import {
  FAMILY_GAME_PROJECTOR_HANDLE,
  FAMILY_GAME_PROJECTOR_TITLE,
  PROJECTOR_CHECKOUT_PRODUCTS,
  PROJECTOR_PACKS,
  PROJECTOR_UPSELLS,
  projectorMoney,
  projectorSavePercent,
  projectorSumMoney,
} from '@/lib/familyGameProjectorOffer';
import { invalidateLuxuryCheckoutCache, LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';
import { supabase } from '@/integrations/supabase/client';

vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc: vi.fn() } }));
vi.mock('@/stores/localeStore', () => ({ useLocaleStore: { getState: () => ({ country: 'US' }) } }));

const sql = readFileSync(path.resolve('drizzle/migrations/0015_register_family_game_projector_gp59.sql'), 'utf8');

const VARIANTS = Object.fromEntries([
  ...PROJECTOR_PACKS.map((pack) => [pack.key, pack.variantId]),
  ...PROJECTOR_UPSELLS.map((upsell) => [upsell.key, upsell.variantId]),
]);

afterEach(() => {
  vi.resetAllMocks();
  invalidateLuxuryCheckoutCache();
});

describe('family game projector offer', () => {
  it('prices the 1x pack with every add-on at $79.97', () => {
    expect(FAMILY_GAME_PROJECTOR_TITLE).toBe('Family Game Projector GP-59');
    expect(projectorMoney(PROJECTOR_PACKS[0].price, 'USD')).toBe('$59.99');
    expect(projectorMoney(PROJECTOR_PACKS[0].compareAt, 'USD')).toBe('$99.99');
    expect(projectorSavePercent(59.99, 99.99)).toBe(40);
    expect(projectorSavePercent(90, 199.98)).toBe(55);
    expect(projectorSavePercent(126, 299.97)).toBe(58);
    expect(projectorSumMoney([59.99, 4.99, 4.99, 10], 'USD')).toBe('$79.97');
    expect(projectorSumMoney([90, 4.99, 4.99, 10], 'USD')).toBe('$109.98');
    expect(projectorSumMoney([126, 4.99, 4.99, 10], 'USD')).toBe('$145.98');
    expect(projectorMoney(59.99, 'GBP')).toMatch(/^£/);
    expect(projectorMoney(59.99, 'GBP')).not.toBe('$59.99');
  });

  it('registers six distinct variant ids in Checkouts', () => {
    const keys = PROJECTOR_CHECKOUT_PRODUCTS.map((item) => item.key);
    expect(new Set(keys).size).toBe(6);
    expect(keys.every((key) => LUXURY_PRODUCT_KEYS.some((item) => item.key === key))).toBe(true);
    expect(LUXURY_PRODUCT_KEYS.some((item) => item.key === FAMILY_GAME_PROJECTOR_HANDLE)).toBe(false);
    expect(JSON.stringify(PROJECTOR_CHECKOUT_PRODUCTS).toLowerCase()).not.toMatch(/joy\s*beam/);
  });

  it('builds a multi-variant checkout on the active store', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: [{ id: 'active', name: 'SP 3 - SMITH', domain: 'checkout.luxbagfinds.com', variants: { ...VARIANTS, 'chanel-25-mini': '54315176853688' } }],
      error: null,
    } as never);
    const url = await buildFamilyGameProjectorCheckoutUrl(
      PROJECTOR_PACKS[0].key,
      PROJECTOR_UPSELLS.map((item) => item.key),
      'USD',
      'US',
    );
    expect(url).toBe('https://checkout.luxbagfinds.com/cart/55063961338040:1,55063961469112:1,55063961501880:1,55063961534648:1?checkout&currency=USD&country=US&checkout%5Bshipping_address%5D%5Bcountry_code%5D=US');
    expect(url).not.toContain('54315176853688');
  });

  it('keeps only the checked add-ons and the selected pack', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: [{ id: 'active', name: 'SP 3 - SMITH', domain: 'checkout.luxbagfinds.com', variants: VARIANTS }],
      error: null,
    } as never);
    const url = await buildFamilyGameProjectorCheckoutUrl(PROJECTOR_PACKS[2].key, [PROJECTOR_UPSELLS[0].key], 'GBP', 'GB');
    expect(url).toContain('/cart/55063961403576:1,55063961469112:1?');
    expect(url).toContain('currency=GBP');
    expect(url).toContain('country=GB');
    expect(url).not.toContain(PROJECTOR_UPSELLS[2].variantId);
  });

  it('does not substitute another product when a variant id is missing', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({
      data: [{ id: 'active', name: 'SP 3 - SMITH', domain: 'checkout.luxbagfinds.com', variants: { 'chanel-25-mini': '54315176853688', [PROJECTOR_PACKS[0].key]: PROJECTOR_PACKS[0].variantId } }],
      error: null,
    } as never);
    await expect(buildFamilyGameProjectorCheckoutUrl(PROJECTOR_PACKS[0].key, [PROJECTOR_UPSELLS[0].key], 'USD', 'US')).rejects.toThrow(/add-on is not configured/i);
    await expect(buildFamilyGameProjectorCheckoutUrl(PROJECTOR_PACKS[1].key, [], 'AUD', 'AU')).rejects.toThrow(/pack is not configured/i);
  });

  it('does not sell from the fallback store', async () => {
    vi.mocked(supabase.rpc).mockResolvedValue({ data: null, error: null } as never);
    await expect(buildFamilyGameProjectorCheckoutUrl(PROJECTOR_PACKS[0].key, [], 'USD', 'US')).rejects.toThrow(/not configured/i);
  });

  it('registers the product and all six ids in the migration', () => {
    expect(sql).toContain("domain = 'checkout.luxbagfinds.com'");
    expect(sql).toContain('SP 3 - SMITH');
    expect(sql).toContain("INSERT INTO public.admin_products");
    expect(sql).toContain("'family-game-projector-gp-59'");
    expect(sql).toContain('59.99');
    expect(sql).toContain('99.99');
    expect(sql).toContain('show_on_home = false');
    for (const id of Object.values(VARIANTS)) expect(sql).toContain(`'${id}'`);
    for (const image of ['gallery-1.jpg', 'gallery-2.jpg', 'gallery-3.jpg', 'gallery-4.jpg']) {
      expect(sql).toContain(`'/assets/projector-gp59/${image}'`);
    }
    expect(sql.toLowerCase()).not.toMatch(/joy\s*beam/);
  });
});
