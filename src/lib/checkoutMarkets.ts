/**
 * Real Shopify checkout markets for the active checkout store.
 *
 * The Storefront API of the stores currently returns HTTP 402 (plan/billing),
 * so the presentment rate can't be pulled live. Instead, these rates were
 * measured directly against the live checkout (cart permalink with
 * ?country=XX) so that the site price matches exactly what the buyer is
 * charged.
 *
 * Countries NOT listed here fall back to the market Shopify itself falls back
 * to: EUR for most of the world, USD for the countries listed in USD_MARKETS.
 *
 * To re-measure: open
 *   https://<checkout-domain>/cart/<variantId>:1?country=XX
 * and divide the total by the USD price.
 */
import type { CurrencyCode } from './currency';
import { measuredCurrencyForCountry } from './checkoutRates';

/**
 * Master switch: set to true ONLY when the active Shopify checkout store has
 * international Markets enabled (Shopify admin → Settings → Markets, with the
 * local currency active for each country).
 *
 * While false, the checkout charges the shop currency (USD) for every country,
 * so the site must also display USD — otherwise the buyer sees £/kr/€ on the
 * page and USD at checkout.
 */
export const CHECKOUT_MARKETS_ENABLED = true;

/** USD → local rate used by Shopify at checkout (measured on a $249 product). */
export const CHECKOUT_MARKET_RATES: Partial<Record<CurrencyCode, number>> = {
  USD: 1,
  GBP: 185 / 249,
  EUR: 219.95 / 249,
  CHF: 207 / 249,
  SEK: 421 / 249,
  NOK: 2_825 / 249,
  DKK: 1641 / 249,
  CAD: 353 / 249,
  AUD: 359 / 249,
  NZD: 432 / 249,
  PLN: 946 / 249,
  CZK: 5317 / 249,
  HUF: 79800 / 249,
  RON: 1150 / 249,
};

/**
 * Shopify price rounding per market ("nearest" step + ending).
 * EUR markets end in .95, everything else rounds to the whole unit.
 */
const ROUNDING: Partial<Record<CurrencyCode, 'whole' | 'ends95'>> = {
  EUR: 'ends95',
};

/** Countries that check out in their own currency (Shopify market exists). */
export const COUNTRY_CHECKOUT_CURRENCY: Record<string, CurrencyCode> = {
  US: 'USD',
  GB: 'GBP',
  CH: 'CHF', LI: 'CHF',
  SE: 'SEK',
  NO: 'NOK',
  DK: 'DKK',
  PL: 'PLN',
  CZ: 'CZK',
  HU: 'HUF',
  RO: 'RON',
  CA: 'CAD',
  AU: 'AUD',
  NZ: 'NZD',
  // Eurozone
  DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', PT: 'EUR', NL: 'EUR', BE: 'EUR',
  AT: 'EUR', FI: 'EUR', IE: 'EUR', GR: 'EUR', LU: 'EUR', SK: 'EUR', SI: 'EUR',
  EE: 'EUR', LV: 'EUR', LT: 'EUR', CY: 'EUR', MT: 'EUR', HR: 'EUR', BG: 'EUR',
  AD: 'EUR', MC: 'EUR', SM: 'EUR', VA: 'EUR',
};

/** Countries where Shopify falls back to the shop currency (USD) at checkout. */
export const USD_FALLBACK_COUNTRIES = new Set(['US', 'BR']);

/**
 * Currency the buyer will actually be charged in at checkout.
 * Anything without a local Shopify market resolves to USD or EUR — exactly
 * what the checkout does — so the displayed price is never a lie.
 */
export function checkoutCurrencyForCountry(country?: string | null): CurrencyCode {
  // Store has no international Markets yet: everyone is charged in USD.
  if (!CHECKOUT_MARKETS_ENABLED) return 'USD';
  if (!country) return 'USD';
  const c = country.toUpperCase();
  // What the live checkout actually charged when we last measured it.
  const measured = measuredCurrencyForCountry(c);
  if (measured) return measured;
  if (COUNTRY_CHECKOUT_CURRENCY[c]) return COUNTRY_CHECKOUT_CURRENCY[c];
  if (USD_FALLBACK_COUNTRIES.has(c)) return 'USD';
  return 'EUR';
}

/** True when we know Shopify's exact checkout rate for this currency. */
export function hasCheckoutRate(currency: CurrencyCode): boolean {
  return typeof CHECKOUT_MARKET_RATES[currency] === 'number';
}

/** Applies Shopify's market rounding rules to a converted amount. */
export function roundToMarket(amount: number, currency: CurrencyCode): number {
  if (currency === 'USD') return amount;
  if (ROUNDING[currency] === 'ends95') {
    return Math.max(0.95, Math.round(amount) - 0.05);
  }
  return Math.round(amount);
}
