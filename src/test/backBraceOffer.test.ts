import { describe, expect, it } from 'vitest';
import { BACK_BRACE_OFFER, BACK_BRACE_SIZES, backBraceCartInput, backBraceCheckoutCountry, backBraceDiscountPercent } from '@/lib/backBraceOffer';
import { BACK_BRACE_REVIEW_TOTAL } from '@/lib/backBraceReviews';

describe('Back brace offer', () => {
  it('sells for US$59 compared with US$79.99', () => {
    expect(BACK_BRACE_OFFER.price).toBe(59);
    expect(BACK_BRACE_OFFER.compareAt).toBe(79.99);
  });
  it('has a single One Size variant', () => {
    expect(BACK_BRACE_SIZES.map((s) => s.label)).toEqual(['One Size']);
  });
  it('Buy 2 is one line with quantity 2', () => {
    expect(backBraceCartInput(['ONE', 'ONE'], { ONE: '222' }).lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/222', quantity: 2 }]);
  });
  it('fails without a configured ID', () => {
    expect(() => backBraceCartInput(['ONE'], {})).toThrow();
  });
  it('sends the visitor country, UK as GB, US when the store does not sell there', () => {
    expect(backBraceCheckoutCountry('uk')).toBe('GB');
    expect(backBraceCheckoutCountry('BR', ['US', 'GB'])).toBe('US');
  });
  it('shows the owner-reported 1,123 reviews', () => {
    expect(BACK_BRACE_REVIEW_TOTAL).toBe(1123);
  });
});
