import { describe, expect, it } from 'vitest';
import { fixedProductMarketPrice, productMarketAmount } from '@/lib/productMarketPrices';

describe('Chanel 25 Mini UK price', () => {
  it('fixes every color and earrings kit at 220 GBP', () => {
    for (const color of ['', '-white', '-silver', '-burgundy']) {
      for (const suffix of ['', '-kit']) {
        const key = `chanel-25-mini${color}${suffix}`;
        expect(productMarketAmount(key, 289, 'GBP')).toBe(220);
        expect(productMarketAmount(`admin:${key}`, 289, 'GBP')).toBe(220);
      }
    }
    expect(productMarketAmount('chanel-25-mini-uk-gbp', 289, 'GBP')).toBe(220);
  });

  it('charges 440 GBP for two UK bags', () => {
    expect(productMarketAmount('chanel-25-mini-kit', 289, 'GBP', 2)).toBe(440);
  });

  it('preserves the 289 USD base price', () => {
    expect(productMarketAmount('chanel-25-mini', 289, 'USD')).toBe(289);
  });

  it('does not override other products or markets', () => {
    expect(fixedProductMarketPrice('coach-tabby-20', 'GBP')).toBeNull();
    expect(fixedProductMarketPrice('chanel-25-mini', 'EUR')).toBeNull();
  });
});