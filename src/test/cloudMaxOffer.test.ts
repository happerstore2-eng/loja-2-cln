import { describe, expect, it } from 'vitest';
import { CLOUDMAX_BOGO_PRICE, CLOUDMAX_BOGO_VALUE, CLOUDMAX_PAIRS, cloudMaxCheckoutLines } from '@/lib/cloudMaxOffer';

describe('Cloud Max Buy 1 Get 1 Free', () => {
  it('sells two pairs for £129', () => {
    expect(CLOUDMAX_PAIRS).toBe(2);
    expect(CLOUDMAX_BOGO_PRICE).toBe(129);
    expect(CLOUDMAX_BOGO_VALUE).toBe(258);
  });
  it('sends both pairs and no gift line to checkout', () => {
    expect(cloudMaxCheckoutLines(['111', '222'])).toEqual(['111:1', '222:1']);
    expect(cloudMaxCheckoutLines(['111', '111'])).toEqual(['111:2']);
  });
});
