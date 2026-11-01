import { describe, expect, it } from 'vitest';
import { FLYBALL_REVIEW_COUNT } from '@/lib/flyballReviews';

describe('owner-supplied Flyball review total', () => {
  it('retains the reported 6,404 reviews', () => {
    expect(FLYBALL_REVIEW_COUNT).toBe(6404);
  });
});