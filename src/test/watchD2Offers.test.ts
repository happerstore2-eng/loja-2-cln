import { describe, expect, it } from 'vitest';
import { watchD2Offer } from '@/lib/watchD2Offers';
import { configuredVariantId } from '@/lib/luxuryCheckout';

describe('Watch D2 offers', () => {
  it('charges $149 for one watch', () => {
    expect(watchD2Offer('black', 1).totalUsd).toBe(149);
  });
  it('charges $199 total for two watches with gifts', () => {
    expect(watchD2Offer('white', 2).totalUsd).toBe(199);
  });
  it('displays price per unit: $149 each and $99.50 each with gifts', () => {
    expect(watchD2Offer('black', 1).perUnitUsd).toBe(149);
    expect(watchD2Offer('white', 2).perUnitUsd).toBe(99.5);
  });
  it('includes an oximeter and glucose meter only with two watches', () => {
    expect(watchD2Offer('black', 2).gifts).toEqual(['oximeter', 'glucose-meter']);
    expect(watchD2Offer('black', 1).gifts).toEqual([]);
  });
  it.each(['black', 'white'] as const)('requires the actual %s bundle variant, not two singles', (color) => {
    const offer = watchD2Offer(color, 2);
    expect(offer.checkoutQuantity).toBe(1);
    expect(configuredVariantId({ id: 'active', variants: { [`watch-d2-${color}`]: '149001' } }, offer.productKey)).toBeUndefined();
    expect(configuredVariantId({ id: 'active', variants: { [offer.productKey]: '249001' } }, offer.productKey)).toBe('249001');
  });
});