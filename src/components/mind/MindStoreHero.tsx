import { Star, Truck, ShieldCheck, RotateCcw } from "lucide-react";

export const MindStoreHero = () => {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-secondary via-background to-secondary border border-border p-6 sm:p-10 lg:p-14 mb-10">
      <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="flex flex-col gap-5">
          <span className="inline-flex w-fit items-center gap-2 bg-foreground text-background text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-sale animate-pulse" />
            New Drop · Limited Stock
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight font-extrabold leading-[1.05]">
            Mind 001.<br />
            <span className="text-muted-foreground">Built to walk on clouds.</span>
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-md leading-relaxed">
            The sneaker engineered for all-day comfort. Sculpted EVA midsole, signature massage nodes, four iconic colorways.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a href="#shop" className="inline-flex items-center justify-center h-[52px] px-7 rounded-2xl bg-foreground text-background font-bold text-[15px] tracking-wide hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] transition-all shadow-[0_16px_35px_rgba(0,0,0,0.16)]">
              Shop the Collection
            </a>
            <a href="#reviews" className="inline-flex items-center gap-2 text-sm font-bold underline-offset-4 hover:underline">
              <Star className="w-4 h-4 fill-current" /> 4.9 · 8,392 reviews
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {[
            { icon: Truck, title: "Free shipping", sub: "On orders over $75" },
            { icon: RotateCcw, title: "30-day returns", sub: "Risk-free trial" },
            { icon: ShieldCheck, title: "Secure checkout", sub: "256-bit encryption" },
            { icon: Star, title: "Top rated", sub: "4.9 / 5 by buyers" },
          ].map(({ icon: Icon, title, sub }) => (
            <div key={title} className="bg-card border border-border rounded-2xl p-4 flex flex-col gap-2 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
              <Icon className="w-5 h-5" />
              <div className="text-sm font-extrabold leading-tight">{title}</div>
              <div className="text-xs text-muted-foreground">{sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
