import { describe, expect, it } from 'vitest';
import { RODENT_REPELLENT_OFFER, formatRodentPrice, rodentCartInput, rodentCheckoutCountry, rodentDiscountPercent } from '@/lib/rodentRepellentOffer';

describe('Rodent repellent offer', () => {
  it('sells for US$39 compared with US$99', () => {
    expect(formatRodentPrice(RODENT_REPELLENT_OFFER.price, 'USD')).toBe('$39.00');
    expect(formatRodentPrice(RODENT_REPELLENT_OFFER.compareAt, 'USD')).toBe('$99.00');
    expect(rodentDiscountPercent()).toBe(61);
  });
  it('is buy 1 get 2 free: three boxes, one paid', () => {
    expect(RODENT_REPELLENT_OFFER.boxes).toBe(3);
    expect(RODENT_REPELLENT_OFFER.paidBoxes).toBe(1);
  });
  it('sends one bundle line in the visitor country', () => {
    const input = rodentCartInput('123', 2, 'DE');
    expect(input.lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/123', quantity: 2 }]);
    expect(input.buyerIdentity.countryCode).toBe('DE');
  });
  it('falls back to the US only when the store does not sell in the visitor country', () => {
    expect(rodentCheckoutCountry('BR', ['GB', 'US'])).toBe('US');
    expect(rodentCheckoutCountry('FR', ['US', 'FR'])).toBe('FR');
  });
  it('rejects a missing or invalid variant instead of substituting', () => {
    expect(() => rodentCartInput('', 1)).toThrow();
  });
});

import { RODENT_REVIEWS, RODENT_REVIEW_AVERAGE, RODENT_REVIEW_TOTAL } from '@/lib/rodentRepellentReviews';

describe('rodent repellent reviews', () => {
  it('shows the owner-reported total of 4,394 reviews', () => {
    expect(RODENT_REVIEW_TOTAL).toBe(4394);
  });
  it('shows the owner-reported 4.9 average', () => {
    expect(RODENT_REVIEW_AVERAGE).toBe(4.9);
  });
  it('lists the 20 owner-supplied testimonials', () => {
    expect(RODENT_REVIEWS).toHaveLength(20);
    expect(RODENT_REVIEWS[0]).toMatchObject({ name: 'Emily Carter', location: 'Austin, Texas' });
  });
});
