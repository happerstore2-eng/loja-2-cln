import { describe, expect, it } from 'vitest';
import { ALMA_BB_REVIEWS } from '@/lib/almaBbReviews';

describe('Alma BB testimonials', () => {
  it('lists the 30 owner-supplied testimonials, starting with Sophie Williams', () => {
    expect(ALMA_BB_REVIEWS).toHaveLength(30);
    expect(ALMA_BB_REVIEWS[0].name).toBe('Sophie Williams');
    expect(ALMA_BB_REVIEWS[29].name).toBe('Victoria Hughes');
  });
});
