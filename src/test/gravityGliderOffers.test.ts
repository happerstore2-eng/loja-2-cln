import { describe, expect, it } from 'vitest';
import { GLIDER_CHECKOUT_PRODUCTS, GLIDER_OFFERS, gliderOfferKey, gliderCheckoutLines } from '@/lib/gravityGliderOffers';

describe('Gravity Glider approved offers', () => {
  it.each([[1, 59.99, 59.99], [2, 107.98, 53.99], [3, 143.97, 47.99]] as const)('prices pack %i correctly', (pack, total, each) => {
    expect(GLIDER_OFFERS[pack].total).toBe(total);
    expect(GLIDER_OFFERS[pack].each).toBe(each);
  });
  it.each([[1, 1, false], [2, 1, true], [3, 3, true]] as const)('includes the approved gifts for pack %i', (pack, hands, orb) => {
    expect(GLIDER_OFFERS[pack].handGliders).toBe(hands);
    expect(GLIDER_OFFERS[pack].flyOrbb).toBe(orb);
  });
  it('registers every mixed-color offer exactly once', () => {
    const packs = GLIDER_CHECKOUT_PRODUCTS.filter((p) => p.key.includes('pack-'));
    expect(packs).toHaveLength(19);
    expect(new Set(packs.map((p) => p.key)).size).toBe(19);
    expect(gliderOfferKey(3, ['yellow', 'blue', 'red'])).toBe('gravity-glider-3pack-blue-red-yellow');
  });
  it('uses one bundle line and one optional battery line, never full-price single units', () => {
    expect(gliderCheckoutLines({ id: 'active', variants: { 'gravity-glider-2pack-blue-red': '123', 'gravity-glider-battery': '456' } }, 2, ['red', 'blue'], true)).toEqual([
      { key: 'gravity-glider-2pack-blue-red', rawId: '123', qty: 1 }, { key: 'gravity-glider-battery', rawId: '456', qty: 1 },
    ]);
  });
  it('blocks when the exact mixed-color bundle is absent', () => {
    expect(gliderCheckoutLines({ id: 'active', variants: { 'gravity-glider-1pack-blue': '123' } }, 2, ['blue', 'red'], false)).toBeNull();
  });
  it('never silently drops a selected battery', () => {
    expect(gliderCheckoutLines({ id: 'active', variants: { 'gravity-glider-1pack-blue': '123' } }, 1, ['blue'], true)).toBeNull();
  });
  it('rejects fallback checkout configuration', () => {
    expect(gliderCheckoutLines({ id: 'fallback', variants: { 'gravity-glider-1pack-blue': '123' } }, 1, ['blue'], false)).toBeNull();
  });
});