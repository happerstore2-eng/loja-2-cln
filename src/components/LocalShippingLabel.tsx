import { useLocaleStore } from "@/stores/localeStore";

const countryNames: Record<string, string> = {
  US: "US", CA: "CA", GB: "UK", AU: "AU", NZ: "NZ",
  DE: "DE", FR: "FR", IT: "IT", ES: "ES", PT: "PT", NL: "NL", BE: "BE",
  IE: "IE", AT: "AT", CH: "CH", SE: "SE", NO: "NO", DK: "DK", FI: "FI",
  PL: "PL", CZ: "CZ", JP: "JP", KR: "KR", SG: "SG", HK: "HK", TW: "TW",
  BR: "BR", MX: "MX", AR: "AR", CL: "CL", CO: "CO",
  AE: "UAE", SA: "SA", IL: "IL", ZA: "ZA", IN: "IN",
};

export const useLocalShippingLabel = () => {
  const country = useLocaleStore((s) => s.country);
  const code = country && countryNames[country] ? countryNames[country] : "US";
  return `Local Shipping · ${code}`;
};

export const LocalShippingLabel = () => {
  const label = useLocalShippingLabel();
  return <>{label}</>;
};
