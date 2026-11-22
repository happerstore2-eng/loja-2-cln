import { beforeEach, describe, expect, it } from 'vitest';
import { cloudMaxCartTotals } from '@/lib/cloudMaxOffer';
import { cloudMaxCartPairs, useCloudMaxCart } from '@/stores/cloudMaxCartStore';

describe('Cloud Max cart: Buy 1 Get 1 Free', () => {
  it('charges £129 for one pair', () => {
    expect(cloudMaxCartTotals(1)).toMatchObject({ subtotal: 129, discount: 0, total: 129, nextPairFree: true });
  });
  it('makes the second pair free: 2 pairs for £129', () => {
    expect(cloudMaxCartTotals(2)).toMatchObject({ subtotal: 258, freePairs: 1, discount: 129, total: 129, nextPairFree: false });
  });
  it('charges £258 for 3 pairs and 4 pairs', () => {
    expect(cloudMaxCartTotals(3).total).toBe(258);
    expect(cloudMaxCartTotals(4).total).toBe(258);
  });
});

describe('Cloud Max cart contents', () => {
  beforeEach(() => useCloudMaxCart.setState({ lines: [], isOpen: false }));

  it('only accepts Cloud Max colours and UK sizes', () => {
    useCloudMaxCart.getState().add('black', 'UK 8');
    useCloudMaxCart.getState().add('mnd-001-solar-red', 'UK 8');
    useCloudMaxCart.getState().add('white', 'US 9');
    expect(useCloudMaxCart.getState().lines).toEqual([{ color: 'black', size: 'UK 8', quantity: 1 }]);
  });
  it('opens the cart on add and merges the same colour and size', () => {
    useCloudMaxCart.getState().add('pink', 'UK 5');
    useCloudMaxCart.getState().add('pink', 'UK 5');
    expect(useCloudMaxCart.getState().isOpen).toBe(true);
    expect(useCloudMaxCart.getState().lines).toEqual([{ color: 'pink', size: 'UK 5', quantity: 2 }]);
  });
  it('sends one pair per unit to checkout', () => {
    expect(cloudMaxCartPairs([{ color: 'black', size: 'UK 8', quantity: 2 }, { color: 'white', size: 'UK 6', quantity: 1 }])).toEqual([
      { color: 'black', size: 'UK 8' }, { color: 'black', size: 'UK 8' }, { color: 'white', size: 'UK 6' },
    ]);
  });
});
