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
/** Measured checkout for every Alma BB at USD 229. */
export const ALMA_BB_UK_PRICE_GBP = 178;
export const ALMA_BB_CA_PRICE_CAD = 332;
export const ALMA_BB_AU_PRICE_AUD = 350;
/** Identical Alma BB copies, each with its own Checkouts variant. */
export const ALMA_BB_TTK_HANDLES = [1, 2, 3, 4, 5].map((n) => `lv-bb-ttk-${n}`);
export const COACH_TABBY_20_UK_PRICE_GBP = 179;

const FIXED_MARKET_PRICES: Record<string, Partial<Record<CurrencyCode, number>>> = {
  'louis-vuitton-alma-bb-bag': { GBP: ALMA_BB_UK_PRICE_GBP, CAD: ALMA_BB_CA_PRICE_CAD, AUD: ALMA_BB_AU_PRICE_AUD },
  ...Object.fromEntries(ALMA_BB_TTK_HANDLES.map((h) => [h, { GBP: ALMA_BB_UK_PRICE_GBP, CAD: ALMA_BB_CA_PRICE_CAD, AUD: ALMA_BB_AU_PRICE_AUD }])),
  'coach-tabby-20': { GBP: COACH_TABBY_20_UK_PRICE_GBP },
};

/**
 * USD amount each fixed local price was measured against.
 * Catalog keys that share a checkout measurement but have no fixed local
 * price are listed too, so an edited admin price does not keep showing the
 * old checkout amount.
 */
const MEASURED_USD_BASE: Record<string, number> = {
  'chanel-25-mini': CHANEL_25_PRICE_USD,
  'chanel-25-mini-white': CHANEL_25_PRICE_USD,
  'chanel-25-mini-silver': CHANEL_25_PRICE_USD,
  'chanel-25-mini-burgundy': CHANEL_25_PRICE_USD,
  'chanel-25-mini-kit': CHANEL_25_PRICE_USD,
  'chanel-25-mini-white-kit': CHANEL_25_PRICE_USD,
  'chanel-25-mini-silver-kit': CHANEL_25_PRICE_USD,
  'chanel-25-mini-burgundy-kit': CHANEL_25_PRICE_USD,
  'louis-vuitton-alma-bb-bag': 229,
  ...Object.fromEntries(ALMA_BB_TTK_HANDLES.map((h) => [h, 229])),
  'coach-tabby-20': 155,
  'coach-tabby': 155,
  'lv-neverfull-gm': 330,
  'lv-neverfull-noir': 400,
  'lv-boulogne': 310,
  'coach-tabby-26-brown': 340,
  'ysl-heels-bag': 409,
  'jbl-boombox-4': 189,
  'blue-halo-bird-watch-br-129': 129,
  'kids-clear-bubble-umbrella': 59,
  'medium-le-city-bag-in-black-balenciaga': 460,
  'celine-classique-triomphe-bag-in-natural-calfskin-leather': 410,
  'gucci-dionysus-super-mini-supreme-bag': 330,
  'gucci-ophidia-mini-bag': 360,
  'louis-vuitton-pochette-felicie': 330,
  'mini-rowan-crossbody-bag-in-signature-canvas-coach': 300,
  'mini-ysl-vanity-bag-in-lambskin-leather': 325,
  'prada-bonnie-medium-suede-handbag': 340,
  'saint-laurent-le-37-leather-bucket-bag': 460,
  'saint-laurent-le-5-a-7-hobo-bag': 380,
  'saint-laurent-le-5-a-7-hobo-bag-black': 400,
  'saint-laurent-medium-kate-shoulder-bag': 340,
};

export function normalizeProductKey(key: string | null | undefined): string {
  return key?.replace(/^admin:/, '') ?? '';
}

/** USD price the fixed/measured local amounts were taken at, when we know it. */
export function measuredUsdBase(key: string | null | undefined): number | null {
  const normalized = normalizeProductKey(key);
  return normalized ? MEASURED_USD_BASE[normalized] ?? null : null;
}

/**
 * True when the USD price still matches the measured base, or when this key
 * has no recorded base (callers keep their existing pricing).
 */
export function usdMatchesMeasuredBase(key: string | null | undefined, usdPrice: number): boolean {
  const base = measuredUsdBase(key);
  if (base == null) return true;
  return Math.abs(usdPrice - base) < 0.001;
}

export function fixedProductMarketPrice(
  key: string | null | undefined,
  currency: CurrencyCode,
  usdPrice?: number,
): number | null {
  const normalized = normalizeProductKey(key);
  const fixed = (normalized && FIXED_MARKET_PRICES[normalized]?.[currency]) ?? null;
  if (fixed == null) return null;
  if (usdPrice != null && !usdMatchesMeasuredBase(normalized, usdPrice)) return null;
  return fixed;
}

export function productMarketAmount(key: string | null | undefined, usdPrice: number, currency: CurrencyCode, quantity = 1): number {
  return (fixedProductMarketPrice(key, currency, usdPrice) ?? convertPrice(usdPrice, currency)) * quantity;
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