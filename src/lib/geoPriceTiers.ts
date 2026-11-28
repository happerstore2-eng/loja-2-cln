import { normalizeCountryCode } from './geoCountry';

export type GeoMarket = 'US' | 'AU' | 'GB' | 'CA';

export type GeoTierPrice = {
  country: GeoMarket;
  currency: 'USD' | 'AUD' | 'GBP' | 'CAD';
  amount: number;
  symbol: string;
};

/**
 * Fixed local prices keyed by the USD base price.
 * Each base is its own tier, so a new price does not change an existing one.
 * Pages whose price is not listed here stay on their existing pricing.
 */
export const GEO_PRICE_TIERS: Record<number, Record<GeoMarket, GeoTierPrice>> = {
  59: {
    US: { country: 'US', currency: 'USD', amount: 59, symbol: '$' },
    AU: { country: 'AU', currency: 'AUD', amount: 91, symbol: '$' },
    GB: { country: 'GB', currency: 'GBP', amount: 46, symbol: '£' },
    CA: { country: 'CA', currency: 'CAD', amount: 86, symbol: '$' },
  },
  129: {
    US: { country: 'US', currency: 'USD', amount: 129, symbol: '$' },
    AU: { country: 'AU', currency: 'AUD', amount: 197, symbol: '$' },
    GB: { country: 'GB', currency: 'GBP', amount: 100, symbol: '£' },
    CA: { country: 'CA', currency: 'CAD', amount: 187, symbol: '$' },
  },
};

export function geoMarketForCountry(country: string | null | undefined): GeoMarket {
  const code = normalizeCountryCode(country);
  if (code === 'AU' || code === 'GB' || code === 'CA') return code;
  return 'US';
}

export function tierBaseForAmount(usd: number): number | null {
  const match = Object.keys(GEO_PRICE_TIERS)
    .map(Number)
    .find((base) => Math.abs(base - usd) < 0.001);
  return match ?? null;
}

export function tierQuote(baseUsd: number, country: string | null | undefined): GeoTierPrice | null {
  const tier = GEO_PRICE_TIERS[baseUsd];
  if (!tier) return null;
  return tier[geoMarketForCountry(country)];
}

/** Half-up to cents. Compare-at prices scale by the local price divided by the USD base. */
export function roundTierMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function tierAmount(usdAmount: number, country: string | null | undefined, baseUsd = usdAmount): number | null {
  const base = tierBaseForAmount(baseUsd);
  if (base == null) return null;
  const quote = tierQuote(base, country);
  if (!quote) return null;
  if (Math.abs(usdAmount - base) < 0.001) return quote.amount;
  return roundTierMoney(usdAmount * (quote.amount / base));
}

export function formatTierMoney(amount: number, symbol: string, decimals: 0 | 2 = 2): string {
  if (decimals === 0 && Number.isInteger(amount)) return `${symbol}${amount}`;
  return `${symbol}${amount.toFixed(2)}`;
}

/**
 * Localized label for a USD amount. Returns null when that base price has no tier,
 * so callers keep their existing price formatting.
 */
export function formatTierDisplay(
  usdAmount: number,
  country: string | null | undefined,
  baseUsd = usdAmount,
  decimals: 0 | 2 = 0,
): string | null {
  const base = tierBaseForAmount(baseUsd);
  if (base == null) return null;
  const quote = tierQuote(base, country);
  const amount = tierAmount(usdAmount, country, base);
  if (!quote || amount == null) return null;
  return formatTierMoney(amount, quote.symbol, decimals);
}

/**
 * Writes currency and country onto a Shopify checkout URL without turning the
 * bare `checkout` flag into `checkout=`, which Shopify rejects.
 */
export function withCheckoutLocale(url: string, country: string, currency: string): string {
  const hashAt = url.indexOf('#');
  const hash = hashAt >= 0 ? url.slice(hashAt) : '';
  const withoutHash = hashAt >= 0 ? url.slice(0, hashAt) : url;
  const queryAt = withoutHash.indexOf('?');
  const path = queryAt >= 0 ? withoutHash.slice(0, queryAt) : withoutHash;
  const raw = queryAt >= 0 ? withoutHash.slice(queryAt + 1) : '';
  const parts = raw.split('&').filter((part) => part.length > 0);
  const set = (key: string, value: string) => {
    const encoded = encodeURIComponent(key);
    const next = `${encoded}=${encodeURIComponent(value)}`;
    const index = parts.findIndex((part) => {
      const current = part.split('=')[0];
      return current === encoded || current === key;
    });
    if (index >= 0) parts[index] = next;
    else parts.push(next);
  };
  set('currency', currency);
  set('country', country);
  set('checkout[shipping_address][country_code]', country);
  const query = parts.join('&');
  return `${path}${query ? `?${query}` : ''}${hash}`;
}
