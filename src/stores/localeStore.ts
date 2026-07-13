import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { type LangCode, languages } from '@/lib/i18n';
import { type CurrencyCode, ensureLiveRates } from '@/lib/currency';

// Country -> currency mapping
const countryCurrency: Record<string, CurrencyCode> = {
  US: 'USD', BR: 'BRL', GB: 'GBP', DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR',
  PT: 'EUR', NL: 'EUR', BE: 'EUR', AT: 'EUR', FI: 'EUR', IE: 'EUR',
  CA: 'CAD', AU: 'AUD', NZ: 'NZD', JP: 'JPY', KR: 'KRW', CH: 'CHF',
  SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', MX: 'MXN',
  SG: 'SGD', HK: 'HKD', IL: 'ILS', AE: 'AED', MY: 'MYR',
};

// Currency -> representative country used to fetch the Shopify presentment
// rate when the buyer manually switches currency (e.g. picks JPY from the
// selector while browsing from Germany).
export const currencyCountry: Record<CurrencyCode, string> = {
  USD: 'US', EUR: 'DE', GBP: 'GB', BRL: 'BR', CAD: 'CA', AUD: 'AU',
  JPY: 'JP', KRW: 'KR', CHF: 'CH', SEK: 'SE', NOK: 'NO', DKK: 'DK',
  PLN: 'PL', CZK: 'CZ', MXN: 'MX', SGD: 'SG', HKD: 'HK', NZD: 'NZ',
  ILS: 'IL', AED: 'AE', MYR: 'MY',
};

// Country -> default language when the browser doesn't already carry a
// supported non-English language. Multilingual countries fall back to their
// most spoken supported language (e.g. Switzerland -> German).
const countryLanguage: Record<string, LangCode> = {
  US: 'en', GB: 'en', IE: 'en', CA: 'en', AU: 'en', NZ: 'en',
  BR: 'pt', PT: 'pt',
  ES: 'es', MX: 'es',
  FR: 'fr', BE: 'fr',
  DE: 'de', AT: 'de', CH: 'de', // Switzerland: German is the largest of DE/FR/IT
  IT: 'it',
  NL: 'nl',
  JP: 'ja',
  KR: 'ko',
};

// Browser language -> LangCode
function detectLanguage(): LangCode {
  const browserLang = navigator.language?.split('-')[0]?.toLowerCase() || 'en';
  const supported = languages.map(l => l.code);
  return (supported.includes(browserLang as LangCode) ? browserLang : 'en') as LangCode;
}

// Language -> default currency
const langCurrencyFallback: Partial<Record<LangCode, CurrencyCode>> = {
  pt: 'BRL', es: 'EUR', fr: 'EUR', de: 'EUR', it: 'EUR', nl: 'EUR', ja: 'JPY', ko: 'KRW',
};

interface LocaleStore {
  language: LangCode;
  currency: CurrencyCode;
  country: string | null;
  detected: boolean;
  /** Bumped whenever FX rates (esp. the Shopify presentment rate) update, so
   *  price-displaying components re-render even when currency itself didn't change. */
  ratesVersion: number;
  setLanguage: (lang: LangCode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  bumpRatesVersion: () => void;
  detectLocale: () => Promise<void>;
}

export const useLocaleStore = create<LocaleStore>()(
  persist(
    (set, get) => ({
      language: 'en',
      currency: 'USD',
      country: null,
      detected: false,
      ratesVersion: 0,

      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => {
        set({ currency });
        // Pull the Shopify presentment rate for whichever currency the buyer
        // just picked, so manual overrides also match checkout exactly.
        const country = currencyCountry[currency];
        if (country) ensureLiveRates(country);
      },
      bumpRatesVersion: () => set((s) => ({ ratesVersion: s.ratesVersion + 1 })),


      detectLocale: async () => {
        const state = get();

        // Always try to (re)fetch the Shopify presentment rate for the known
        // country on every load — otherwise stale/persisted state keeps prices
        // pinned to USD or to an old rate.
        if (state.detected && state.country) {
          ensureLiveRates(state.country);
          return;
        }

        // Detect language from browser (preferred when it's already non-English).
        let lang = detectLanguage();

        // Try to detect country via free IP API
        let currency: CurrencyCode = langCurrencyFallback[lang] || 'USD';
        let country: string | null = null;

        try {
          const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(3000) });
          if (res.ok) {
            const data = await res.json();
            country = data.country_code || null;
            if (country && countryCurrency[country]) {
              currency = countryCurrency[country];
            }
          }
        } catch {
          // Fallback to language-based detection
        }

        // If the browser is in English but the buyer is in a non-English country,
        // switch to that country's default language (e.g. CH -> de, JP -> ja, BR -> pt).
        if (lang === 'en' && country && countryLanguage[country]) {
          lang = countryLanguage[country];
        }

        set({ language: lang, currency, country, detected: true });


        // Pull Shopify's presentment rate for this country so site prices match checkout.
        if (country) ensureLiveRates(country);
      },

    }),
    {
      name: 'panthari-locale',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted: any, version) => {
        // Bump: previous versions could persist `detected: true` with a wrong
        // currency (e.g. USD in Brazil) and never re-run detection. Force a
        // fresh detection for anyone coming from v<2.
        if (version < 2 && persisted) {
          return { ...persisted, detected: false, country: null };
        }
        return persisted;
      },
      partialize: (state) => ({
        language: state.language,
        currency: state.currency,
        country: state.country,
        detected: state.detected,
      }),
    }
  )
);

