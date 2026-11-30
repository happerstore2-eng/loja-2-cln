import { describe, expect, it } from 'vitest';
import { CHANEL_25_PRICE_USD, almaBbMarket, fixedProductMarketPrice, productMarketAmount } from '@/lib/productMarketPrices';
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
  it('is fixed at 178 GBP in the UK', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'GBP')).toBe(178);
    expect(fixedProductMarketPrice('admin:louis-vuitton-alma-bb-bag', 'GBP')).toBe(178);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 229, 'GBP', 2)).toBe(356);
  });

  it('is fixed at 332 CAD in Canada', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'CAD')).toBe(332);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 229, 'CAD', 2)).toBe(664);
  });

  it('is fixed at 350 AUD in Australia', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'AUD')).toBe(350);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 229, 'AUD', 2)).toBe(700);
  });

  it('keeps the catalog USD price at 229', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'USD')).toBeNull();
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 229, 'USD')).toBe(229);
    for (let n = 1; n <= 5; n++) {
      expect(productMarketAmount(`lv-bb-ttk-${n}`, 229, 'USD')).toBe(229);
    }
  });

  it('converts an edited USD price instead of keeping the measured local amount', () => {
    expect(fixedProductMarketPrice('louis-vuitton-alma-bb-bag', 'GBP', 199)).toBeNull();
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 199, 'GBP')).toBeCloseTo(convertPrice(199, 'GBP'), 6);
    expect(productMarketAmount('louis-vuitton-alma-bb-bag', 199, 'GBP')).not.toBe(178);
    expect(productMarketAmount('lv-bb-ttk-2', 199, 'CAD')).toBeCloseTo(convertPrice(199, 'CAD'), 6);
  });

  it('follows ?country= for the US, UK, Canada, and Australia', () => {
    expect(almaBbMarket('louis-vuitton-alma-bb-bag', 'US')).toEqual({ country: 'US', currency: 'USD' });
    expect(almaBbMarket('lv-bb-ttk-3', 'GB')).toEqual({ country: 'GB', currency: 'GBP' });
    expect(almaBbMarket('admin:lv-bb-ttk-1', 'UK')).toEqual({ country: 'GB', currency: 'GBP' });
    expect(almaBbMarket('louis-vuitton-alma-bb-bag', 'CA')).toEqual({ country: 'CA', currency: 'CAD' });
    expect(almaBbMarket('louis-vuitton-alma-bb-bag', 'AU')).toEqual({ country: 'AU', currency: 'AUD' });
    expect(almaBbMarket('louis-vuitton-alma-bb-bag', 'DE')).toBeNull();
    expect(almaBbMarket('coach-tabby-20', 'GB')).toBeNull();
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

  it('converts an edited USD price instead of the measured 179 GBP', () => {
    expect(fixedProductMarketPrice('coach-tabby-20', 'GBP', 300)).toBeNull();
    expect(productMarketAmount('coach-tabby-20', 300, 'GBP')).toBeCloseTo(convertPrice(300, 'GBP'), 6);
    expect(productMarketAmount('coach-tabby-20', 300, 'USD')).toBe(300);
  });
});

describe('Alma BB TTK copies', () => {
  it('use the same $229 checkout amounts as the shop page', () => {
    for (let n = 1; n <= 5; n++) {
      expect(fixedProductMarketPrice(`lv-bb-ttk-${n}`, 'GBP')).toBe(178);
      expect(fixedProductMarketPrice(`lv-bb-ttk-${n}`, 'CAD')).toBe(332);
      expect(fixedProductMarketPrice(`lv-bb-ttk-${n}`, 'AUD')).toBe(350);
    }
  });
});
