import { describe, expect, it } from 'vitest';
import { CHANEL_STUDIO_PRICE_USD } from '@/lib/chanelStudioOffer';
import { productMarketAmount } from '@/lib/productMarketPrices';

describe('isolated Chanel studio offer', () => {
  it('displays the requested 389 USD price', () => {
    expect(productMarketAmount('chanel-25-mini', CHANEL_STUDIO_PRICE_USD, 'USD')).toBe(389);
  });
  it('keeps the existing fixed UK offer', () => {
    expect(productMarketAmount('chanel-25-mini', CHANEL_STUDIO_PRICE_USD, 'GBP')).toBe(295);
  });
});