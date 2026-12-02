import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { type LangCode, languages } from '@/lib/i18n';
import { type CurrencyCode, ensureLiveRates } from '@/lib/currency';
import { checkoutCurrencyForCountry } from '@/lib/checkoutMarkets';

// Country -> currency mapping
const countryCurrency: Record<string, CurrencyCode> = {
  US: 'USD', BR: 'BRL', GB: 'GBP',
  // Eurozone (EU + micro-states + territories that use EUR)
  DE: 'EUR', FR: 'EUR', IT: 'EUR', ES: 'EUR', PT: 'EUR', NL: 'EUR', BE: 'EUR',
  AT: 'EUR', FI: 'EUR', IE: 'EUR', GR: 'EUR', LU: 'EUR', SK: 'EUR', SI: 'EUR',
  EE: 'EUR', LV: 'EUR', LT: 'EUR', CY: 'EUR', MT: 'EUR', HR: 'EUR',
  AD: 'EUR', MC: 'EUR', SM: 'EUR', VA: 'EUR',
  // Non-euro Europe
  CH: 'CHF', LI: 'CHF',
  SE: 'SEK', NO: 'NOK', DK: 'DKK', IS: 'ISK',
  PL: 'PLN', CZ: 'CZK', HU: 'HUF', RO: 'RON', BG: 'BGN',
  // Americas / APAC / other
  CA: 'CAD', AU: 'AUD', NZ: 'NZD', JP: 'JPY', KR: 'KRW',
  MX: 'MXN', SG: 'SGD', HK: 'HKD', IL: 'ILS', AE: 'AED', MY: 'MYR',
};

// Currency -> representative country used to fetch the Shopify presentment
// rate when the buyer manually switches currency (e.g. picks JPY from the
// selector while browsing from Germany).
export const currencyCountry: Record<CurrencyCode, string> = {
  USD: 'US', EUR: 'DE', GBP: 'GB', BRL: 'BR', CAD: 'CA', AUD: 'AU',
  JPY: 'JP', KRW: 'KR', CHF: 'CH', SEK: 'SE', NOK: 'NO', DKK: 'DK',
  PLN: 'PL', CZK: 'CZ', MXN: 'MX', SGD: 'SG', HKD: 'HK', NZD: 'NZ',
  ILS: 'IL', AED: 'AE', MYR: 'MY',
  HUF: 'HU', RON: 'RO', BGN: 'BG', ISK: 'IS',
};

// Country -> default language. Multilingual countries fall back to their
// most spoken supported language (e.g. Switzerland -> German, Belgium -> French).
const countryLanguage: Record<string, LangCode> = {
  US: 'en', GB: 'en', IE: 'en', CA: 'en', AU: 'en', NZ: 'en', MT: 'en',
  BR: 'pt', PT: 'pt',
  ES: 'es', MX: 'es', AD: 'es',
  FR: 'fr', BE: 'fr', LU: 'fr', MC: 'fr',
  DE: 'de', AT: 'de', CH: 'de', LI: 'de',
  IT: 'it', SM: 'it', VA: 'it',
  NL: 'nl',
  SE: 'sv', DK: 'da', NO: 'nb', FI: 'fi', IS: 'is',
  PL: 'pl', CZ: 'cs', SK: 'sk', HU: 'hu', RO: 'ro',
  BG: 'bg', GR: 'el', CY: 'el',
  HR: 'hr', SI: 'sl', EE: 'et', LV: 'lv', LT: 'lt',
  JP: 'ja', KR: 'ko',
};

// Browser language -> LangCode
function detectLanguage(): LangCode {
  const browserLang = navigator.language?.split('-')[0]?.toLowerCase() || 'en';
  const supported = languages.map(l => l.code);
  return (supported.includes(browserLang as LangCode) ? browserLang : 'en') as LangCode;
}

// Language -> default currency
const langCurrencyFallback: Partial<Record<LangCode, CurrencyCode>> = {
  pt: 'BRL', es: 'EUR', fr: 'EUR', de: 'EUR', it: 'EUR', nl: 'EUR',
  el: 'EUR', ga: 'EUR', mt: 'EUR', et: 'EUR', lv: 'EUR', lt: 'EUR',
  sl: 'EUR', hr: 'EUR', sk: 'EUR', fi: 'EUR',
  sv: 'SEK', da: 'DKK', nb: 'NOK', is: 'ISK',
  pl: 'PLN', cs: 'CZK', hu: 'HUF', ro: 'RON', bg: 'BGN',
  ja: 'JPY', ko: 'KRW',
};

interface LocaleStore {
  language: LangCode;
  currency: CurrencyCode;
  country: string | null;
  detected: boolean;
  /** True once the visitor picks a currency by hand; otherwise it follows their country. */
  currencyManual: boolean;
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
      currency: 'GBP',
      country: 'GB',
      detected: false,
      currencyManual: false,
      ratesVersion: 0,

      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => {
        set({ currency, currencyManual: true });
        // Pull the Shopify presentment rate for whichever currency the buyer
        // just picked, so manual overrides also match checkout exactly.
        const country = currencyCountry[currency];
        if (country) ensureLiveRates(country);
      },
      bumpRatesVersion: () => set((s) => ({ ratesVersion: s.ratesVersion + 1 })),


      detectLocale: async () => {
        // ── Harrods store: always GBP / GB ──
        set({ currency: 'GBP', country: 'GB', detected: true, language: 'en' });
        ensureLiveRates('GB');
        return;

        // eslint-disable-next-line no-unreachable
        const state = get();

        // Always try to (re)fetch the Shopify presentment rate for the known
        // country on every load — otherwise stale/persisted state keeps prices
        // pinned to USD or to an old rate.
        if (state.detected && state.country) {
          ensureLiveRates(state.country);
          // Follow the checkout market automatically (e.g. a country that now
          // checks out in its own currency) unless the visitor chose one by hand.
          if (!state.currencyManual) {
            const country = state.country;
            const sync = () => {
              const next = checkoutCurrencyForCountry(country);
              if (!get().currencyManual && next !== get().currency) set({ currency: next });
            };
            sync();
            import('@/lib/checkoutRates').then((m) => m.loadCheckoutRates()).then(sync).catch(() => {});
          }
          return;
        }

        // Detect language from browser (preferred when it's already non-English).
        let lang = detectLanguage();

        // Try to detect country via free IP API
        let currency: CurrencyCode = langCurrencyFallback[lang] || 'USD';
        let country: string | null = null;

        const detectors = [
          async () => {
            const res = await fetch('https://ipapi.co/json/', { signal: AbortSignal.timeout(2500) });
            if (!res.ok) return null;
            const data = await res.json();
            return typeof data.country_code === 'string' ? data.country_code : null;
          },
          async () => {
            const res = await fetch('https://ipwho.is/', { signal: AbortSignal.timeout(2500) });
            if (!res.ok) return null;
            const data = await res.json();
            return typeof data.country_code === 'string' ? data.country_code : null;
          },
          async () => {
            const res = await fetch('https://api.country.is/', { signal: AbortSignal.timeout(2500) });

            if (!res.ok) return null;
            const data = await res.json();
            return typeof data.country === 'string' ? data.country : null;
          },
        ];
        for (const detect of detectors) {
          try {
            country = await detect();
            if (country) break;
          } catch {
            // Try the next provider, then fall back to browser language.
          }
        }
        if (country) currency = checkoutCurrencyForCountry(country);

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
      version: 4,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted: any, version) => {
        // Bump: previous versions could persist `detected: true` with a wrong
        // currency (e.g. USD in Brazil) and never re-run detection. Force a
        // fresh detection for anyone coming from v<2.
        if (version < 4 && persisted) {
          return { ...persisted, detected: false, country: null };
        }
        return persisted;
      },
      partialize: (state) => ({
        language: state.language,
        currency: state.currency,
        country: state.country,
        detected: state.detected,
        currencyManual: state.currencyManual,
      }),
    }
  )
);

