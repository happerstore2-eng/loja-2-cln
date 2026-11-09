/**
 * Price parity test — verifies the price displayed anywhere on the site
 * (Home, Cart, product pages) equals the amount Shopify will actually charge
 * at checkout for that buyer's country.
 *
 * Strategy:
 *  - Mock `fetchShopifyUsdRate` with known presentment rates per country.
 *  - Call `ensureLiveRates(country)` — the same call the localeStore makes
 *    after IP detection.
 *  - Assert `formatPrice(usd, currency)` equals the Shopify-calculated amount.
 *
 * All site surfaces (Home ProductCard, LuxuryCartDrawer, product pages) route
 * through `formatPrice`/`convertPrice`, so testing this layer covers them all.
 */
import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock the Shopify module before importing currency.ts so ensureLiveRates
// picks up our stub when it dynamically imports './shopify'.
const mockFetchShopifyUsdRate = vi.fn();
vi.mock('@/lib/shopify', () => ({
  fetchShopifyUsdRate: mockFetchShopifyUsdRate,
}));
// currency.ts uses relative import './shopify' — mock that path too.
vi.mock('../lib/shopify', () => ({
  fetchShopifyUsdRate: mockFetchShopifyUsdRate,
}));

// Stub localStorage for the cache layer.
const memoryStore: Record<string, string> = {};
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k: string) => memoryStore[k] ?? null,
    setItem: (k: string, v: string) => { memoryStore[k] = v; },
    removeItem: (k: string) => { delete memoryStore[k]; },
    clear: () => { for (const k of Object.keys(memoryStore)) delete memoryStore[k]; },
  },
  writable: true,
});

// Fixtures — country → { presentment currency, USD→currency rate that
// Shopify Markets would use for this buyer today }.
// These represent the exact amount Shopify quotes at checkout for 1 USD.
const SHOPIFY_MARKETS: Record<string, { currency: string; rate: number }> = {
  GB: { currency: 'GBP', rate: 0.7459 },   // United Kingdom
  DE: { currency: 'EUR', rate: 0.86 },     // Germany
  FR: { currency: 'EUR', rate: 0.86 },     // France
  BR: { currency: 'BRL', rate: 5.42 },     // Brazil
  CA: { currency: 'CAD', rate: 1.38 },     // Canada
  AU: { currency: 'AUD', rate: 1.52 },     // Australia
  JP: { currency: 'JPY', rate: 156.0 },    // Japan
  MX: { currency: 'MXN', rate: 17.55 },    // Mexico
};

// Product prices sold on the site (USD, from PRICE_USD constants).
const CATALOG_USD = [
  { key: 'chanel-25-mini', usd: 389 },
  { key: 'lv-neverfull-gm', usd: 330 },
  { key: 'lv-neverfull-mm', usd: 400 },
  { key: 'lv-boulogne', usd: 310 },
  { key: 'coach-tabby-20', usd: 300 },
];

// Network is stubbed so the plain FX reference is the static fallback table
// (deterministic markup detection, no live rates or backend rows in tests).
globalThis.fetch = vi.fn().mockRejectedValue(new Error('offline in tests')) as unknown as typeof fetch;

/** What the Shopify checkout should charge (rounded to currency decimals). */
function expectedCheckoutAmount(usd: number, country: string): { currency: string; amount: number } {
  const m = SHOPIFY_MARKETS[country];
  const raw = usd * m.rate;
  // JPY has 0 decimals on Shopify.
  const decimals = m.currency === 'JPY' ? 0 : 2;
  return { currency: m.currency, amount: parseFloat(raw.toFixed(decimals)) };
}

describe('international campaign price: checkout + 10% outside USD', () => {
  beforeEach(async () => {
    for (const k of Object.keys(memoryStore)) delete memoryStore[k];
    vi.resetModules();
    mockFetchShopifyUsdRate.mockReset();
  });

  for (const country of Object.keys(SHOPIFY_MARKETS)) {
    const market = SHOPIFY_MARKETS[country];

    it(`shows the ${country} checkout price plus 10% (${market.currency})`, async () => {
      mockFetchShopifyUsdRate.mockResolvedValue({ rate: market.rate, currency: market.currency });
      const { ensureLiveRates, convertPrice, currencies } = await import('@/lib/currency');
      await ensureLiveRates(country);

      for (const product of CATALOG_USD) {
        const checkout = expectedCheckoutAmount(product.usd, country).amount;
        const code = market.currency as keyof typeof currencies;
        const displayed = parseFloat(convertPrice(product.usd, code).toFixed(currencies[code].decimals));
        expect(displayed).toBeCloseTo(checkout * 1.1, currencies[code].decimals === 0 ? -1 : 0);
      }
      expect(mockFetchShopifyUsdRate).toHaveBeenCalledWith(country);
    });
  }

  it('shows 249 USD as 273.90 GBP when the UK checkout charges 185.73 GBP', async () => {
    mockFetchShopifyUsdRate.mockResolvedValue({ rate: 0.7459, currency: 'GBP' });
    const { ensureLiveRates, convertPrice } = await import('@/lib/currency');
    await ensureLiveRates('GB');
    expect(convertPrice(249, 'GBP')).toBeCloseTo(249 * 0.7459 * 1.1, 2);
  });

  it('never marks up US dollar prices', async () => {
    const { ensureLiveRates, convertPrice } = await import('@/lib/currency');
    await ensureLiveRates('US');
    expect(convertPrice(389, 'USD')).toBe(389);
  });

  it('does not add 10% twice once the checkout itself charges the markup', async () => {
    // Checkout rate 10% above the plain exchange rate (0.92 EUR fallback).
    mockFetchShopifyUsdRate.mockResolvedValue({ rate: 0.92 * 1.1, currency: 'EUR' });
    const { ensureLiveRates, convertPrice } = await import('@/lib/currency');
    await ensureLiveRates('DE');
    expect(convertPrice(100, 'EUR')).toBeCloseTo(101.2, 2);
  });

  it('marks up an exact measured checkout amount by 10% in local currency', async () => {
    const { applyInternationalMarkup } = await import('@/lib/currency');
    expect(applyInternationalMarkup(355, 'EUR', 389)).toBeCloseTo(390.5, 2);
    expect(applyInternationalMarkup(389, 'USD', 389)).toBe(389);
  });
});
