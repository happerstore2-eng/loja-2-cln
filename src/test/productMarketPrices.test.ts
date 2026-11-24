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

describe('Alma BB UK price', () => {
  it('is fixed at 189 GBP in the UK', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'GBP')).toBe(189);
    expect(fixedProductMarketPrice('admin:louis-vuitton-alma-bb-bag', 'GBP')).toBe(189);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 220, 'GBP', 2)).toBe(378);
  });

  it('keeps 220 USD in the US', () => {
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 220, 'USD')).toBe(220);
  });
});

describe('Coach Tabby 20 UK price', () => {
  it('is fixed at 179 GBP in the UK', () => {
    expect(fixedProductMarketPrice('coach-tabby-20', 'GBP')).toBe(179);
    expect(fixedProductMarketPrice('admin:coach-tabby-20', 'GBP')).toBe(179);
    expect(productMarketAmount('coach-tabby-20', 155, 'GBP', 2)).toBe(358);
  });

  it('keeps 155 USD in the US', () => {
    expect(productMarketAmount('coach-tabby-20', 155, 'USD')).toBe(155);
  });
});
