import { useState, useEffect, useCallback, useRef } from "react";
import { Truck, Mail, ShieldCheck, ChevronLeft, ChevronRight, Instagram } from "lucide-react";

export const AnnouncementBarJP = () => {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"left" | "right">("left");

  const slides = [
    { icon: Truck, text: "🇯🇵 日本国内送料無料 · 最短翌日お届け" },
    { icon: Mail, text: "お問い合わせ: support@pantharisports.com" },
    { icon: ShieldCheck, text: "100%正規品保証 · 安心のお買い物" },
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

  const Icon = slides[current].icon;

  return (
    <div className="bg-primary text-primary-foreground relative z-20">
      <div className="container mx-auto flex items-center h-12 px-4 lg:px-8">
        {/* Center: slides */}
        <div className="flex-1 flex items-center justify-center relative">
          <button onClick={prev} aria-label="前へ" className="absolute left-0 p-1 opacity-60 hover:opacity-100 transition-opacity">
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center gap-2 overflow-hidden">
            <div
              className={`flex items-center gap-2 transition-all duration-300 ${
                animating
                  ? direction === "left" ? "-translate-x-4 opacity-0" : "translate-x-4 opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            >
              <Icon className="h-4 w-4 hidden md:block flex-shrink-0 stroke-[1.5]" />
              <p className="text-xs tracking-[0.1em] font-medium leading-tight whitespace-nowrap">
                {slides[current].text}
              </p>
            </div>
          </div>

          <button onClick={next} aria-label="次へ" className="absolute right-0 p-1 opacity-60 hover:opacity-100 transition-opacity">
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Right: Instagram */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <a href="https://www.instagram.com/pantharisneakers" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="opacity-70 hover:opacity-100 transition-opacity">
            <Instagram className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
