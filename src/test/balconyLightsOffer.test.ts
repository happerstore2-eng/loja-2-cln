import { describe, expect, it } from 'vitest';
import { BALCONY_LIGHTS_CHECKOUT_KEYS, BALCONY_LIGHTS_OFFER, balconyBundle, balconyCartInput, balconyCheckoutCountry, balconyUnitPrice } from '@/lib/balconyLightsOffer';
import { BALCONY_REVIEW_AVERAGE, BALCONY_REVIEW_TOTAL } from '@/lib/balconyLightsReviews';

const ids = Object.fromEntries(BALCONY_LIGHTS_CHECKOUT_KEYS.map(({ key }, i) => [key, String(100 + i)]));

describe('Balcony lights offer', () => {
  it('sells one light for US$79', () => {
    expect(BALCONY_LIGHTS_OFFER.price).toBe(79);
    expect(balconyBundle(1).total).toBe(79);
  });
  it('sells 2 for US$149 and 3 for US$189', () => {
    expect(balconyBundle(2).total).toBe(149);
    expect(balconyBundle(3).total).toBe(189);
  });
  it('charges exactly the bundle total from per-unit tier variants', () => {
    expect(balconyUnitPrice(2) * 2).toBe(149);
    expect(balconyUnitPrice(3) * 3).toBe(189);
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
