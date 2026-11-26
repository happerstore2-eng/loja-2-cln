import { describe, expect, it } from 'vitest';
import { ALMA_BB_REVIEWS, ALMA_BB_REVIEW_PHOTOS } from '@/lib/almaBbReviews';

describe('Alma BB testimonials', () => {
  it('includes the 20 owner-supplied testimonials', () => {
    expect(ALMA_BB_REVIEWS).toHaveLength(20);
  });
  it('matches the seven supplied photos to the first seven testimonials in upload order', () => {
    expect(ALMA_BB_REVIEW_PHOTOS).toHaveLength(7);
    const names = ['Jennifer Mitchell', 'Michelle Anderson', 'Sarah Thompson', 'Amanda Wilson', 'Elizabeth Morgan', 'Rachel Bennett', 'Karen Williams'];
    names.forEach((name, index) => {
      expect(ALMA_BB_REVIEWS[index].name).toBe(name);
      expect(ALMA_BB_REVIEWS[index].image).toBe(ALMA_BB_REVIEW_PHOTOS[index]);
      expect(ALMA_BB_REVIEWS[index].image).toContain(`alma-bb-unboxing-${324 + index}.png`);
    });
  });
  it('does not reuse photos for the remaining thirteen testimonials', () => {
    expect(ALMA_BB_REVIEWS.slice(7)).toHaveLength(13);
    expect(ALMA_BB_REVIEWS.slice(7).every(review => review.image === undefined)).toBe(true);
  });
});
