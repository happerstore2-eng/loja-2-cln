import { describe, expect, it } from 'vitest';
import { BAG_STATS, bagStatFor, formatCount, stockWarningFor } from '@/lib/bagStats';

describe('per-product review and stock numbers (owner-supplied table)', () => {
  it('Chanel 25 Mini Black shows 6,341 reviews and 12 units', () => {
    expect(bagStatFor('chanel-25-mini')).toEqual({ reviews: 6341, units: 12 });
  });

  it('every catalog entry carries a review count and 4-18 remaining units', () => {
    for (const [key, s] of Object.entries(BAG_STATS)) {
      expect(s.reviews, key).toBeGreaterThan(0);
      expect(s.units, key).toBeGreaterThanOrEqual(4);
      expect(s.units, key).toBeLessThanOrEqual(18);
    }
  });

  it('formats counts with English separators (6341 -> "6,341")', () => {
    expect(formatCount(6341)).toBe('6,341');
  });

  it('stock warning uses the exact unit count', () => {
    expect(stockWarningFor('chanel-25-mini')).toBe('Limited Stock — Only 12 Units In Stock');
  });

  it('matches the owner table for representative products', () => {
    expect(bagStatFor('celine-classique-triomphe-bag-in-natural-calfskin-leather')).toEqual({ reviews: 4827, units: 7 });
    expect(bagStatFor('gucci-dionysus-super-mini-supreme-bag')).toEqual({ reviews: 2394, units: 11 });
    expect(bagStatFor('medium-le-city-bag-in-black-balenciaga')).toEqual({ reviews: 6218, units: 4 });
    expect(bagStatFor('saint-laurent-le-5-a-7-hobo-bag')).toEqual({ reviews: 2576, units: 13 });
    expect(bagStatFor('coach-tabby-26-brown')).toEqual({ reviews: 3857, units: 11 });
    expect(bagStatFor('lv-neverfull-gm')).toEqual({ reviews: 4219, units: 9 });
  });

  it('kit variants share the numbers of their colorway', () => {
    expect(bagStatFor('chanel-25-mini-white-kit')).toEqual(bagStatFor('chanel-25-mini-white'));
    expect(bagStatFor('chanel-25-mini-kit')).toEqual(bagStatFor('chanel-25-mini'));
  });

  it('unknown products have no entry (presentation keeps its fallback)', () => {
    expect(bagStatFor('jbl-boombox-4')).toBeUndefined();
    expect(bagStatFor('ysl-heels-bag')).toBeUndefined();
  });
});
