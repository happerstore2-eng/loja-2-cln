import { convertPrice } from '@/lib/currency';
import { describe, expect, it } from 'vitest';
import { CHANEL_STUDIO_PRICE_USD } from '@/lib/chanelStudioOffer';
import { productMarketAmount } from '@/lib/productMarketPrices';

describe('isolated Chanel studio offer', () => {
  it('displays the requested 249 USD price', () => {
    expect(productMarketAmount('chanel-25-mini', CHANEL_STUDIO_PRICE_USD, 'USD')).toBe(249);
  });
  it('converts the UK price from the dollar price', () => {
    expect(productMarketAmount('chanel-25-mini', CHANEL_STUDIO_PRICE_USD, 'GBP')).toBeCloseTo(convertPrice(249, 'GBP'), 6);
  });
});