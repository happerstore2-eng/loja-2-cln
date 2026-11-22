import { describe, expect, it } from 'vitest';
import { BALCONY_LIGHTS_CHECKOUT_KEYS, BALCONY_LIGHTS_OFFER, balconyBundle, balconyBundleTotal, balconyCartInput, balconyCheckoutCountry, balconyUnitPrice } from '@/lib/balconyLightsOffer';
import { BALCONY_REVIEW_AVERAGE, BALCONY_REVIEW_TOTAL } from '@/lib/balconyLightsReviews';

const ids = Object.fromEntries(BALCONY_LIGHTS_CHECKOUT_KEYS.map(({ key }, i) => [key, String(100 + i)]));

describe('Balcony lights offer', () => {
  it('sells one Medium for US$79 and one Large for US$99', () => {
    expect(BALCONY_LIGHTS_OFFER.price).toBe(79);
    expect(balconyBundleTotal(1, 'M')).toBe(79);
    expect(balconyBundleTotal(1, 'L')).toBe(99);
  });
  it('takes 20% off 2 lights', () => {
    expect(balconyBundleTotal(2, 'M')).toBe(126.4);
    expect(balconyBundleTotal(2, 'L')).toBe(158.4);
  });
  it('takes 30% off 3 lights', () => {
    expect(balconyBundleTotal(3, 'M')).toBe(165.9);
    expect(balconyBundleTotal(3, 'L')).toBe(207.9);
  });
  it('applies the 20% coupon to 2 lights and the 30% coupon to 3 lights', () => {
    expect(balconyBundle(1).code).toBe('');
    expect(balconyBundle(2).code).toBe('LIGHTS20');
    expect(balconyBundle(3).code).toBe('LIGHTS30');
    expect(balconyCartInput(1, ['M'], ids)).not.toHaveProperty('discountCodes');
    expect(balconyCartInput(2, ['M', 'L'], ids).discountCodes).toEqual(['LIGHTS20']);
    expect(balconyCartInput(3, ['M', 'M', 'L'], ids).discountCodes).toEqual(['LIGHTS30']);
  });
  it('shows mixed sizes at the same discount the coupon gives', () => {
    expect(balconyUnitPrice(3, 'M') * 2 + balconyUnitPrice(3, 'L')).toBeCloseTo((79 * 2 + 99) * 0.7, 2);
  });
  it('uses one full-price line per size', () => {
    const { lines } = balconyCartInput(3, ['M', 'L', 'M'], ids);
    expect(lines).toEqual([
      { merchandiseId: `gid://shopify/ProductVariant/${ids['balcony-lights-medium']}`, quantity: 2 },
      { merchandiseId: `gid://shopify/ProductVariant/${ids['balcony-lights-large']}`, quantity: 1 },
    ]);
  });
  it('never falls back to another size when an ID is missing', () => {
    expect(() => balconyCartInput(2, ['L', 'L'], { ...ids, 'balcony-lights-large': '' })).toThrow();
  });
  it('sends the visitor country, UK as GB, US when the store does not sell there', () => {
    expect(balconyCheckoutCountry('uk')).toBe('GB');
    expect(balconyCheckoutCountry('BR', ['US', 'GB'])).toBe('US');
  });
  it('shows the owner-reported 4.8 rating from 5,324 reviews', () => {
    expect(BALCONY_REVIEW_TOTAL).toBe(5324);
    expect(BALCONY_REVIEW_AVERAGE).toBe(4.8);
  });
});
