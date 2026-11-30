import { fixedProductMarketPrice, usdMatchesMeasuredBase } from "@/lib/productMarketPrices";
import { useEffect, useState } from 'react';
import { useLocaleStore } from '@/stores/localeStore';
import { applyInternationalMarkup, formatPrice, type CurrencyCode } from '@/lib/currency';
import {
  checkoutPriceForKey,
  loadCheckoutPrices,
  subscribeCheckoutPrices,
} from '@/lib/checkoutPrices';

/**
 * Prices to display for a product.
 *
 * Prefers the exact amount the Shopify checkout charges in the buyer's country
 * (measured on the live store), so page and checkout always show the same
 * number. Falls back to the converted USD price until that measurement exists.
 * The compare-at price is scaled with the very same factor.
 */
export function useExactPrices(
  productKey: string | null | undefined,
  usdPrice: number,
  usdCompare?: number,
) {
  const currency = useLocaleStore((s) => s.currency) as CurrencyCode;
  const country = useLocaleStore((s) => s.country);
  const ratesVersion = useLocaleStore((s) => s.ratesVersion);
  const [, force] = useState(0);

  useEffect(() => {
    loadCheckoutPrices(country);
    return subscribeCheckoutPrices(() => force((n) => n + 1));
  }, [country]);

  void ratesVersion;

  const fixed = fixedProductMarketPrice(productKey, currency, usdPrice);
  if (fixed !== null) {
    return {
      price: formatPrice(fixed, currency, { alreadyConverted: true }),
      compare: usdCompare ? formatPrice(usdCompare, currency) : undefined,
      amount: fixed,
      exact: false as const,
    };
  }

  // An edited admin USD price must not keep the checkout amount measured at the old base.
  const exact = productKey && usdMatchesMeasuredBase(productKey, usdPrice) ? checkoutPriceForKey(productKey) : null;
  if (exact && exact.currency === currency && usdPrice > 0) {
    // International campaign: converted prices show +10% (never in USD).
    const amount = applyInternationalMarkup(exact.amount, currency, usdPrice);
    const factor = amount / usdPrice;
    return {
      price: formatPrice(amount, currency, { alreadyConverted: true }),
      compare: usdCompare
        ? formatPrice(usdCompare * factor, currency, { alreadyConverted: true })
        : undefined,
      amount,
      exact: amount === exact.amount,
    };
  }

  return {
    price: formatPrice(usdPrice, currency),
    compare: usdCompare ? formatPrice(usdCompare, currency) : undefined,
    amount: undefined,
    exact: false as const,
  };
}

/** Single formatted price (see `useExactPrices`). */
export function useExactPrice(productKey: string | null | undefined, usdPrice: number) {
  return useExactPrices(productKey, usdPrice).price;
}
