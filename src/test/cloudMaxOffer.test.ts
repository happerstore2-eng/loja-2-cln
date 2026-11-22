import { describe, expect, it } from 'vitest';
import { CLOUDMAX_BOGO_PRICE, CLOUDMAX_BOGO_VALUE, CLOUDMAX_CHECKOUT_KEYS, CLOUDMAX_PAIRS, cloudMaxCheckoutLines, cloudMaxVariantKey } from '@/lib/cloudMaxOffer';
import { LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';

describe('Cloud Max Buy 1 Get 1 Free', () => {
  it('sells two pairs for £129', () => {
    expect(CLOUDMAX_PAIRS).toBe(2);
    expect(CLOUDMAX_BOGO_PRICE).toBe(129);
    expect(CLOUDMAX_BOGO_VALUE).toBe(258);
  });
  it('sends both pairs and no gift line to checkout', () => {
    expect(cloudMaxCheckoutLines(['111', '222'])).toEqual([
      { merchandiseId: 'gid://shopify/ProductVariant/111', quantity: 1 },
      { merchandiseId: 'gid://shopify/ProductVariant/222', quantity: 1 },
    ]);
    expect(cloudMaxCheckoutLines(['111', '111'])).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/111', quantity: 2 }]);
  });
  it('lists every colour and UK size in Checkouts with its own key', () => {
    expect(CLOUDMAX_CHECKOUT_KEYS).toHaveLength(72);
    expect(cloudMaxVariantKey('black', 'UK 8')).toBe('cloudmax-uk-black:UK8');
    expect(cloudMaxVariantKey('pink', 'UK 4.5')).toBe('cloudmax-uk-pink:UK4.5');
    expect(cloudMaxVariantKey('cloudtilt-black-ivory', 'UK 7')).toBe('cloudmax-uk-cloudtilt-black-ivory:UK7');
    expect(cloudMaxVariantKey('cloudtilt-eclipse-black', 'UK 10')).toBe('cloudmax-uk-cloudtilt-eclipse-black:UK10');
    const registered = new Set(LUXURY_PRODUCT_KEYS.map((k) => k.key));
    expect(CLOUDMAX_CHECKOUT_KEYS.every((k) => registered.has(k.key))).toBe(true);
  });
});
