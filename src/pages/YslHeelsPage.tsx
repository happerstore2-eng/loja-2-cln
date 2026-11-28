import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect } from "react";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock } from "lucide-react";
import { trackAddToCart, trackInitiateCheckout } from "@/lib/fbPixel";
import { createYslHeelsUkCheckout } from "@/lib/yslHeelsUkCheckout";
import {
  YSL_HEELS_UK_COMPARE_GBP,
  YSL_HEELS_UK_DEFAULT_SIZE,
  YSL_HEELS_UK_PRICE_GBP,
  YSL_HEELS_UK_SIZES,
  YSL_HEELS_UK_STOCK_UNITS,
  formatGbp,
  yslHeelsUkVariantKey,
} from "@/lib/yslHeelsUkOffer";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import ysl1 from "@/assets/ysl-heels/img-233.png.asset.json";
import ysl2 from "@/assets/ysl-heels/img-236.png.asset.json";
import ysl3 from "@/assets/ysl-heels/img-234.png.asset.json";
import ysl4 from "@/assets/ysl-heels/img-235.png.asset.json";
import review1 from "@/assets/ysl-heels/reviews/rev-237.png.asset.json";
import review2 from "@/assets/ysl-heels/reviews/rev-238.png.asset.json";
import review3 from "@/assets/ysl-heels/reviews/rev-239.png.asset.json";
import review4 from "@/assets/ysl-heels/reviews/rev-240.png.asset.json";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { FreeLocalShipping, LocalShippingLabel } from "@/components/LocalShippingLabel";

const IMAGES = [ysl1.url, ysl2.url, ysl3.url, ysl4.url];

const FEATURED_REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1.url, text: "The heels arrived beautifully boxed and the finish is flawless.", highlight: "The gold monogram heel is even more stunning in person." },
  { name: "Emma R.", time: "5 days ago", image: review2.url, text: "Bought them for a wedding and they were the most complimented part of my look.", highlight: "Elegant and surprisingly comfortable." },
  { name: "Olivia K.", time: "1 week ago", image: review3.url, text: "The patent finish is glossy and clean. Delivery took 6 days and arrived perfect.", highlight: "The sole and strap feel really well made." },
  { name: "Isabella T.", time: "2 weeks ago", image: review4.url, text: "Wore them on my first night out and got stopped THREE times.", highlight: "Instant compliment magnet — 10/10." },
];

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", text: "The heels are stunning — the gold detailing feels premium and the fit is perfect." },
  { name: "Emma R.", time: "5 days ago", text: "Beautiful shoe. The patent leather has a deep shine and the strap holds the foot nicely." },
  { name: "Olivia K.", time: "1 week ago", text: "Got so many compliments the first night I wore them. True to size." },
  { name: "Isabella T.", time: "1 week ago", text: "Fast shipping, beautiful packaging. Elegant and well made." },
  { name: "Charlotte W.", time: "2 weeks ago", text: "Heel height is very comfortable for a full evening." },
  { name: "Ava P.", time: "3 weeks ago", text: "The monogram heel detail is flawless — I keep getting stopped in the street." },
  { name: "Mia L.", time: "3 weeks ago", text: "Bought these for my wedding after-party and I couldn't be happier." },
  { name: "Amelia G.", time: "4 weeks ago", text: "The packaging alone made me emotional — feels genuinely luxury." },
  { name: "Harper S.", time: "1 month ago", text: "I'm 5'4 and the heel gives me the perfect boost without killing my feet." },
  { name: "Evelyn D.", time: "1 month ago", text: "Ordered from the UK, arrived in 5 days. Zero customs surprises." },
  { name: "Chloe B.", time: "1 month ago", text: "The finishing and stitching are impeccable — a really elegant shoe." },
  { name: "Zoe H.", time: "1 month ago", text: "My best friend saw mine and ordered the same day." },
];


const faqs = [
  { q: "What's included?", a: "The signature monogram heels, delivered in premium gift-ready packaging." },
  { q: "What sizes are available?", a: "Heels are available in UK 3–8. They fit true to size." },
  { q: "How long does shipping take?", a: "Orders ship locally within the UK within 24 hours, with full tracking." },
  { q: "What's your return policy?", a: "Free 30-day returns. If you're not in love, send them back for a full refund." },
  { q: "Are they comfortable?", a: "Yes — the adjustable ankle strap and balanced heel make them wearable for a full evening." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-4">
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-medium">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};


const YslHeelsPage = () => {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string>(YSL_HEELS_UK_DEFAULT_SIZE);
  const [qty, setQty] = useState(1);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      if (buySection) {
        const rect = buySection.getBoundingClientRect();
        setShowStickyCta(rect.bottom < 0);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const priceLabel = formatGbp(YSL_HEELS_UK_PRICE_GBP);
  const compareLabel = formatGbp(YSL_HEELS_UK_COMPARE_GBP);

  const handleBuy = async () => {
    if (redirecting) return;
    setCheckoutError(null);
    setRedirecting(true);
    const value = YSL_HEELS_UK_PRICE_GBP * qty;
    const contentId = yslHeelsUkVariantKey(size);
    trackAddToCart({ value, currency: "GBP", contentName: "Signature Monogram Heels", contentId, quantity: qty });
    trackInitiateCheckout({ value, currency: "GBP", numItems: qty, contentIds: [contentId] });
    try {
      navigateSameTab(await createYslHeelsUkCheckout(size, qty));
    } catch (err) {
      console.error(err);
      setCheckoutError(err instanceof Error ? err.message : "We couldn't open checkout. Please try again.");
      setRedirecting(false);
    }
  };
  const buyLabel = redirecting ? "Redirecting to checkout" : "Secure Checkout";

  const stockNotice = (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
      <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
        </span>
        Limited Stock — Only {YSL_HEELS_UK_STOCK_UNITS} Units In Stock
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground" data-no-translate>
      <MaisonHeader hideTopBar />

      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="Signature Monogram Heels" className="w-full h-full object-cover" />
          </div>
          {IMAGES.length > 1 && (
            <div className="grid grid-cols-4 gap-2 mt-2">
              {IMAGES.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${active === i ? "border-foreground" : "border-transparent"}`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Signature Collection</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Signature Monogram Heels</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            Elegant design. Timeless impact. The heel that finishes every look.
          </p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 1,942 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{compareLabel}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold">Size</span>
              <span className="text-[10px] text-muted-foreground">{size}</span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {YSL_HEELS_UK_SIZES.map((s) => (
                <button key={s} onClick={() => setSize(s)}
                  className={`py-2.5 rounded-lg text-xs font-semibold border transition ${size === s ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <div className="mt-5">{stockNotice}</div>

          <ProductPurchaseButton showBenefits
            onClick={handleBuy}
            disabled={redirecting}
            className=" disabled:opacity-70 mt-3 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> {buyLabel}
          </ProductPurchaseButton>
          {checkoutError && <p className="mt-2 text-center text-xs text-destructive">{checkoutError}</p>}

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>
          <TrustpilotStrip />

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider"><LocalShippingLabel /></p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-Day Returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Quality Guarantee</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Collection Change Sale · Stock Clearance Price</p>
          <div className="mt-2">{stockNotice}</div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Elegant design. Timeless impact.</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            A sculpted heel finished in polished patent with gold monogram hardware. Wear it to dinner, wear it to work, wear it to be seen.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Sculpted monogram heel with polished gold hardware</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Adjustable ankle strap for a secure, elegant fit</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Cushioned insole for all-evening comfort</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Delivered in premium gift-ready packaging</li>
          </ul>
        </div>
      </section>

      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 1,942 reviews</span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-8">
            {FEATURED_REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl border border-border overflow-hidden flex flex-col">
                <div className="aspect-square overflow-hidden bg-neutral-100">
                  <img src={r.image} alt={`${r.name} verified review`} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold">
                        {r.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold leading-tight">{r.name}</p>
                        <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <span className="inline-block text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold">{r.name}</p>
                  <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                  <span className="text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: <FreeLocalShipping />, d: "Ships in 24h with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every pair inspected before shipping." },
          ].map((b, i) => (
            <div key={i} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Panthari</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Step up in style<br />— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Shipped locally in premium gift-ready packaging.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            className=" mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> {buyLabel}
          </ProductPurchaseButton>
        </div>
      </section>

      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">Signature Monogram Heels</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              className=" flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> {buyLabel}
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      <YouMayAlsoLikeCarousel excludeKey="ysl-heels" />
      <LuxuryInstagramSection />
      <MaisonFooter />
    </div>
  );
};

export default YslHeelsPage;
