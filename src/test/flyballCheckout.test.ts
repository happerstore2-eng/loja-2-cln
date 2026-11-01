import { describe, expect, it } from 'vitest';
import { flyballCartInput, flyballCheckoutCountry } from '@/lib/flyballCheckout';

describe('Flyball configured bundle checkout', () => {
  it('purchases one three-ball bundle, not three paid bundles', () => {
    expect(flyballCartInput('67936619888925', 'US').lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/67936619888925', quantity: 1 }]);
  });
  it('retains the buyer country', () => {
    expect(flyballCartInput('67936619888925', 'gb').buyerIdentity.countryCode).toBe('GB');
  });
  it('rejects invalid IDs instead of substituting products', () => {
    expect(() => flyballCartInput('missing', 'US')).toThrow();
  });
  it('uses the US market when the buyer country is not sold by the store', () => {
    expect(flyballCheckoutCountry('se', ['GB', 'US'])).toBe('US');
  });
  it('keeps a buyer country the store sells to', () => {
    expect(flyballCheckoutCountry('gb', ['GB', 'US'])).toBe('GB');
  });
});
