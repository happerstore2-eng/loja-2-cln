import { describe, expect, it } from 'vitest';
import { GLIDER_CHECKOUT_PRODUCTS, GLIDER_OFFERS, gliderCheckoutLines } from '@/lib/gravityGliderOffers';

const all = { 'gravity-glider-blue': '1', 'gravity-glider-red': '2', 'gravity-glider-yellow': '3', 'gravity-glider-hand-glider': '4', 'gravity-glider-fly-orbb': '5', 'gravity-glider-battery': '6' };
describe('Gravity Glider offers', () => {
  it.each([[1, 59.99, 59.99], [2, 107.98, 53.99], [3, 143.97, 47.99]] as const)('prices pack %i correctly', (pack, total, each) => {
    expect(GLIDER_OFFERS[pack].total).toBe(total);
    expect(GLIDER_OFFERS[pack].each).toBe(each);
  });
  it('registers only one variant per colour', () => {
    expect(GLIDER_CHECKOUT_PRODUCTS.map((p) => p.key).filter((k) => /blue|red|yellow/.test(k))).toEqual(['gravity-glider-blue', 'gravity-glider-red', 'gravity-glider-yellow']);
  });
  it('combines colours with quantities, gifts and battery in one checkout', () => {
    expect(gliderCheckoutLines({ id: 'a', variants: all }, 3, ['red', 'blue', 'red'], true)).toEqual([
      { key: 'gravity-glider-blue', rawId: '1', qty: 1 }, { key: 'gravity-glider-red', rawId: '2', qty: 2 },
      { key: 'gravity-glider-hand-glider', rawId: '4', qty: 3 }, { key: 'gravity-glider-fly-orbb', rawId: '5', qty: 1 }, { key: 'gravity-glider-battery', rawId: '6', qty: 1 },
    ]);
  });
  it('1 pack has hand glider but no Fly Orbb', () => {
    expect(gliderCheckoutLines({ id: 'a', variants: all }, 1, ['yellow'], false)?.map((l) => l.key)).toEqual(['gravity-glider-yellow', 'gravity-glider-hand-glider']);
  });
  it('blocks when a selected colour has no ID', () => {
    expect(gliderCheckoutLines({ id: 'a', variants: { ...all, 'gravity-glider-red': '' } }, 2, ['blue', 'red'], false)).toBeNull();
  });
  it('rejects fallback configuration', () => {
    expect(gliderCheckoutLines({ id: 'fallback', variants: all }, 1, ['blue'], false)).toBeNull();
  });
});
