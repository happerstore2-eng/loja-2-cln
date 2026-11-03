import { describe, expect, it } from 'vitest';
import { CHANEL_JAPAN_OFFER } from '@/lib/chanelJapanOffer';
import { configuredVariantId, LUXURY_PRODUCT_KEYS } from '@/lib/luxuryCheckout';

describe('isolated Japanese Chanel offer', () => {
  it('costs exactly 34900 yen', () => { expect(CHANEL_JAPAN_OFFER.price).toBe(34900); expect(CHANEL_JAPAN_OFFER.currency).toBe('JPY'); });
  it('compares against exactly 1168000 yen', () => { expect(CHANEL_JAPAN_OFFER.compareAt).toBe(1168000); });
  it('has its own registered product without substituting international Chanel', () => {
    expect(LUXURY_PRODUCT_KEYS.filter(p => p.key === CHANEL_JAPAN_OFFER.key)).toHaveLength(1);
    expect(configuredVariantId({ id: 'active', variants: { 'chanel-25-mini': '123' } }, CHANEL_JAPAN_OFFER.key)).toBeUndefined();
    expect(configuredVariantId({ id: 'active', variants: { 'chanel-25-jp': '456', 'chanel-25-mini': '123' } }, CHANEL_JAPAN_OFFER.key)).toBe('456');
  });
});