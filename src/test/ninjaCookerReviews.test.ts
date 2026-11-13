import { describe, expect, it } from 'vitest';
import { NINJA_REVIEW_TOTAL, NINJA_REVIEWS, ninjaReviewSummary } from '@/lib/ninjaCookerReviews';

describe('Ninja PossibleCooker reviews', () => {
  it('shows the owner-reported total of 10,492 reviews', () => {
    expect(NINJA_REVIEW_TOTAL).toBe(10492);
    expect(ninjaReviewSummary().total).toBe(20);
  });
  it('averages the supplied star ratings', () => {
    expect(ninjaReviewSummary()).toMatchObject({ average: 4.8, breakdown: [16, 4, 0, 0, 0] });
  });
  it('shows no reviewer locations', () => {
    expect(NINJA_REVIEWS.every((r) => !/, UK\b/.test(`${r.name} ${r.date}`))).toBe(true);
  });
});

describe('Ninja review photos', () => {
  it('attaches each of the six photos to exactly one review', () => {
    const ids = NINJA_REVIEWS.flatMap((r) => r.photos);
    expect(ids.sort()).toEqual(['photo-1', 'photo-2', 'photo-3', 'photo-4', 'photo-5', 'photo-6']);
  });
});
