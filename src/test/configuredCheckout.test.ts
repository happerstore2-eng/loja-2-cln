import { describe, expect, it } from 'vitest';
import { configuredVariantId, JBL_COLOR_PRODUCT_KEYS, LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';

describe('JBL color checkout configuration', () => {
  const variants = {
    'jbl-boombox-4': '189001',
    'jbl-boombox-4-black': '189002',
    'jbl-boombox-4-white': '189003',
  };

  it.each([
    ['blue', '189001'],
    ['black', '189002'],
    ['white', '189003'],
  ] as const)('registers and resolves the %s color independently', (color, id) => {
    const key = JBL_COLOR_PRODUCT_KEYS[color];
    expect(LUXURY_PRODUCT_KEYS.some((product) => product.key === key)).toBe(true);
    expect(configuredVariantId({ id: 'active-checkout', variants }, key)).toBe(id);
  });

  it.each(['black', 'white'] as const)('never substitutes blue for an unconfigured %s color', (color) => {
    expect(configuredVariantId({
      id: 'active-checkout',
      variants: { 'jbl-boombox-4': '189001' },
    }, JBL_COLOR_PRODUCT_KEYS[color])).toBeUndefined();
  });
});

describe('/w configured checkout rules', () => {
  it('uses the exact variant id configured for the requested product', () => {
    expect(configuredVariantId({
      id: 'active-checkout',
      variants: {
        'chanel-25-mini': '459001',
        'coach-tabby-26-brown': '340001',
      },
    }, 'coach-tabby-26-brown')).toBe('340001');
  });

  it('does not substitute another product id when the requested product is missing', () => {
    expect(configuredVariantId({
      id: 'active-checkout',
      variants: { 'chanel-25-mini': '459001' },
    }, 'coach-tabby-26-brown')).toBeUndefined();
  });

  it('does not expose hardcoded fallback ids when no checkout is configured', () => {
    expect(configuredVariantId({
      id: 'fallback',
      variants: { 'coach-tabby-26-brown': 'legacy-id' },
    }, 'coach-tabby-26-brown')).toBeUndefined();
  });
});