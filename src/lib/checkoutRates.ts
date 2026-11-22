/**
 * Real checkout rates, measured on the live Shopify store.
 *
 * The `sync-checkout-rates` edge function creates a real cart on the active
 * checkout store for each country and records the currency + local/USD ratio
 * the buyer is actually charged. The site reads those rows so the price shown
 * on the landing page is always identical to the checkout total, even when the
 * exchange rate moves.
 */
import { supabase } from '@/integrations/supabase/client';
import { currencies, setCheckoutRate, type CurrencyCode } from './currency';

export type MeasuredRate = { currency: CurrencyCode; rate: number };

const CACHE_KEY = 'panthari-checkout-rates-v2';
const TTL_MS = 6 * 60 * 60 * 1000; // 6h

let measured: Record<string, MeasuredRate> = {};
let inflight: Promise<void> | null = null;

function apply(rows: Record<string, MeasuredRate>) {
  measured = rows;
  for (const { currency, rate } of Object.values(rows)) {
    if (currency && rate > 0) setCheckoutRate(currency, rate);
  }
}

function readCache(): { at: number; rows: Record<string, MeasuredRate> } | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Currency this country is really charged in at checkout (null when unknown). */
export function measuredCurrencyForCountry(country?: string | null): CurrencyCode | null {
  if (!country) return null;
  return measured[country.toUpperCase()]?.currency ?? null;
}

/** USD → local rate the checkout uses for this country (null when unknown). */
export function measuredRateForCountry(country?: string | null): number | null {
  if (!country) return null;
  return measured[country.toUpperCase()]?.rate ?? null;
}

export function hasMeasuredRates(): boolean {
  return Object.keys(measured).length > 0;
}

/** Loads the measured rates (cache first, then refreshes in the background). */
export function loadCheckoutRates(): Promise<void> {
  const cached = typeof window !== 'undefined' ? readCache() : null;
  if (cached?.rows) apply(cached.rows);
  if (cached && Date.now() - cached.at < TTL_MS) return Promise.resolve();
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const { data, error } = await supabase.rpc('get_checkout_rates');
      if (error || !data?.length) return;
      const rows: Record<string, MeasuredRate> = {};
      for (const r of data) {
        const rate = typeof r.rate === 'string' ? parseFloat(r.rate) : Number(r.rate);
        // Skip currencies the site cannot display (the country then uses its fallback).
        if (!r.country || !r.currency || !(rate > 0) || !(r.currency in currencies)) continue;
        rows[r.country.toUpperCase()] = { currency: r.currency as CurrencyCode, rate };
      }
      apply(rows);
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), rows }));
      } catch { /* ignore */ }
    } catch {
      /* keep whatever we already had */
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

if (typeof window !== 'undefined') {
  loadCheckoutRates();
}
