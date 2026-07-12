export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'BRL' | 'CAD' | 'AUD' | 'JPY' | 'KRW' | 'CHF' | 'SEK' | 'NOK' | 'DKK' | 'PLN' | 'CZK' | 'MXN' | 'SGD' | 'HKD' | 'NZD' | 'ILS' | 'AED' | 'MYR';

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
};

// Markup applied on top of FX conversion for non-USD currencies
export const NON_USD_MARKUP = 0.10;

// ============================================================
// Live FX rates — refreshed once every 24h, cached in localStorage.
// Source: open.er-api.com (free, no API key, USD-based).
// ============================================================

const RATES_CACHE_KEY = 'panthari-fx-rates-v1';
const RATES_TTL_MS = 24 * 60 * 60 * 1000; // 24h

interface RatesCache {
  fetchedAt: number;
  rates: Partial<Record<CurrencyCode, number>>;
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

function applyRates(rates: Partial<Record<CurrencyCode, number>>) {
  liveRates = rates;
  for (const code of Object.keys(rates) as CurrencyCode[]) {
    const r = rates[code];
    if (typeof r === 'number' && r > 0 && currencies[code]) {
      currencies[code].rate = r;
    }
  }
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
    applyRates(rates);
    saveCache({ fetchedAt: Date.now(), rates });
  } catch {
    // Silent fail — fallback rates remain in effect.
  }
}

/**
 * Overrides the EUR rate with the exact USD→EUR conversion Shopify uses for
 * presentment prices, so our on-site EUR display matches the Shopify checkout.
 * Falls back silently to the open.er-api rate on failure.
 */
async function fetchShopifyEurRate(): Promise<void> {
  try {
    const { fetchShopifyUsdToEurRate } = await import('./shopify');
    const rate = await fetchShopifyUsdToEurRate();
    if (typeof rate === 'number' && rate > 0) {
      currencies.EUR.rate = rate;
      liveRates.EUR = rate;
      // Persist alongside the FX cache so subsequent loads use it too.
      const cached = loadCache();
      const merged = { ...(cached?.rates ?? {}), EUR: rate };
      saveCache({ fetchedAt: cached?.fetchedAt ?? Date.now(), rates: merged });
    }
  } catch {
    // Silent fail — the open.er-api rate remains in effect.
  }
}

/**
 * Ensures FX rates are loaded. Uses cached rates if <24h old, otherwise fetches.
 * Safe to call many times; deduped.
 */
export function ensureLiveRates(): Promise<void> {
  // Hydrate synchronously from cache first so first paint uses fresh-ish rates.
  const cached = loadCache();
  if (cached?.rates) applyRates(cached.rates);

  const fresh = cached && Date.now() - cached.fetchedAt < RATES_TTL_MS;
  if (fresh) {
    // Still refresh EUR from Shopify in background so it tracks presentment.
    fetchShopifyEurRate();
    return Promise.resolve();
  }

  if (!fetchPromise) {
    fetchPromise = fetchLiveRates()
      .then(() => fetchShopifyEurRate())
      .finally(() => { fetchPromise = null; });
  }
  return fetchPromise;
}

// Kick off on module load in the browser (non-blocking).
if (typeof window !== 'undefined') {
  ensureLiveRates();
}

// ============================================================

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
