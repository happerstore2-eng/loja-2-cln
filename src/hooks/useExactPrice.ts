import { useEffect, useState } from 'react';
import { useLocaleStore } from '@/stores/localeStore';
import { formatPrice } from '@/lib/currency';
import {
  checkoutPriceForKey,
  loadCheckoutPrices,
  subscribeCheckoutPrices,
} from '@/lib/checkoutPrices';

/**
 * Price to display for a product.
 *
 * Prefers the exact amount the Shopify checkout charges in the buyer's country
 * (measured on the live store), falling back to the converted USD price while
 * that measurement is not available yet.
 */
export function useExactPrice(productKey: string | null | undefined, usdPrice: number) {
  const currency = useLocaleStore((s) => s.currency);
  const country = useLocaleStore((s) => s.country);
  const ratesVersion = useLocaleStore((s) => s.ratesVersion);
  const [, force] = useState(0);

  useEffect(() => {
    loadCheckoutPrices(country);
    return subscribeCheckoutPrices(() => force((n) => n + 1));
  }, [country]);

  const exact = productKey ? checkoutPriceForKey(productKey) : null;
  if (exact && exact.currency === currency) {
    return formatPrice(exact.amount, currency as never, { alreadyConverted: true });
  }
  void ratesVersion;
  return formatPrice(usdPrice, currency as never);
}
