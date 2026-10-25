import { useState, useEffect, useCallback, useRef } from "react";
import { Truck, Mail, ShieldCheck, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { t } from "@/lib/i18n";


export const AnnouncementBar = () => {
  const { language } = useLocaleStore();
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [showLocale, setShowLocale] = useState(false);
  const localeRef = useRef<HTMLDivElement>(null);

  const slides = [
    { icon: Truck, text: t('announcement.freeShipping', language) },
    { icon: Mail, text: t('announcement.question', language) },
    { icon: ShieldCheck, text: t('announcement.authentic', language) },
  ];

  const goTo = useCallback(
    (next: number) => {
      setCurrent(next);
    },
    []
  );

  const next = useCallback(() => {
    goTo((current + 1) % slides.length);
  }, [current, goTo, slides.length]);

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length);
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


  return (
    <div data-no-translate className="bg-primary text-primary-foreground relative z-20">
      <div className="container mx-auto flex items-center h-12 px-4 lg:px-8">
        {/* Center: slides */}
        <div className="flex-1 flex items-center justify-center relative">
          <button
            onClick={prev}
            aria-label="Previous"
            className="absolute left-0 p-1 opacity-60 hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex min-w-0 items-center gap-2 px-6">
            <div className="flex min-w-0 items-center gap-2">
              <Icon className="h-4 w-4 hidden md:block flex-shrink-0 stroke-[1.5]" />
              <p className="text-xs font-medium leading-tight text-center">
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

      </div>
    </div>
  );
};
