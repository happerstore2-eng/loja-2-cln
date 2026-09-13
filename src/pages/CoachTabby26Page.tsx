import { useState, useEffect } from "react";
import { PhotoReviewsSection } from "@/components/PhotoReviewsSection";
import { LocalShippingLabel } from "@/components/LocalShippingLabel";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LUXURY_BAGS } from "@/lib/luxuryBagsCatalog";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import img266 from "@/assets/coach-tabby-26/img-266.png.asset.json";
import img262 from "@/assets/coach-tabby-26/img-262.png.asset.json";
import img263 from "@/assets/coach-tabby-26/img-263.png.asset.json";
import img264 from "@/assets/coach-tabby-26/img-264.png.asset.json";
import img265 from "@/assets/coach-tabby-26/img-265.png.asset.json";

const IMAGES = [img266.url, img262.url, img263.url, img264.url, img265.url];

const PRICE_USD = 220;
const COMPARE_USD = 690;

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", text: "The Tabby 26 is stunning in brown. Roomier than I expected and the leather is beautifully soft." },
  { name: "Emma R.", time: "5 days ago", text: "The cherry charm is adorable — such a cute extra that came free with my order." },
  { name: "Olivia K.", time: "1 week ago", text: "Fits my laptop sleeve, wallet and makeup bag easily. The perfect day-to-night size." },
  { name: "Isabella T.", time: "1 week ago", text: "Packaging felt luxe and shipping was quick. The hangtag detail is lovely." },
  { name: "Charlotte W.", time: "2 weeks ago", text: "The brass C closure feels weighty and expensive. Genuinely impressed at this price." },
  { name: "Ava P.", time: "2 weeks ago", text: "The brown is warm and rich. Goes with absolutely everything in my wardrobe." },
  { name: "Mia D.", time: "3 weeks ago", text: "Clean stitching, structured shape, holds itself up perfectly even when empty." },
  { name: "Harper L.", time: "1 month ago", text: "Looks like a bag that costs three times more. Zero regrets." },
];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Pebbled leather, sturdy stitching and that iconic C hardware. Feels far above the price." },
  { name: "Natalie B.", time: "3 days ago", text: "The 26 size is the sweet spot — big enough for daily life, still elegant." },
  { name: "Grace M.", time: "4 days ago", text: "My new everyday bag. The shoulder strap sits perfectly." },
  { name: "Lily F.", time: "6 days ago", text: "Brown is so wearable. Neutral but warm. Compliments all day long." },
  { name: "Hannah O.", time: "1 week ago", text: "Best bag purchase this year, and the cherry charm made it even better." },
  { name: "Zoe C.", time: "1 week ago", text: "Arrived quickly and beautifully packaged." },
  { name: "Madison E.", time: "2 weeks ago", text: "Wear it on the shoulder or crossbody — so versatile." },
  { name: "Aria S.", time: "2 weeks ago", text: "Interior is clean and well organized. Everything I need." },
];

const formatLocalized = (amountUsd: number, code: CurrencyCode) => {
  const info = currencies[code];
  const converted = amountUsd * info.rate;
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
};

const faqs = [
  { q: "What materials is the bag made of?", a: "Refined pebbled leather exterior with polished brass-tone C signature closure and hardware. Fully lined interior with a zip pocket." },
  { q: "What are the dimensions?", a: "Tabby 26: approximately 26 × 17 × 8 cm (10\" × 6.7\" × 3\"). A generous everyday shoulder bag." },
  { q: "What comes with my order?", a: "Every order includes the exclusive cherry bag charm as a free gift, plus the adjustable crossbody strap." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days with full tracking." },
  { q: "What is your return policy?", a: "Free 30-day returns. If it's not perfect, send it back for a full refund." },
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

const CoachTabby26Page = () => {
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const displayCurrency: CurrencyCode = useLocaleStore((s) => s.currency);

  useEffect(() => {
    document.title = "Coach Tabby 26 + Cherry Keychain Gift — Panthari";
    const onScroll = () => {
      const buy = document.getElementById("buy-section");
      if (buy) setShowStickyCta(buy.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const priceLabel = formatLocalized(PRICE_USD, displayCurrency);
  const totalLabel = formatLocalized(PRICE_USD * qty, displayCurrency);

  const addToLuxuryCart = useLuxuryCart((s) => s.addItem);
  const handleBuy = () => {
    const bag = LUXURY_BAGS.find((b) => b.key === "coach-tabby-26-brown");
    if (!bag) return;
    for (let i = 0; i < qty; i++) {
      addToLuxuryCart({ key: bag.key, name: bag.name, image: bag.image, price: bag.price, compare: bag.compare });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaisonHeader />

      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="Coach Tabby 26 Brown shoulder bag" className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div className="flex gap-2 mt-2 overflow-x-auto snap-x snap-mandatory scrollbar-hide" style={{ scrollbarWidth: "none" }}>
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square shrink-0 snap-start basis-[calc(25%-0.375rem)] rounded-lg overflow-hidden border-2 bg-neutral-100 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">COACH</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Tabby 26 · Brown</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            Softly pebbled leather, signature brass C closure and a roomier silhouette — with an exclusive cherry bag charm included.
          </p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 1,864 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{formatLocalized(COMPARE_USD, displayCurrency)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          <p className="mt-3 rounded-lg border border-[#CFB178]/50 bg-[#CFB178]/10 px-3 py-2 text-xs font-medium text-foreground">
            + Free Gift: Exclusive Cherry Bag Charm
          </p>

          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <button
            onClick={handleBuy}
            className="bg-[#CFB178] text-black hover:bg-[#b89a63] mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> ADD TO CART — {totalLabel}
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure checkout · Encrypted payment
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center"><Truck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider"><LocalShippingLabel /></p></div>
            <div className="text-center"><RotateCcw className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">30-Day Returns</p></div>
            <div className="text-center"><ShieldCheck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Quality Checked</p></div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">A quiet-luxury silhouette, refined for every day.</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Cut from softly pebbled leather and finished with the signature brass C closure, the Tabby 26 carries everything you need — structured, elegant and endlessly versatile.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Why You'll Love It</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Soft pebbled leather exterior</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Signature brass C closure</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Warm brown finish</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Two ways to wear — shoulder or crossbody</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Free exclusive cherry bag charm</li>
          </ul>
        </div>
      </section>

      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customer Reviews</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                    <span className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-6" style={{ scrollbarWidth: "none" }}>
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <p className="text-amber-500 text-xs tracking-tight mt-1">★★★★★</p>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 pb-12 pt-10 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Stock</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Yours Today<br/>— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Exclusive cherry bag charm included with every order.</p>
          <button
            onClick={handleBuy}
            className="bg-[#CFB178] text-black hover:bg-[#b89a63] mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> ADD TO CART
          </button>
        </div>
      </section>

      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">Coach Tabby 26 · Brown</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <button
              onClick={handleBuy}
              className="bg-[#CFB178] text-black hover:bg-[#b89a63] flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Add to Cart — {totalLabel}
            </button>
          </div>
        </div>
      )}

      <YouMayAlsoLikeCarousel excludeKey="coach-tabby-26-brown" />
      <LuxuryInstagramSection />
      <PhotoReviewsSection productKey="coach-tabby-26-brown" />
      <MaisonFooter />
    </div>
  );
};

export default CoachTabby26Page;
