import { useEffect } from "react";
import { useLocaleStore, currencyCountry } from "@/stores/localeStore";

// Country code -> short label shown after "Local Shipping ·"
const countryNames: Record<string, string> = {
  US: "US", CA: "CA", GB: "UK", AU: "AU", NZ: "NZ",
  DE: "DE", FR: "FR", IT: "IT", ES: "ES", PT: "PT", NL: "NL", BE: "BE",
  IE: "IE", AT: "AT", CH: "CH", SE: "SE", NO: "NO", DK: "DK", FI: "FI",
  PL: "PL", CZ: "CZ", JP: "JP", KR: "KR", SG: "SG", HK: "HK", TW: "TW",
  BR: "BR", MX: "MX", AR: "AR", CL: "CL", CO: "CO",
  AE: "UAE", SA: "SA", IL: "IL", ZA: "ZA", IN: "IN", MY: "MY",
};

// Translated "Local Shipping" prefix per language.
const shippingWord: Record<string, string> = {
  en: "Local Shipping",
  pt: "Frete Local",
  es: "Envío Local",
  fr: "Livraison Locale",
  de: "Lokaler Versand",
  it: "Spedizione Locale",
  nl: "Lokale Verzending",
  ja: "国内配送",
  ko: "국내 배송",
};

// Country code shown after the prefix. Strictly geolocation-driven: null
// while detection is running or when no real country was resolved, so the
// label never shows a guessed "US" for a buyer we haven't located.
export const useShippingCountryCode = (): string | null => {
  const country = useLocaleStore((s) => s.country);
  const currency = useLocaleStore((s) => s.currency);
  const detected = useLocaleStore((s) => s.detected);
  const detectLocale = useLocaleStore((s) => s.detectLocale);

  // Kick off detection if for some reason it hasn't run yet on this page.
  useEffect(() => {
    if (!detected || !country) detectLocale();
  }, [detected, country, detectLocale]);

  if (!detected) return null;
  // Real IP country first; fall back to the country tied to the active
  // currency (e.g. BRL -> BR) so the label always tracks the buyer.
  const resolved = country || currencyCountry[currency] || null;
  return resolved ? countryNames[resolved] || resolved : null;
};

export const useLocalShippingLabel = () => {
  const language = useLocaleStore((s) => s.language);
  const code = useShippingCountryCode();
  const prefix = shippingWord[language] || shippingWord.en;
  return code ? `${prefix} · ${code}` : prefix;
};

export const LocalShippingLabel = () => {
  const label = useLocalShippingLabel();
  return <>{label}</>;
};

// "Free Local Shipping · XX": geolocation-driven free-shipping claim used
// instead of any "worldwide" wording across landing pages and footers.
export const useFreeShippingLabel = () => {
  const language = useLocaleStore((s) => s.language);
  const code = useShippingCountryCode();
  const prefix = shippingWord[language] || shippingWord.en;
  const label = code ? `${prefix} · ${code}` : prefix;
  return language === "en" || !shippingWord[language] ? `Free ${label}` : label;
};

export const FreeLocalShipping = () => {
  const label = useFreeShippingLabel();
  return <>{label}</>;
};
