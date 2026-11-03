import { describe, expect, it, vi } from 'vitest';
vi.mock('@/lib/luxuryCheckout', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/lib/luxuryCheckout')>();
  return { ...original, buildConfiguredLuxuryCheckoutUrl: vi.fn() };
});
import { LUXURY_PRODUCT_KEYS, configuredVariantId } from '@/lib/luxuryCheckout';
import { buildConfiguredLuxuryCheckoutUrl } from '@/lib/luxuryCheckout';
import { buildCelluliftJapanCheckoutUrl } from '@/lib/celluliftJapanCheckout';

describe('CelluLift Pro checkout registration', () => {
  it('keeps the Japanese CelluLift variant separate from the international variant', () => {
    expect(LUXURY_PRODUCT_KEYS.some((p) => p.key === 'cellulift-pro-jp')).toBe(true);
    expect(configuredVariantId(
      { id: 'active-checkout', variants: { 'cellulift-pro': '123001', 'cellulift-pro-jp': '123002' } },
      'cellulift-pro-jp',
    )).toBe('123002');
    expect(configuredVariantId(
      { id: 'active-checkout', variants: { 'cellulift-pro': '123001' } },
      'cellulift-pro-jp',
    )).toBeUndefined();
  });

  it('registers the cellulift-pro key in Checkouts with the $89 price', () => {
    const entry = LUXURY_PRODUCT_KEYS.find((p) => p.key === 'cellulift-pro');
    expect(entry?.label).toContain('CelluLift Pro');
    expect(entry?.label).toContain('$89');
  });

  it('resolves the exact configured variant id and never substitutes another product', () => {
    expect(configuredVariantId(
      { id: 'active-checkout', variants: { 'cellulift-pro': '123001' } },
      'cellulift-pro',
    )).toBe('123001');
    expect(configuredVariantId(
      { id: 'active-checkout', variants: { 'chanel-25-mini': '459001' } },
      'cellulift-pro',
    )).toBeUndefined();
  });

  it('does not expose hardcoded fallback ids when no checkout is configured', () => {
    expect(configuredVariantId(
      { id: 'fallback', variants: { 'cellulift-pro': 'legacy-id' } },
      'cellulift-pro',
    )).toBeUndefined();
  });

  it('checks out the Japanese product directly with Japan and yen while preserving the bare checkout flag', async () => {
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockResolvedValue('https://checkout.example/cart/123002:2?checkout&currency=JPY&country=JP');
    expect(await buildCelluliftJapanCheckoutUrl(2)).toBe('https://checkout.example/cart/123002:2?checkout&currency=JPY&country=JP&locale=ja');
    expect(buildConfiguredLuxuryCheckoutUrl).toHaveBeenLastCalledWith('cellulift-pro-jp', 2, 'JPY', 'JP');
  });

  it('does not substitute an international checkout when the Japanese variant is missing', async () => {
    vi.mocked(buildConfiguredLuxuryCheckoutUrl).mockResolvedValue(null);
    expect(await buildCelluliftJapanCheckoutUrl(1)).toBeNull();
  });
});
