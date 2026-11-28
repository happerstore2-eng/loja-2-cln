import { useGeoCountry } from '@/hooks/useGeoCountry';
import { formatTierDisplay, tierAmount, tierQuote, type GeoTierPrice } from '@/lib/geoPriceTiers';

export function useGeoPrice(baseUsd: number) {
  const country = useGeoCountry();
  const quote = tierQuote(baseUsd, country);
  const resolved: GeoTierPrice = quote ?? { country: 'US', currency: 'USD', amount: baseUsd, symbol: '$' };
  return {
    country: resolved.country,
    currency: resolved.currency,
    symbol: resolved.symbol,
    amount: resolved.amount,
    hasTier: quote != null,
    /** Sale price, or a compare-at amount scaled from this base. Null when this base has no tier. */
    format(usdAmount: number = baseUsd, decimals: 0 | 2 = 2) {
      return formatTierDisplay(usdAmount, country, baseUsd, decimals);
    },
    amountFor(usdAmount: number) {
      return tierAmount(usdAmount, country, baseUsd);
    },
  };
}
