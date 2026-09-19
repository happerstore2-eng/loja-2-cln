/**
 * Exact checkout prices per product and country.
 *
 * `sync-checkout-prices` opens a real cart on the active Shopify store for each
 * registered product in the buyer's country and records the exact amount the
 * checkout charges. The landing page then shows that very number, so page and
 * checkout can never disagree (not even by a rounding cent).
 */
import { supabase } from '@/integrations/supabase/client';
import { getActiveLuxuryConfig, splitVariantIds } from './luxuryCheckout';

type PriceMap = Record<string, { currency: string; amount: number }>;

const CACHE_KEY = 'panthari-checkout-prices-v1';
const TTL_MS = 6 * 60 * 60 * 1000;

let currentCountry: string | null = null;
let prices: PriceMap = {};
const listeners = new Set<() => void>();
const inflight = new Map<string, Promise<void>>();

function notify() {
  listeners.forEach((l) => {
    try { l(); } catch { /* ignore */ }
  });
}

export function subscribeCheckoutPrices(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function readCache(country: string) {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY}:${country}`);
    if (!raw) return null;
    return JSON.parse(raw) as { at: number; prices: PriceMap };
  } catch {
    return null;
  }
}

function writeCache(country: string, value: { at: number; prices: PriceMap }) {
  try {
    localStorage.setItem(`${CACHE_KEY}:${country}`, JSON.stringify(value));
  } catch { /* ignore */ }
}

/** Loads the exact checkout prices for a country (cache first, then refresh). */
export function loadCheckoutPrices(country?: string | null): Promise<void> {
  const cc = (country || 'US').toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc)) return Promise.resolve();

  const cached = readCache(cc);
  if (cached?.prices) {
    currentCountry = cc;
    prices = cached.prices;
    notify();
    if (Date.now() - cached.at < TTL_MS) return Promise.resolve();
  }

  const running = inflight.get(cc);
  if (running) return running;

  const task = (async () => {
    try {
      // Rows already measured server-side are the fastest path.
      const { data } = await supabase
        .from('checkout_prices')
        .select('variant_id, currency, amount')
        .eq('country', cc);

      let map: PriceMap = {};
      for (const r of data ?? []) {
        const amount = typeof r.amount === 'string' ? parseFloat(r.amount) : Number(r.amount);
        if (r.variant_id && r.currency && amount > 0) {
          map[r.variant_id] = { currency: r.currency, amount };
        }
      }

      // Nothing measured for this market yet: ask the measurement function.
      if (!Object.keys(map).length) {
        const { data: res } = await supabase.functions.invoke('sync-checkout-prices', {
          body: { country: cc },
        });
        const currency = res?.currency;
        if (currency && res?.prices) {
          map = Object.fromEntries(
            Object.entries(res.prices as Record<string, number>).map(([id, amount]) => [
              id, { currency, amount: Number(amount) },
            ]),
          );
        }
      }

      if (Object.keys(map).length) {
        currentCountry = cc;
        prices = map;
        writeCache(cc, { at: Date.now(), prices: map });
        notify();
      }
    } catch {
      /* keep converted prices as fallback */
    } finally {
      inflight.delete(cc);
    }
  })();

  inflight.set(cc, task);
  return task;
}

export function checkoutPriceForVariant(variantId?: string | null) {
  if (!variantId) return null;
  return prices[String(variantId)] ?? null;
}

const variantCache = new Map<string, string | null>();

/** Exact checkout price for a product key, when it has already been measured. */
export function checkoutPriceForKey(productKey?: string | null) {
  if (!productKey) return null;
  const variantId = variantCache.get(productKey);
  if (variantId === undefined) {
    variantCache.set(productKey, null);
    getActiveLuxuryConfig()
      .then((cfg) => {
        const ids = splitVariantIds(cfg?.variants?.[productKey]);
        // Sub-variants are the same product: any measured id gives the same price.
        const id = ids.find((v) => checkoutPriceForVariant(v) != null) ?? ids[0] ?? null;
        variantCache.set(productKey, id);
        if (id) notify();
      })
      .catch(() => {});
    return null;
  }
  return checkoutPriceForVariant(variantId);
}

export function checkoutPricesCountry() {
  return currentCountry;
}
