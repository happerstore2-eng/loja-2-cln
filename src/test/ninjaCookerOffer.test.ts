import { describe, expect, it } from 'vitest';
import { NINJA_COOKER_OFFER, formatNinjaPrice, ninjaCartInput, ninjaCheckoutCountry } from '@/lib/ninjaCookerOffer';

describe('Ninja PossibleCooker bundle offer', () => {
  it('sells for US$99', () => {
    expect(formatNinjaPrice(NINJA_COOKER_OFFER.price, 'USD')).toBe('$99.00');
  });
  it('compares against 1.45x the base price', () => {
    expect(NINJA_COOKER_OFFER.compareAt).toBeCloseTo(NINJA_COOKER_OFFER.price * 1.45, 2);
  });
  it('shows the knife set gift worth £139.99 to UK visitors', () => {
    expect(formatNinjaPrice(NINJA_COOKER_OFFER.gift.worth, 'GBP', 'GBP')).toBe('£139.99');
  });
  it('opens the checkout in the visitor\'s geolocated country with one bundle line', () => {
    const input = ninjaCartInput('123', 2, 'DE');
    expect(input.buyerIdentity.countryCode).toBe('DE');
    expect(input.lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/123', quantity: 2 }]);
  });
  it('falls back to the US only when the store does not sell to the visitor\'s country', () => {
    expect(ninjaCheckoutCountry('BR', ['GB', 'US'])).toBe('US');
    expect(ninjaCheckoutCountry('FR', ['US', 'FR'])).toBe('FR');
  });
  it('refuses an invalid variant instead of substituting another product', () => {
    expect(() => ninjaCartInput('abc', 1)).toThrow();
  });
});
