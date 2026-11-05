import { describe, expect, it } from 'vitest';
import { fixedProductMarketPrice, productMarketAmount } from '@/lib/productMarketPrices';

describe('Chanel 25 Mini UK price', () => {
  it('fixes every color and earrings kit at 295 GBP', () => {
    for (const color of ['', '-white', '-silver', '-burgundy']) {
      for (const suffix of ['', '-kit']) {
        const key = `chanel-25-mini${color}${suffix}`;
        expect(productMarketAmount(key, 389, 'GBP')).toBe(295);
        expect(productMarketAmount(`admin:${key}`, 389, 'GBP')).toBe(295);
      }
    }
    expect(productMarketAmount('chanel-25-mini-uk-gbp', 389, 'GBP')).toBe(295);
  });

  it('charges 590 GBP for two UK bags', () => {
    expect(productMarketAmount('chanel-25-mini-kit', 389, 'GBP', 2)).toBe(590);
  });

  it('preserves the 389 USD base price', () => {
    expect(productMarketAmount('chanel-25-mini', 389, 'USD')).toBe(389);
  });

  it('does not override other products or markets', () => {
    expect(fixedProductMarketPrice('coach-tabby-20', 'GBP')).toBeNull();
    expect(fixedProductMarketPrice('chanel-25-mini', 'EUR')).toBeNull();
  });
});