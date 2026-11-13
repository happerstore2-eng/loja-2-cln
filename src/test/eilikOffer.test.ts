import { describe, expect, it } from 'vitest';
import { EILIK_COLORS, EILIK_OFFER, eilikCartInput, eilikCheckoutCountry, formatEilikPounds, formatEilikPrice } from '@/lib/eilikOffer';
import { currencies } from '@/lib/currency';

describe('Eilik offer', () => {
  it('sells for £79', () => {
    expect(formatEilikPounds(EILIK_OFFER.price)).toBe('£79.00');
  });
  it('compares against £299', () => {
    expect(formatEilikPounds(EILIK_OFFER.compareAt)).toBe('£299.00');
  });
  it('gives each colour its own Checkouts key', () => {
    expect(new Set(EILIK_COLORS.map((c) => c.key)).size).toBe(EILIK_COLORS.length);
  });
  it('opens the checkout in the visitor\'s geolocated country', () => {
    expect(eilikCartInput('123', 1, 'DE').buyerIdentity.countryCode).toBe('DE');
  });
  it('falls back to the UK only when the store does not sell to the visitor\'s country', () => {
    expect(eilikCheckoutCountry('BR', ['GB', 'US'])).toBe('GB');
    expect(eilikCheckoutCountry('FR', ['GB', 'FR'])).toBe('FR');
  });
  it('shows UK visitors exactly £79', () => {
    expect(formatEilikPrice(EILIK_OFFER.price, 'GBP')).toBe('£79.00');
  });
  it('converts £79 for US visitors without the international markup', () => {
    currencies.GBP.rate = 0.8;
    expect(formatEilikPrice(EILIK_OFFER.price, 'USD')).toBe('$98.75');
  });
  it('adds the 10% campaign markup to other converted currencies', () => {
    currencies.GBP.rate = 0.8;
    currencies.EUR.rate = 0.9;
    expect(formatEilikPrice(EILIK_OFFER.price, 'EUR')).toBe('€97.76');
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
