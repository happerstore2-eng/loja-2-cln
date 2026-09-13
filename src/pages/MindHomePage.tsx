import { Link } from "react-router-dom";
import { Star, Truck, ShieldCheck, RotateCcw, ArrowRight } from "lucide-react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { MindHeader } from "@/components/mind/MindHeader";
import { Footer } from "@/components/Footer";
import { MindBenefits } from "@/components/mind/MindBenefits";
import { MindLookbook } from "@/components/mind/MindLookbook";
import { MindReviews } from "@/components/mind/MindReviews";
import { MindFAQ } from "@/components/mind/MindFAQ";
import { MindNewsletter } from "@/components/mind/MindNewsletter";
import { MindGallery } from "@/components/mind/MindGallery";
import { externalProducts } from "@/data/externalProducts";

const swatches: Record<string, string> = {
  "mnd-001-geode-teal": "#2dd4bf",
  "mnd-001-black-chrome": "#1a1a1a",
  "mnd-001-light-smoke-grey": "#c7c7c7",
  "mnd-001-solar-red": "#ef4444",
};

const MindHomePage = () => {
  const featured = externalProducts[0];

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <MindHeader />

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-background to-secondary">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
            <div className="flex flex-col gap-6">
              <span className="inline-flex w-fit items-center gap-2 bg-foreground text-background text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-sale animate-pulse" />
                New Drop · Limited Stock
              </span>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl tracking-tight font-extrabold leading-[1.02]">
                Mind 001.<br />
                <span className="text-muted-foreground">Walk on clouds.</span>
              </h1>
              <p className="text-muted-foreground text-base sm:text-lg max-w-md leading-relaxed">
                The all-day comfort sneaker. Sculpted EVA midsole, signature massage nodes, four iconic colorways.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/nike-mind-001/shop"
                  className="inline-flex items-center gap-2 h-[56px] px-8 rounded-2xl bg-foreground text-background font-bold text-[15px] tracking-wide hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] transition-all shadow-[0_16px_35px_rgba(0,0,0,0.16)]"
                >
                  Shop Collection <ArrowRight className="w-4 h-4" />
                </Link>
                <a href="#reviews" className="inline-flex items-center gap-2 text-sm font-bold underline-offset-4 hover:underline">
                  <Star className="w-4 h-4 fill-current" /> 4.9 · 8,392 reviews
                </a>
              </div>
            </div>

            <div className="relative aspect-square rounded-3xl overflow-hidden bg-secondary shadow-[0_30px_80px_rgba(0,0,0,0.12)]">
              <img src={featured.images[0]} alt={featured.title} className="w-full h-full object-cover" />
              <div className="absolute bottom-4 left-4 right-4 bg-background/95 backdrop-blur rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Featured</div>
                  <div className="text-sm font-extrabold">{featured.title}</div>
                </div>
                <Link
                  to="/nike-mind-001/shop"
                  className="bg-[#049006] text-white hover:bg-[#037504] text-xs font-bold px-4 py-2 rounded-full"
                >
                  Shop
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* TRUST BAR */}
        <section className="border-y border-border bg-card">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Truck, title: "Free shipping", sub: "Orders over $75" },
              { icon: RotateCcw, title: "30-day returns", sub: "Risk-free trial" },
              { icon: ShieldCheck, title: "Secure checkout", sub: "256-bit SSL" },
              { icon: Star, title: "4.9 / 5 rating", sub: "Verified buyers" },
            ].map(({ icon: Icon, title, sub }) => (
              <div key={title} className="flex items-center gap-3">
                <Icon className="w-5 h-5 flex-shrink-0" />
                <div>
                  <div className="text-sm font-extrabold leading-tight">{title}</div>
                  <div className="text-xs text-muted-foreground">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* BUNDLE LADDER */}
        <section className="max-w-[1280px] mx-auto px-4 lg:px-8 pt-14">
          <div className="rounded-3xl bg-gradient-to-r from-sale/10 via-sale/5 to-transparent border border-sale/20 p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-sale mb-1">Bundle & Save</div>
                <h3 className="text-xl sm:text-2xl font-extrabold leading-tight">The more pairs, the bigger the drop.</h3>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full sm:w-auto">
                {[
                  { qty: 2, off: 20 },
                  { qty: 3, off: 30 },
                  { qty: 4, off: 40 },
                ].map((t) => (
                  <div key={t.qty} className="text-center bg-background border border-border rounded-2xl px-4 py-3 min-w-[88px]">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{t.qty} Pairs</div>
                    <div className="text-xl font-extrabold text-sale">-{t.off}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* COLORWAYS PREVIEW */}
        <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-16">
          <div className="text-center mb-10">
            <span className="inline-block bg-secondary text-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-4">
              4 Colorways
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              Pick Your Vibe
            </h2>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {externalProducts.map((p) => (
              <Link
                key={p.handle}
                to={`/nike-mind-001/product/${p.handle}`}
                className="group bg-card rounded-3xl overflow-hidden border border-border hover:-translate-y-1 hover:shadow-[0_22px_50px_rgba(0,0,0,0.1)] transition-all"
              >
                <div className="aspect-square bg-secondary overflow-hidden">
                  <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full ring-1 ring-border" style={{ backgroundColor: swatches[p.handle] }} />
                    <span className="text-sm font-extrabold leading-tight">{p.title.replace("Mind 001 ", "")}</span>
                  </div>
                  <span className="text-sm font-extrabold">${p.price}</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="flex justify-center mt-10">
            <Link
              to="/nike-mind-001/shop"
              className="inline-flex items-center gap-2 h-[52px] px-8 rounded-2xl bg-foreground text-background font-bold text-[15px] hover:-translate-y-0.5 transition-all shadow-[0_16px_35px_rgba(0,0,0,0.16)]"
            >
              Shop All Colors <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          <MindBenefits />
          <MindLookbook />
          <div id="reviews" className="scroll-mt-24"><MindReviews /></div>
          <MindFAQ />
          <MindNewsletter />
        </div>
      </main>

      <MindGallery />
      <Footer />
    </div>
  );
};

export default MindHomePage;
