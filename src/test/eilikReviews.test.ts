import { describe, expect, it } from 'vitest';
import { EILIK_REVIEWS, EILIK_REVIEW_SUMMARY } from '@/lib/eilikReviews';

describe('Eilik reviews', () => {
  it('shows the owner-supplied 4.68 rating from 1,167 reviews', () => {
    expect(EILIK_REVIEW_SUMMARY.average).toBe(4.68);
    expect(EILIK_REVIEW_SUMMARY.total).toBe(1167);
  });

  it('star breakdown adds up to the review total', () => {
    expect(EILIK_REVIEW_SUMMARY.breakdown.reduce((a, b) => a + b, 0)).toBe(EILIK_REVIEW_SUMMARY.total);
  });

  it('translated reviews are labelled', () => {
    const translated = EILIK_REVIEWS.filter((r) => r.note);
    expect(translated.map((r) => r.note)).toEqual(['Translated from Spanish', 'Translated from Japanese']);
  });
});
