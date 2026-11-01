import { describe, expect, it } from 'vitest';
import { flyballCartInput } from '@/lib/flyballCheckout';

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
});