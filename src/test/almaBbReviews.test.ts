import { describe, expect, it } from 'vitest';
import { ALMA_BB_REVIEWS, ALMA_BB_REVIEW_PHOTOS } from '@/lib/almaBbReviews';

describe('Alma BB testimonials', () => {
  it('includes the 20 owner-supplied testimonials', () => {
    expect(ALMA_BB_REVIEWS).toHaveLength(20);
  });
  it('keeps all seven photos separate from named testimonials', () => {
    expect(ALMA_BB_REVIEW_PHOTOS).toHaveLength(7);
    expect(ALMA_BB_REVIEWS.every(review => !('image' in review) && !('images' in review))).toBe(true);
  });
});
