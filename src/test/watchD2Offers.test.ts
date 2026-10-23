import { describe, expect, it } from 'vitest';
import { watchD2Offer } from '@/lib/watchD2Offers';
import { configuredVariantId } from '@/lib/luxuryCheckout';

describe('Watch D2 offers', () => {
  it('charges $99 for one watch', () => {
    expect(watchD2Offer('black', 1).totalUsd).toBe(99);
  });
  it('charges $169 total for two watches with gifts', () => {
    expect(watchD2Offer('white', 2).totalUsd).toBe(169);
  });
  it('displays price per unit: $99 each and $84.50 each with gifts', () => {
    expect(watchD2Offer('black', 1).perUnitUsd).toBe(99);
    expect(watchD2Offer('white', 2).perUnitUsd).toBe(84.5);
  });
  it('includes an oximeter and glucose meter only with two watches', () => {
    expect(watchD2Offer('black', 2).gifts).toEqual(['oximeter', 'glucose-meter']);
    expect(watchD2Offer('black', 1).gifts).toEqual([]);
  });
  it.each(['black', 'white'] as const)('requires the actual %s bundle variant, not two singles', (color) => {
    const offer = watchD2Offer(color, 2);
    expect(offer.checkoutQuantity).toBe(1);
    expect(configuredVariantId({ id: 'active', variants: { [`watch-d2-${color}`]: '99001' } }, offer.productKey)).toBeUndefined();
    expect(configuredVariantId({ id: 'active', variants: { [offer.productKey]: '169001' } }, offer.productKey)).toBe('169001');
  });
});
