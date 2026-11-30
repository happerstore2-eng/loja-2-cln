import { checkoutCurrencyForCountry } from './checkoutMarkets';
import { convertPrice, formatPrice, type CurrencyCode } from './currency';
import { normalizeCountryCode } from './geoCountry';

/** Chanel 25 Mini USD price; every market (UK, EU, DE, CA, AU, NZ…) converts from it. */
export const CHANEL_25_PRICE_USD = 349;
export const CHANEL_25_COMPARE_USD = 6900;

/**
 * Product-specific fixed market prices that bypass currency conversion.
 * The Chanel 25 Mini follows the dollar in every market (no entry here).
 */
/** Measured checkout for the $189 TTK Alma BB copies. */
export const ALMA_BB_UK_PRICE_GBP = 147;
export const ALMA_BB_CA_PRICE_CAD = 274;
export const ALMA_BB_AU_PRICE_AUD = 289;
/** Measured checkout for /s/louis-vuitton-alma-bb-bag at USD 199. */
export const ALMA_BB_SHOP_UK_PRICE_GBP = 155;
export const ALMA_BB_SHOP_CA_PRICE_CAD = 289;
export const ALMA_BB_SHOP_AU_PRICE_AUD = 305;
/** Identical Alma BB copies, each with its own Checkouts variant. */
export const ALMA_BB_TTK_HANDLES = [1, 2, 3, 4, 5].map((n) => `lv-bb-ttk-${n}`);
export const COACH_TABBY_20_UK_PRICE_GBP = 179;

const FIXED_MARKET_PRICES: Record<string, Partial<Record<CurrencyCode, number>>> = {
  'louis-vuitton-alma-bb-bag': { GBP: ALMA_BB_SHOP_UK_PRICE_GBP, CAD: ALMA_BB_SHOP_CA_PRICE_CAD, AUD: ALMA_BB_SHOP_AU_PRICE_AUD },
  ...Object.fromEntries(ALMA_BB_TTK_HANDLES.map((h) => [h, { GBP: ALMA_BB_UK_PRICE_GBP, CAD: ALMA_BB_CA_PRICE_CAD, AUD: ALMA_BB_AU_PRICE_AUD }])),
  'coach-tabby-20': { GBP: COACH_TABBY_20_UK_PRICE_GBP },
};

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

const ALMA_BB_MARKETS = new Set(['US', 'GB', 'CA', 'AU']);

export function isAlmaBbKey(key: string | null | undefined): boolean {
  const normalized = key?.replace(/^admin:/, '');
  return normalized === 'louis-vuitton-alma-bb-bag' || ALMA_BB_TTK_HANDLES.includes(normalized ?? '');
}

/**
 * US, UK, Canada, and Australia show the measured checkout amount.
 * `?country=` and the geo cookie select the market; other countries keep the caller's currency.
 */
export function almaBbMarket(
  key: string | null | undefined,
  country: string | null | undefined,
): { country: string; currency: CurrencyCode } | null {
  if (!isAlmaBbKey(key)) return null;
  const code = normalizeCountryCode(country);
  if (!code || !ALMA_BB_MARKETS.has(code)) return null;
  return { country: code, currency: checkoutCurrencyForCountry(code) };
}