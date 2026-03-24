import { useState, useEffect, useCallback } from "react";
import { Truck, Mail, ShieldCheck, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const slides = [
  { icon: Truck, text: "Free shipping and returns" },
  { icon: Mail, text: "A question? Visit our contact page" },
  { icon: ShieldCheck, text: "100% Authentic sneakers guaranteed" },
];

export const AnnouncementBar = () => {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [direction, setDirection] = useState<"left" | "right">("left");
  const [animating, setAnimating] = useState(false);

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
  }, [current, goTo]);

  const prev = useCallback(() => {
    goTo((current - 1 + slides.length) % slides.length, "right");
  }, [current, goTo]);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [playing, next]);

  const Icon = slides[current].icon;

  return (
    <div className="bg-primary text-primary-foreground relative z-20">
      <div className="container mx-auto flex items-center justify-center h-12 px-4">
        {/* Prev */}
        <button
          onClick={prev}
          aria-label="Previous"
          className="absolute left-3 lg:left-6 p-1 opacity-60 hover:opacity-100 transition-opacity"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        {/* Slide */}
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
            <p className="text-xs tracking-[0.12em] font-medium leading-tight whitespace-nowrap">
              {slides[current].text}
            </p>
          </div>
        </div>

        {/* Next */}
        <button
          onClick={next}
          aria-label="Next"
          className="absolute right-3 lg:right-6 p-1 opacity-60 hover:opacity-100 transition-opacity"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>

        {/* Play/Pause (sr-only on mobile) */}
        <button
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause" : "Play"}
          className="sr-only"
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
        </button>
      </div>
    </div>
  );
};
