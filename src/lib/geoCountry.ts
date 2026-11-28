/** Cookie set by the Vercel proxy from `x-vercel-ip-country` or `?country=`. */
export const GEO_COUNTRY_COOKIE = 'panthari_geo';

/** Preview override. `?country=AU` wins over the Vercel header and the cookie. */
export const GEO_COUNTRY_QUERY = 'country';

const KNOWN = new Set(['US', 'AU', 'GB', 'CA']);

/** ISO country, with UK normalized to GB. Returns null when the value is not a country code. */
export function normalizeCountryCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  const normalized = code === 'UK' ? 'GB' : code;
  return /^[A-Z]{2}$/.test(normalized) ? normalized : null;
}

export function cookieCountry(cookie: string): string | null {
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${GEO_COUNTRY_COOKIE}=([^;]+)`));
  return normalizeCountryCode(match?.[1] ? decodeURIComponent(match[1]) : null);
}

/**
 * Visitor country for tier pricing and shipping labels.
 * Order: `?country=` override, then the Vercel geo cookie, then US.
 */
export function readGeoCountry(search = '', cookie = ''): string {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return normalizeCountryCode(params.get(GEO_COUNTRY_QUERY)) ?? cookieCountry(cookie) ?? 'US';
}

/** Shipping badge country. Unknown countries fall back to US. GB is shown as UK. */
export function shippingCountryName(country: string | null | undefined): 'US' | 'UK' | 'AU' | 'CA' {
  const code = normalizeCountryCode(country);
  if (code === 'GB') return 'UK';
  if (code === 'AU' || code === 'CA' || code === 'US') return code;
  return 'US';
}

export function isPricedMarket(country: string | null | undefined): boolean {
  const code = normalizeCountryCode(country);
  return code != null && KNOWN.has(code);
}
