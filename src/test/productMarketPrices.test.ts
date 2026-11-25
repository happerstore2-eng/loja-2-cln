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

describe('Alma BB fixed market prices', () => {
  it('is fixed at 188 GBP in the UK', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'GBP')).toBe(188);
    expect(fixedProductMarketPrice('admin:louis-vuitton-alma-bb-bag', 'GBP')).toBe(188);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 242, 'GBP', 2)).toBe(376);
  });

  it('is fixed at 351 CAD in Canada', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'CAD')).toBe(351);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 242, 'CAD', 2)).toBe(702);
  });

  it('is fixed at 372 AUD in Australia', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'AUD')).toBe(372);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 242, 'AUD', 2)).toBe(744);
  });

  it('keeps 242 USD in the US', () => {
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 242, 'USD')).toBe(242);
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
