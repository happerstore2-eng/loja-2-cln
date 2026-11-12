import { describe, expect, it } from 'vitest';
import { EILIK_COLORS, EILIK_OFFER, eilikCartInput, formatEilikPounds } from '@/lib/eilikOffer';

describe('Eilik UK offer', () => {
  it('sells for £99', () => {
    expect(formatEilikPounds(EILIK_OFFER.price)).toBe('£99.00');
  });
  it('compares against £299', () => {
    expect(formatEilikPounds(EILIK_OFFER.compareAt)).toBe('£299.00');
  });
  it('gives each colour its own Checkouts key', () => {
    expect(new Set(EILIK_COLORS.map((c) => c.key)).size).toBe(EILIK_COLORS.length);
  });
  it('opens the checkout in the UK market', () => {
    expect(eilikCartInput('123', 1).buyerIdentity.countryCode).toBe('GB');
  });
  it('buys the chosen quantity of the selected variant only', () => {
    expect(eilikCartInput('123', 2).lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/123', quantity: 2 }]);
  });
  it('includes a free Flyball worth £59', () => {
    expect(formatEilikPounds(EILIK_OFFER.gift.worth)).toBe('£59.00');
  });
  it('rejects missing IDs instead of substituting another product', () => {
    expect(() => eilikCartInput('missing', 1)).toThrow();
  });
});
