export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'BRL' | 'CAD' | 'AUD' | 'JPY' | 'KRW' | 'CHF' | 'SEK' | 'NOK' | 'DKK' | 'PLN' | 'CZK' | 'MXN' | 'SGD' | 'HKD' | 'NZD' | 'ILS' | 'AED' | 'MYR';

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  rate: number; // relative to USD
  decimals: number;
}

export const currencies: Record<CurrencyCode, CurrencyInfo> = {
  USD: { code: 'USD', symbol: '$', rate: 1, decimals: 2 },
  EUR: { code: 'EUR', symbol: '€', rate: 0.92, decimals: 2 },
  GBP: { code: 'GBP', symbol: '£', rate: 0.79, decimals: 2 },
  BRL: { code: 'BRL', symbol: 'R$', rate: 5.75, decimals: 2 },
  CAD: { code: 'CAD', symbol: 'CA$', rate: 1.36, decimals: 2 },
  AUD: { code: 'AUD', symbol: 'A$', rate: 1.53, decimals: 2 },
  JPY: { code: 'JPY', symbol: '¥', rate: 149, decimals: 0 },
  KRW: { code: 'KRW', symbol: '₩', rate: 1320, decimals: 0 },
  CHF: { code: 'CHF', symbol: 'CHF', rate: 0.88, decimals: 2 },
  SEK: { code: 'SEK', symbol: 'kr', rate: 10.5, decimals: 2 },
  NOK: { code: 'NOK', symbol: 'kr', rate: 10.8, decimals: 2 },
  DKK: { code: 'DKK', symbol: 'kr', rate: 6.85, decimals: 2 },
  PLN: { code: 'PLN', symbol: 'zł', rate: 4.02, decimals: 2 },
  CZK: { code: 'CZK', symbol: 'Kč', rate: 23.2, decimals: 2 },
  MXN: { code: 'MXN', symbol: 'MX$', rate: 17.1, decimals: 2 },
  SGD: { code: 'SGD', symbol: 'S$', rate: 1.34, decimals: 2 },
  HKD: { code: 'HKD', symbol: 'HK$', rate: 7.82, decimals: 2 },
  NZD: { code: 'NZD', symbol: 'NZ$', rate: 1.67, decimals: 2 },
  ILS: { code: 'ILS', symbol: '₪', rate: 3.65, decimals: 2 },
  AED: { code: 'AED', symbol: 'د.إ', rate: 3.67, decimals: 2 },
  MYR: { code: 'MYR', symbol: 'RM', rate: 4.47, decimals: 2 },
};

// Markup applied on top of FX conversion for non-USD currencies
export const NON_USD_MARKUP = 0.10;

export function convertPrice(amountUsd: number, currency: CurrencyCode): number {
  const info = currencies[currency];
  const markup = currency === 'USD' ? 1 : 1 + NON_USD_MARKUP;
  return amountUsd * info.rate * markup;
}

export function formatPrice(amountUsd: number | string, currency: CurrencyCode): string {
  const num = typeof amountUsd === 'string' ? parseFloat(amountUsd) : amountUsd;
  const info = currencies[currency];
  const markup = currency === 'USD' ? 1 : 1 + NON_USD_MARKUP;
  const converted = num * info.rate * markup;
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
}
