import { useState, useEffect, useCallback, useRef } from "react";
import { Truck, Mail, ShieldCheck, ChevronLeft, ChevronRight, ChevronDown, Globe, Instagram } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { t } from "@/lib/i18n";
import { languages } from "@/lib/i18n";
import { currencies, type CurrencyCode } from "@/lib/currency";

export const AnnouncementBar = () => {
  const { language, currency, setLanguage, setCurrency } = useLocaleStore();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"left" | "right">("left");
  const [showLocale, setShowLocale] = useState(false);
  const localeRef = useRef<HTMLDivElement>(null);

  const slides = [
    { icon: Truck, text: t('announcement.freeShipping', 'en') },
    { icon: Mail, text: t('announcement.question', 'en') },
    { icon: ShieldCheck, text: t('announcement.authentic', 'en') },
  ];

  const goTo = useCallback(
    (next: number, dir: "left" | "right") => {
      if (animating) return;
      setDirection(dir);
      setAnimating(true);
      setTimeout(() => {
        setCurrent(next);
        setAnimating(false);
      }, 300);
    },
    [animating]
  );

  const next = useCallback(() => {
    goTo((current + 1) % slides.length, "left");
  }, [current, goTo, slides.length]);

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length, "right");
  }, [current, goTo, slides.length]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [playing, next]);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (localeRef.current && !localeRef.current.contains(e.target as Node)) {
        setShowLocale(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const Icon = slides[current].icon;
  const currencyInfo = currencies[currency];
  const currentLang = languages.find(l => l.code === language);

  const currencyList = Object.values(currencies);

  return (
    <div className="bg-primary text-primary-foreground relative z-20">
      <div className="container mx-auto flex items-center h-12 px-4 lg:px-8">
        {/* Left: locale selector (desktop) */}
        <div className="hidden lg:flex items-center flex-shrink-0" ref={localeRef}>
          <button
            onClick={() => setShowLocale(!showLocale)}
            className="flex items-center gap-1.5 text-[11px] tracking-wide opacity-70 hover:opacity-100 transition-opacity"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{currentLang?.flag} {currencyInfo.code} ({currencyInfo.symbol})</span>
            <ChevronDown className={`h-3 w-3 transition-transform ${showLocale ? "rotate-180" : ""}`} />
          </button>

          {showLocale && (
            <div className="absolute top-12 left-4 lg:left-8 bg-background text-foreground rounded-xl shadow-2xl border border-border p-4 min-w-[320px] z-50">
              <div className="grid grid-cols-2 gap-4">
                {/* Language */}
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
                    {t('locale.language', language)}
                  </p>
                  <div className="space-y-0.5 max-h-48 overflow-y-auto">
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => setLanguage(lang.code)}
                        className={`w-full text-left px-2 py-1.5 text-xs rounded-lg transition-colors ${
                          language === lang.code
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "hover:bg-secondary"
                        }`}
                      >
                        {lang.flag} {lang.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Currency */}
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
                    {t('locale.currency', language)}
                  </p>
                  <div className="space-y-0.5 max-h-48 overflow-y-auto">
                    {currencyList.map((c) => (
                      <button
                        key={c.code}
                        onClick={() => setCurrency(c.code as CurrencyCode)}
                        className={`w-full text-left px-2 py-1.5 text-xs rounded-lg transition-colors ${
                          currency === c.code
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "hover:bg-secondary"
                        }`}
                      >
                        {c.symbol} {c.code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Center: slides */}
        <div className="flex-1 flex items-center justify-center relative">
          <button
            onClick={prev}
            aria-label="Previous"
            className="absolute left-0 p-1 opacity-60 hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-2 overflow-hidden">
            <div
              className={`flex items-center gap-2 transition-all duration-300 ${
                animating
                  ? direction === "left"
                    ? "-translate-x-4 opacity-0"
                    : "translate-x-4 opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            >
              <Icon className="h-4 w-4 hidden md:block flex-shrink-0 stroke-[1.5]" />
              <p className="text-xs tracking-[0.1em] font-medium leading-tight whitespace-nowrap">
                {slides[current].text}
              </p>
            </div>
          </div>

          <button
            onClick={next}
            aria-label="Next"
            className="absolute right-0 p-1 opacity-60 hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right: Instagram + mobile locale button */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <a
            href="https://www.instagram.com/pantharisneakers"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="opacity-70 hover:opacity-100 transition-opacity"
          >
            <Instagram className="h-3.5 w-3.5" />
          </a>
          <div className="lg:hidden">
            <button
              onClick={() => setShowLocale(!showLocale)}
              className="flex items-center gap-1 text-[11px] opacity-70 hover:opacity-100 transition-opacity"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{currentLang?.flag}</span>
            </button>
          </div>
        </div>

        {/* Mobile locale dropdown */}
        {showLocale && (
          <div className="lg:hidden absolute top-12 right-4 bg-background text-foreground rounded-xl shadow-2xl border border-border p-4 min-w-[280px] z-50">
            <div className="space-y-3">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
                  {t('locale.language', language)}
                </p>
                <div className="grid grid-cols-2 gap-0.5 max-h-36 overflow-y-auto">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => { setLanguage(lang.code); }}
                      className={`text-left px-2 py-1.5 text-xs rounded-lg transition-colors ${
                        language === lang.code ? "bg-primary text-primary-foreground font-semibold" : "hover:bg-secondary"
                      }`}
                    >
                      {lang.flag} {lang.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2 font-semibold">
                  {t('locale.currency', language)}
                </p>
                <div className="grid grid-cols-2 gap-0.5 max-h-36 overflow-y-auto">
                  {currencyList.map((c) => (
                    <button
                      key={c.code}
                      onClick={() => { setCurrency(c.code as CurrencyCode); }}
                      className={`text-left px-2 py-1.5 text-xs rounded-lg transition-colors ${
                        currency === c.code ? "bg-primary text-primary-foreground font-semibold" : "hover:bg-secondary"
                      }`}
                    >
                      {c.symbol} {c.code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
