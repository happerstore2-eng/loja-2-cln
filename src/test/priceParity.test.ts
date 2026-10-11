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
  { key: 'chanel-25-mini', usd: 459 },
  { key: 'lv-neverfull-gm', usd: 330 },
  { key: 'lv-neverfull-mm', usd: 400 },
  { key: 'lv-boulogne', usd: 310 },
  { key: 'coach-tabby-20', usd: 300 },
];

/** What the Shopify checkout should charge (rounded to currency decimals). */
function expectedCheckoutAmount(usd: number, country: string): { currency: string; amount: number } {
  const m = SHOPIFY_MARKETS[country];
  const raw = usd * m.rate;
  // JPY has 0 decimals on Shopify.
  const decimals = m.currency === 'JPY' ? 0 : 2;
  return { currency: m.currency, amount: parseFloat(raw.toFixed(decimals)) };
}

describe('price parity: site display === Shopify checkout', () => {
  beforeEach(async () => {
    // Reset FX cache and module state between tests.
    for (const k of Object.keys(memoryStore)) delete memoryStore[k];
    vi.resetModules();
    mockFetchShopifyUsdRate.mockReset();
  });

  for (const country of Object.keys(SHOPIFY_MARKETS)) {
    const market = SHOPIFY_MARKETS[country];

    it(`matches Shopify checkout for ${country} (${market.currency})`, async () => {
      mockFetchShopifyUsdRate.mockResolvedValue({
        rate: market.rate,
        currency: market.currency,
      });

      const { ensureLiveRates, convertPrice, currencies } = await import('@/lib/currency');
      await ensureLiveRates(country);

      // Every catalog product's site-displayed price must equal Shopify checkout.
      for (const product of CATALOG_USD) {
        const expected = expectedCheckoutAmount(product.usd, country);
        const currencyCode = market.currency as keyof typeof currencies;
        const displayed = convertPrice(product.usd, currencyCode);
        const displayedRounded = parseFloat(
          displayed.toFixed(currencies[currencyCode].decimals),
        );

        expect(displayedRounded).toBeCloseTo(expected.amount, 2);
      }


      expect(mockFetchShopifyUsdRate).toHaveBeenCalledWith(country);
    });
  }

  it('has NO markup applied on top of the Shopify rate', async () => {
    // Regression: the old code multiplied non-USD by 1.10. If that ever
    // returns, checkout will diverge from the site again.
    mockFetchShopifyUsdRate.mockResolvedValue({ rate: 0.7459, currency: 'GBP' });
    const { ensureLiveRates, convertPrice } = await import('@/lib/currency');
    await ensureLiveRates('GB');

    // 249 USD * 0.7459 = 185.73 GBP — anything ~204 means the 10% markup is back.
    const displayed = convertPrice(249, 'GBP');
    expect(displayed).toBeGreaterThan(185);
    expect(displayed).toBeLessThan(187);
  });

  it('falls back to open.er-api rate when Shopify API is unavailable', async () => {
    // Shopify returns null (e.g. PAYMENT_REQUIRED) — site must still render
    // a reasonable price using the fallback rate.
    mockFetchShopifyUsdRate.mockResolvedValue(null);
    const { ensureLiveRates, convertPrice, currencies } = await import('@/lib/currency');
    await ensureLiveRates('GB');

    const displayed = convertPrice(249, 'GBP');
    // Should be USD * fallback GBP rate (0.79), no markup, no crash.
    const expected = 249 * currencies.GBP.rate;
    expect(displayed).toBeCloseTo(expected, 2);
  });
});
