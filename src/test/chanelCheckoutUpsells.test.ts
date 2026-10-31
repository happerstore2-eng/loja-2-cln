import { describe, expect, it } from 'vitest';
import { CHANEL_CHECKOUT_UPSELLS, chanelUpsellLines, configuredChanelLines } from '../lib/chanelCheckoutUpsells';

describe('Chanel optional add-ons', () => {
  it('prices the luxury surprise gift at $49 instead of $199', () => {
    expect(CHANEL_CHECKOUT_UPSELLS[0].price).toBe(49);
    expect(CHANEL_CHECKOUT_UPSELLS[0].compareAt).toBe(199);
  });
  it('prices the two-year warranty at $49', () => {
    expect(CHANEL_CHECKOUT_UPSELLS[1].price).toBe(49);
  });
  it('adds one unit of each selected upsell to the bag checkout', () => {
    const selected = CHANEL_CHECKOUT_UPSELLS.map((offer) => offer.key);
    const ids: Record<string, string> = { bag: '101', [selected[0]]: '102', [selected[1]]: '103' };
    expect(configuredChanelLines([{ key: 'bag', qty: 2 }, ...chanelUpsellLines(selected)], (key) => ids[key])).toBe('101:2,102:1,103:1');
  });
  it('never adds unselected upsells', () => {
    expect(chanelUpsellLines([])).toEqual([]);
  });
  it('does not silently drop an add-on without a configured ID', () => {
    expect(() => configuredChanelLines([{ key: 'gift', qty: 1 }], () => undefined)).toThrow('not available');
  });
});