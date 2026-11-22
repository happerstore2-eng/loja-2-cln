import { describe, expect, it } from 'vitest';
import { BALCONY_LIGHTS_CHECKOUT_KEYS, BALCONY_LIGHTS_OFFER, balconyBundleTotal, balconyCartInput, balconyCheckoutCountry, balconyUnitPrice } from '@/lib/balconyLightsOffer';
import { BALCONY_REVIEW_AVERAGE, BALCONY_REVIEW_TOTAL } from '@/lib/balconyLightsReviews';

const ids = Object.fromEntries(BALCONY_LIGHTS_CHECKOUT_KEYS.map(({ key }, i) => [key, String(100 + i)]));

describe('Balcony lights offer', () => {
  it('sells one Medium for US$79 and one Large for US$99', () => {
    expect(BALCONY_LIGHTS_OFFER.price).toBe(79);
    expect(balconyBundleTotal(1, 'M')).toBe(79);
    expect(balconyBundleTotal(1, 'L')).toBe(99);
  });
  it('sells Medium 2 for US$149 and 3 for US$189', () => {
    expect(balconyBundleTotal(2, 'M')).toBe(149);
    expect(balconyBundleTotal(3, 'M')).toBe(189);
  });
  it('sells Large 2 for US$179 and 3 for US$239', () => {
    expect(balconyBundleTotal(2, 'L')).toBe(179);
    expect(balconyBundleTotal(3, 'L')).toBe(239);
  });
  it('charges exactly the bundle total from per-unit tier variants', () => {
    expect(balconyUnitPrice(2, 'M') * 2).toBe(149);
    expect(balconyUnitPrice(3, 'M') * 3).toBe(189);
    expect(balconyUnitPrice(2, 'L') * 2).toBe(179);
  });
  it('uses one line per size from the selected tier', () => {
    const { lines } = balconyCartInput(3, ['M', 'L', 'M'], ids);
    expect(lines).toEqual([
      { merchandiseId: `gid://shopify/ProductVariant/${ids['balcony-lights-medium-x3']}`, quantity: 2 },
      { merchandiseId: `gid://shopify/ProductVariant/${ids['balcony-lights-large-x3']}`, quantity: 1 },
    ]);
  });
  it('never falls back to another size or tier when an ID is missing', () => {
    expect(() => balconyCartInput(2, ['L', 'L'], { ...ids, 'balcony-lights-large-x2': '' })).toThrow();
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
