import { convertPrice, formatPrice, type CurrencyCode } from './currency';

/** Chanel 25 Mini USD price; every market (UK, EU, DE, CA, AU, NZ…) converts from it. */
export const CHANEL_25_PRICE_USD = 249;
export const CHANEL_25_COMPARE_USD = 6900;

/**
 * Product-specific fixed market prices that bypass currency conversion.
 * Currently none: the owner asked the Chanel 25 Mini to follow the dollar in every market.
 */
const FIXED_MARKET_PRICES: Record<string, Partial<Record<CurrencyCode, number>>> = {};

export function fixedProductMarketPrice(key: string | null | undefined, currency: CurrencyCode): number | null {
  const normalized = key?.replace(/^admin:/, '');
  return (normalized && FIXED_MARKET_PRICES[normalized]?.[currency]) ?? null;
}

export function productMarketAmount(key: string | null | undefined, usdPrice: number, currency: CurrencyCode, quantity = 1): number {
  return (fixedProductMarketPrice(key, currency) ?? convertPrice(usdPrice, currency)) * quantity;
}

export function formatProductMarketPrice(key: string | null | undefined, usdPrice: number, currency: CurrencyCode, quantity = 1): string {
  return formatPrice(productMarketAmount(key, usdPrice, currency, quantity), currency, { alreadyConverted: true });
}