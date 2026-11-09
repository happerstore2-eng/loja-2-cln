export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'BRL' | 'CAD' | 'AUD' | 'JPY' | 'KRW' | 'CHF' | 'SEK' | 'NOK' | 'DKK' | 'PLN' | 'CZK' | 'MXN' | 'SGD' | 'HKD' | 'NZD' | 'ILS' | 'AED' | 'MYR' | 'HUF' | 'RON' | 'BGN' | 'ISK';

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  rate: number; // relative to USD (fallback; overridden by live rates when available)
  decimals: number;
}

// Fallback rates — used only until the live rates fetch resolves.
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
  HUF: { code: 'HUF', symbol: 'Ft', rate: 355, decimals: 0 },
  RON: { code: 'RON', symbol: 'lei', rate: 4.55, decimals: 2 },
  BGN: { code: 'BGN', symbol: 'лв', rate: 1.80, decimals: 2 },
  ISK: { code: 'ISK', symbol: 'kr', rate: 138, decimals: 0 },
};

/**
 * International campaign markup: every converted (non-USD) price is shown 10%
 * above what the checkout currently charges for that market. The US price is
 * never touched.
 *
 * When the checkout store itself already adds this markup (Shopify Markets
 * price adjustment), the measured checkout rate sits well above the plain
 * exchange rate; in that case the measured price is shown as-is so the markup
 * is never applied twice and page and checkout match again.
 */
export const INTERNATIONAL_MARKUP = 0.10;
/** @deprecated kept for older imports — same value as INTERNATIONAL_MARKUP. */
export const NON_USD_MARKUP = INTERNATIONAL_MARKUP;
/** Checkout/FX ratio above which the checkout is considered to already include the markup. */
const MARKUP_ALREADY_CHARGED_RATIO = 1 + INTERNATIONAL_MARKUP * 0.6;

// Plain exchange rates (never overwritten by checkout measurements), used only
// to detect whether the checkout already charges the markup.
const fxReference: Partial<Record<CurrencyCode, number>> = Object.fromEntries(
  Object.values(currencies).map((c) => [c.code, c.rate]),
);

function setFxReference(rates: Partial<Record<CurrencyCode, number>>) {
  for (const code of Object.keys(rates) as CurrencyCode[]) {
    const r = rates[code];
    if (typeof r === 'number' && r > 0 && currencies[code]) fxReference[code] = r;
  }
}

/**
 * Multiplier applied to a converted price. `rate` is the USD → local rate the
 * amount was converted with (measured checkout rate or FX fallback).
 */
export function internationalMarkupFactor(currency: CurrencyCode, rate?: number): number {
  if (currency === 'USD') return 1;
  const fx = fxReference[currency] ?? currencies[currency]?.rate;
  const used = rate ?? currencies[currency]?.rate;
  if (fx && used && used / fx >= MARKUP_ALREADY_CHARGED_RATIO) return 1;
  return 1 + INTERNATIONAL_MARKUP;
}

// ============================================================
// Live FX rates — refreshed once every 24h, cached in localStorage.
// Source: open.er-api.com (free, no API key, USD-based).
// ============================================================

const RATES_CACHE_KEY = 'panthari-fx-rates-v1';
const RATES_TTL_MS = 24 * 60 * 60 * 1000; // 24h

interface RatesCache {
  fetchedAt: number;
  rates: Partial<Record<CurrencyCode, number>>;
  /** Plain exchange rates from the FX feed (no checkout measurements mixed in). */
  fx?: Partial<Record<CurrencyCode, number>>;
}

let liveRates: Partial<Record<CurrencyCode, number>> = {};
let fetchPromise: Promise<void> | null = null;

function loadCache(): RatesCache | null {
  try {
    const raw = localStorage.getItem(RATES_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RatesCache;
  } catch { return null; }
}

function saveCache(cache: RatesCache) {
  try { localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(cache)); } catch {}
}

// Currencies whose rate was measured on the real Shopify checkout. These are
// the source of truth: no generic FX feed may overwrite them, otherwise the
// page price would drift away from the checkout total.
const pinnedByCheckout = new Set<CurrencyCode>();

/** Pins a currency to the rate the Shopify checkout actually charges. */
export function setCheckoutRate(code: CurrencyCode, rate: number) {
  if (!currencies[code] || !(rate > 0)) return;
  pinnedByCheckout.add(code);
  if (currencies[code].rate !== rate) {
    currencies[code].rate = rate;
    notifyRatesChanged();
  }
}

function applyRates(rates: Partial<Record<CurrencyCode, number>>) {
  liveRates = rates;
  let changed = false;
  for (const code of Object.keys(rates) as CurrencyCode[]) {
    const r = rates[code];
    if (pinnedByCheckout.has(code)) continue;
    if (typeof r === 'number' && r > 0 && currencies[code] && currencies[code].rate !== r) {
      currencies[code].rate = r;
      changed = true;
    }
  }
  if (changed) notifyRatesChanged();
}

// Lazy dynamic import to avoid a circular dep with localeStore (which imports
// this module). Bumps `ratesVersion` so components re-render with new prices.
function notifyRatesChanged() {
  import('@/stores/localeStore').then((m) => {
    try { m.useLocaleStore.getState().bumpRatesVersion(); } catch {}
  }).catch(() => {});
}


async function fetchLiveRates(): Promise<void> {
  try {
    const res = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.result !== 'success' || !data?.rates) return;
    const wanted = Object.keys(currencies) as CurrencyCode[];
    const rates: Partial<Record<CurrencyCode, number>> = {};
    for (const code of wanted) {
      const r = data.rates[code];
      if (typeof r === 'number' && r > 0) rates[code] = r;
    }
    setFxReference(rates);
    applyRates(rates);
    saveCache({ fetchedAt: Date.now(), rates, fx: rates });
  } catch {
    // Silent fail — fallback rates remain in effect.
  }
}

/**
 * Overrides the buyer's currency rate with Shopify's actual presentment rate
 * for their country, so the site price matches the Shopify checkout exactly.
 */
async function fetchShopifyRateForCountry(country: string): Promise<void> {
  try {
    const { fetchShopifyUsdRate } = await import('./shopify');
    const res = await fetchShopifyUsdRate(country);
    if (!res) return;
    const code = res.currency as CurrencyCode;
    if (!currencies[code]) return;
    // A rate measured on the real checkout always wins.
    if (pinnedByCheckout.has(code)) return;
    const changed = currencies[code].rate !== res.rate;
    currencies[code].rate = res.rate;
    liveRates[code] = res.rate;
    const cached = loadCache();
    const merged = { ...(cached?.rates ?? {}), [code]: res.rate };
    saveCache({ fetchedAt: cached?.fetchedAt ?? Date.now(), rates: merged, fx: cached?.fx });
    if (changed) notifyRatesChanged();
  } catch {
    // silent fail — open.er-api rate remains in effect
  }
}

/**
 * Ensures FX rates are loaded. Uses cached rates if <24h old, otherwise fetches.
 * Safe to call many times; deduped. Pass the buyer's country to also pull the
 * exact Shopify presentment rate for that market.
 */
export function ensureLiveRates(country?: string): Promise<void> {
  // Rates measured on the real checkout (source of truth).
  import('./checkoutRates').then((m) => m.loadCheckoutRates()).catch(() => {});

  // Hydrate synchronously from cache first so first paint uses fresh-ish rates.
  const cached = loadCache();
  if (cached?.fx) setFxReference(cached.fx);
  if (cached?.rates) applyRates(cached.rates);

  // Older caches have no plain FX snapshot: refetch so the markup check is reliable.
  const fresh = cached?.fx && Date.now() - cached.fetchedAt < RATES_TTL_MS;
  if (fresh) {
    // Still refresh the buyer's Shopify rate in background so it tracks presentment.
    if (country) fetchShopifyRateForCountry(country);
    return Promise.resolve();
  }

  if (!fetchPromise) {
    fetchPromise = fetchLiveRates()
      .then(() => (country ? fetchShopifyRateForCountry(country) : undefined))
      .finally(() => { fetchPromise = null; });
  }
  return fetchPromise;
}


// Kick off on module load in the browser (non-blocking).
if (typeof window !== 'undefined') {
  ensureLiveRates();
}

// ============================================================

/**
 * Converts a USD amount using Shopify's real checkout market rate whenever it
 * is known (so the site price is identical to the checkout total), and falls
 * back to the live FX rate otherwise.
 */
export function convertPrice(amountUsd: number, currency: CurrencyCode): number {
  // `currencies` is updated with Shopify's live presentment rate by
  // ensureLiveRates(); until it arrives, use the current FX fallback.
  const rate = currencies[currency].rate;
  return amountUsd * rate * internationalMarkupFactor(currency, rate);
}

/** Applies the international markup to an amount already in the local currency. */
export function applyInternationalMarkup(localAmount: number, currency: CurrencyCode, usdAmount?: number): number {
  const rate = usdAmount && usdAmount > 0 ? localAmount / usdAmount : undefined;
  return localAmount * internationalMarkupFactor(currency, rate);
}

export function formatPrice(
  amountUsd: number | string,
  currency: CurrencyCode,
  opts?: { alreadyConverted?: boolean },
): string {
  const num = typeof amountUsd === 'string' ? parseFloat(amountUsd) : amountUsd;
  const info = currencies[currency];
  const converted = opts?.alreadyConverted ? num : convertPrice(num, currency);
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
}


