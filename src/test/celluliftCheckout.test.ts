import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LUXURY_PRODUCT_KEYS, configuredVariantId } from '@/lib/luxuryCheckout';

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

  it('/cellulift checks out through the configured variant, not a legacy permalink', () => {
    const src = readFileSync('src/pages/CelluLiftPage.tsx', 'utf8');
    expect(src).toContain('buildConfiguredLuxuryCheckoutUrl');
    expect(src).not.toContain('buildCheckoutPermalink');
    expect(src).not.toContain('43282144690266');
  });
});
