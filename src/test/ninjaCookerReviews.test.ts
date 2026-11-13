import { describe, expect, it } from 'vitest';
import { NINJA_ORDER_COUNT, NINJA_REVIEWS, ninjaReviewSummary } from '@/lib/ninjaCookerReviews';

describe('Ninja PossibleCooker reviews', () => {
  it('counts only the real reviews, separate from the 10,492 orders', () => {
    expect(NINJA_ORDER_COUNT).toBe(10492);
    expect(ninjaReviewSummary().total).toBe(20);
  });
  it('averages the supplied star ratings', () => {
    expect(ninjaReviewSummary()).toMatchObject({ average: 4.8, breakdown: [16, 4, 0, 0, 0] });
  });
  it('shows no reviewer locations', () => {
    expect(NINJA_REVIEWS.every((r) => !/, UK\b/.test(`${r.name} ${r.date}`))).toBe(true);
  });
});
