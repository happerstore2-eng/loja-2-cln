import { describe, expect, it } from 'vitest';
import { CHANEL_25_PRICE_USD, fixedProductMarketPrice, productMarketAmount } from '@/lib/productMarketPrices';
import { convertPrice } from '@/lib/currency';

describe('Chanel 25 Mini market prices follow the dollar', () => {
  it('uses 249 USD as the base price', () => {
    expect(CHANEL_25_PRICE_USD).toBe(249);
    expect(productMarketAmount('chanel-25-mini', 249, 'USD')).toBe(249);
  });

  it('has no fixed UK, EU, CA, AU or NZ price for any colour or kit', () => {
    for (const color of ['', '-white', '-silver', '-burgundy']) {
      for (const suffix of ['', '-kit']) {
        const key = `chanel-25-mini${color}${suffix}`;
        for (const currency of ['GBP', 'EUR', 'CAD', 'AUD', 'NZD'] as const) {
          expect(fixedProductMarketPrice(key, currency)).toBeNull();
          expect(fixedProductMarketPrice(`admin:${key}`, currency)).toBeNull();
        }
      }
    }
  });

  it('converts the UK price from 249 USD instead of a fixed 295 GBP', () => {
    expect(productMarketAmount('chanel-25-mini', 249, 'GBP')).toBeCloseTo(convertPrice(249, 'GBP'), 6);
    expect(productMarketAmount('chanel-25-mini', 249, 'GBP')).not.toBe(295);
    expect(productMarketAmount('chanel-25-mini-kit', 249, 'GBP', 2)).toBeCloseTo(convertPrice(249, 'GBP') * 2, 6);
  });
});
