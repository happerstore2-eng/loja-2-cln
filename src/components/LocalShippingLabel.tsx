import { useGeoCountry } from '@/hooks/useGeoCountry';
import { shippingCountryName } from '@/lib/geoCountry';

/** Owner copy. Unknown countries use the US label. */
export function localShippingLabel(country: string | null | undefined): string {
  return `Local Shipping ${shippingCountryName(country)}`;
}

export function freeLocalShippingLabel(country: string | null | undefined): string {
  return `Free ${localShippingLabel(country)}`;
}

/** US, UK, AU, or CA. Falls back to US before geo resolves and for every other country. */
export const useShippingCountryCode = (): string => shippingCountryName(useGeoCountry());

export const useLocalShippingLabel = () => localShippingLabel(useGeoCountry());

export const LocalShippingLabel = () => {
  const label = useLocalShippingLabel();
  return <>{label}</>;
};

export const useFreeShippingLabel = () => freeLocalShippingLabel(useGeoCountry());

export const FreeLocalShipping = () => {
  const label = useFreeShippingLabel();
  return <>{label}</>;
};
