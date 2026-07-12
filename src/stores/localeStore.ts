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
  setLanguage: (lang: LangCode) => void;
  setCurrency: (currency: CurrencyCode) => void;
  detectLocale: () => Promise<void>;
}

export const useLocaleStore = create<LocaleStore>()(
  persist(
    (set, get) => ({
      language: 'en',
      currency: 'USD',
      country: null,
      detected: false,

      setLanguage: (language) => set({ language }),
      setCurrency: (currency) => set({ currency }),

      detectLocale: async () => {
        if (get().detected) return;

        // Detect language from browser
        const lang = detectLanguage();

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

        set({ language: lang, currency, country, detected: true });

        // Pull Shopify's presentment rate for this country so site prices match checkout.
        if (country) ensureLiveRates(country);
      },

    }),
    {
      name: 'panthari-locale',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        language: state.language,
        currency: state.currency,
        country: state.country,
        detected: state.detected,
      }),
    }
  )
);
