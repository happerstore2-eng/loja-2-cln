import { useLocaleStore } from '@/stores/localeStore';
import type { CurrencyCode } from '@/lib/currency';

/**
 * Returns the buyer's currency AND re-renders the caller whenever live FX
 * rates change (e.g. Shopify presentment rate lands async). Use this in any
 * component that renders a formatted price via `formatPrice`/`convertPrice`.
 */
export function useLiveCurrency(): CurrencyCode {
  const currency = useLocaleStore((s) => s.currency);
  // Subscribing to ratesVersion forces a re-render on rate updates even though
  // the currency string itself didn't change.
  useLocaleStore((s) => s.ratesVersion);
  return currency;
}
