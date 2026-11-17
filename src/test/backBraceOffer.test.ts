import { describe, expect, it } from 'vitest';
import { BACK_BRACE_OFFER, BACK_BRACE_SIZES, backBraceCartInput, backBraceCheckoutCountry, backBraceDiscountPercent } from '@/lib/backBraceOffer';
import { BACK_BRACE_REVIEW_TOTAL } from '@/lib/backBraceReviews';

describe('Back brace offer', () => {
  it('sells for US$49.99 compared with US$79.99 (save 37%)', () => {
    expect(BACK_BRACE_OFFER.price).toBe(49.99);
    expect(BACK_BRACE_OFFER.compareAt).toBe(79.99);
    expect(backBraceDiscountPercent()).toBe(37);
  });
  it('offers sizes S/M and L/XL, each with its own Checkouts key', () => {
    expect(BACK_BRACE_SIZES.map((s) => s.label)).toEqual(['S/M', 'L/XL']);
    expect(new Set(BACK_BRACE_SIZES.map((s) => s.key)).size).toBe(2);
  });
  it('Buy 2 with two sizes creates one line per size', () => {
    const input = backBraceCartInput(['SM', 'LXL'], { SM: '111', LXL: '222' }, 'US');
    expect(input.lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/111', quantity: 1 }, { merchandiseId: 'gid://shopify/ProductVariant/222', quantity: 1 }]);
  });
  it('Buy 2 of the same size is one line with quantity 2', () => {
    expect(backBraceCartInput(['LXL', 'LXL'], { LXL: '222' }).lines).toEqual([{ merchandiseId: 'gid://shopify/ProductVariant/222', quantity: 2 }]);
  });
  it('never substitutes a missing size with the other one', () => {
    expect(() => backBraceCartInput(['LXL'], { SM: '111' })).toThrow();
  });
  it('sends the visitor country, UK as GB, US when the store does not sell there', () => {
    expect(backBraceCheckoutCountry('uk')).toBe('GB');
    expect(backBraceCheckoutCountry('BR', ['US', 'GB'])).toBe('US');
  });
  it('shows the owner-reported 1,123 reviews', () => {
    expect(BACK_BRACE_REVIEW_TOTAL).toBe(1123);
  });
});
