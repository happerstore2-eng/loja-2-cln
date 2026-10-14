import { describe, expect, it } from 'vitest';
import { configuredVariantId } from '@/lib/luxuryCheckout';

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