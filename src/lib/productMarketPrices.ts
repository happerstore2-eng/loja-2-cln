import { convertPrice, formatPrice, type CurrencyCode } from './currency';

/** Product-specific market prices are independent of exchange-rate refreshes. */
export const CHANEL_25_UK_PRICE = 220;

export function fixedProductMarketPrice(key: string | null | undefined, currency: CurrencyCode): number | null {
  const normalized = key?.replace(/^admin:/, '');
  return currency === 'GBP' && normalized && /^chanel-25-mini(?:$|-)/.test(normalized)
    ? CHANEL_25_UK_PRICE
    : null;
}

export function productMarketAmount(key: string | null | undefined, usdPrice: number, currency: CurrencyCode, quantity = 1): number {
  return (fixedProductMarketPrice(key, currency) ?? convertPrice(usdPrice, currency)) * quantity;
}

export function formatProductMarketPrice(key: string | null | undefined, usdPrice: number, currency: CurrencyCode, quantity = 1): string {
  return formatPrice(productMarketAmount(key, usdPrice, currency, quantity), currency, { alreadyConverted: true });
}