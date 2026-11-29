import { describe, expect, it } from 'vitest';
import { CHANEL_25_PRICE_USD, fixedProductMarketPrice, productMarketAmount } from '@/lib/productMarketPrices';
import { convertPrice } from '@/lib/currency';

describe('Chanel 25 Mini market prices follow the dollar', () => {
  it('uses 349 USD as the base price', () => {
    expect(CHANEL_25_PRICE_USD).toBe(349);
    expect(productMarketAmount('chanel-25-mini', 349, 'USD')).toBe(349);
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

  it('converts the UK price from 349 USD instead of a fixed 295 GBP', () => {
    expect(productMarketAmount('chanel-25-mini', 349, 'GBP')).toBeCloseTo(convertPrice(349, 'GBP'), 6);
    expect(productMarketAmount('chanel-25-mini', 349, 'GBP')).not.toBe(295);
    expect(productMarketAmount('chanel-25-mini-kit', 349, 'GBP', 2)).toBeCloseTo(convertPrice(349, 'GBP') * 2, 6);
  });
});

describe('Alma BB fixed market prices', () => {
  it('is fixed at 188 GBP in the UK', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'GBP')).toBe(188);
    expect(fixedProductMarketPrice('admin:louis-vuitton-alma-bb-bag', 'GBP')).toBe(188);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 189, 'GBP', 2)).toBe(376);
  });

  it('is fixed at 351 CAD in Canada', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'CAD')).toBe(350);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 189, 'CAD', 2)).toBe(700);
  });

  it('is fixed at 372 AUD in Australia', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'AUD')).toBe(317);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 189, 'AUD', 2)).toBe(634);
  });

  it('keeps 189 USD in the US', () => {
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 189, 'USD')).toBe(189);
    for (let n = 1; n <= 5; n++) {
      expect(productMarketAmount(`lv-bb-ttk-${n}`, 189, 'USD')).toBe(189);
    }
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

describe('Alma BB TTK copies', () => {
  it('use the same fixed market prices as the Alma BB', () => {
    for (let n = 1; n <= 5; n++) {
      expect(fixedProductMarketPrice(`lv-bb-ttk-${n}`, 'GBP')).toBe(188);
      expect(fixedProductMarketPrice(`lv-bb-ttk-${n}`, 'CAD')).toBe(350);
      expect(fixedProductMarketPrice(`lv-bb-ttk-${n}`, 'AUD')).toBe(317);
    }
  });
});
