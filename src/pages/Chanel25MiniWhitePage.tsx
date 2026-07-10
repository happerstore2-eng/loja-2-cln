import { useState, useEffect } from "react";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Gift, Lock } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LUXURY_BAGS } from "@/lib/luxuryBagsCatalog";
import bagMainAsset from "@/assets/chanel25white/bag-main.png.asset.json";
import bag2Asset from "@/assets/chanel25white/bag-2.png.asset.json";
import bag3Asset from "@/assets/chanel25white/bag-3.png.asset.json";
import bag4Asset from "@/assets/chanel25white/bag-4.png.asset.json";
import earrings from "@/assets/chanel25black/earrings.png";
import review1 from "@/assets/chanel25black/review-1.png";
import review2 from "@/assets/chanel25black/review-2.png";
import review3 from "@/assets/chanel25black/review-3.png";
import review4 from "@/assets/chanel25black/review-4.png";
import review5 from "@/assets/chanel25black/review-5.png";
import review6 from "@/assets/chanel25black/review-6.png";
import review7 from "@/assets/chanel25black/review-7.png";
import review8 from "@/assets/chanel25black/review-8.png";
import review9 from "@/assets/chanel25black/review-9.png";
import review10 from "@/assets/chanel25black/review-10.png";

const IMAGES = [bagMainAsset.url, bag2Asset.url, bag3Asset.url, bag4Asset.url];

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "I absolutely loved it! The free earrings were gorgeous and matched the bag perfectly. Everything arrived so much faster than I expected here in New York." },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "The bag is even more beautiful in person. The quality surprised me, and the free gift was such a nice bonus. I'm obsessed!" },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "I wasn't expecting the earrings to be this beautiful. The whole package felt premium from start to finish. Definitely worth it." },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Shipping was incredibly fast to New York. The bag arrived perfectly packaged and the complimentary earrings were stunning." },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "Such a beautiful bag for the price. The earrings were a lovely surprise and I've already received so many compliments." },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "Everything arrived in less than a week. The bag looks amazing and the free earrings made the purchase feel even more special." },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "I honestly didn't expect it to look this good. The craftsmanship is beautiful and the free earrings were the perfect finishing touch." },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "The presentation was amazing. Beautiful bag, beautiful earrings, and super fast delivery. I'll definitely order again." },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];
const PRICE_USD = 249;
const COMPARE_USD = 6900;

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Absolutely flawless. The stitching, the chain, the weight in your hand — it feels like the real thing." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at this price point, but I'm genuinely stunned. The caviar leather is beautifully textured." },
  { name: "Grace M.", time: "4 days ago", text: "Got so many compliments at brunch. Worth every penny and then some." },
  { name: "Lily F.", time: "6 days ago", text: "The bag itself? Even better than the photos. Obsessed." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase I've made all year. Highly recommend." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was so luxurious — felt like a real boutique experience." },
];

const formatLocalized = (amountUsd: number, code: CurrencyCode) => {
  const info = currencies[code];
  const markup = code === 'USD' ? 1 : 1.10;
  const converted = amountUsd * info.rate * markup;
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
};

const faqs = [
  { q: "What materials is the bag made of?", a: "Grained caviar-style leather with polished gold-tone hardware and burgundy interior lining." },
  { q: "What are the dimensions?", a: "Mini size: approximately 18 × 18 × 9 cm (7\" × 7\" × 3.5\")." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days." },
  { q: "What is your return policy?", a: "Free 30-day returns. Full refund if you're not in love." },
  { q: "Is the free gift really included?", a: "Yes — every order today ships with a complimentary pair of CC Crystal Earrings." },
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

const Chanel25MiniWhitePage = () => {
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const displayCurrency: CurrencyCode = localeCurrency;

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

  const priceLabel = formatLocalized(PRICE_USD, displayCurrency);
  const totalLabel = formatLocalized(PRICE_USD * qty, displayCurrency);

  const addToLuxuryCart = useLuxuryCart((st) => st.addItem);
  const handleBuy = () => {
    const bag = LUXURY_BAGS.find((b) => b.key === 'chanel-25-mini-white');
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
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL 25 Mini White" className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-secondary/30 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">CHANEL</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">CHANEL 25 Mini · White</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">The icon in ivory. Caviar leather, gold hardware, drawstring silhouette.</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{formatLocalized(COMPARE_USD, displayCurrency)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>

          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              <img src={earrings} alt="Free CHANEL CC Earrings" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Free Gift Included</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">CHANEL CC Crystal Earrings</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                Complimentary with every bag — today only.
              </p>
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
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Free Shipping</p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-Day Returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Authentic Look</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Collection Change Sale · Stock Clearance Price</p>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Limited Stock — Selling Fast
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            To make room for our upcoming collection, the final units of this model are being offered at a special promotional price.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {PRESS_PHOTOS.map((src, i) => (
            <div key={i} className="aspect-square bg-secondary/30 rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Photos</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img src={r.image} alt={r.name} loading="lazy" className="w-full aspect-[4/5] object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <p className="text-amber-500 text-sm tracking-tight mt-1">★★★★★</p>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-10" style={{ scrollbarWidth: "none" }}>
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
      </section>

      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl pt-12">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Edition</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Yours Today<br/>— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Free CC Crystal Earrings with every order, while supplies last.</p>
          <button
            onClick={handleBuy}
            className="bg-[#CFB178] text-black hover:bg-[#b89a63] mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> SECURE CHECKOUT
          </button>
        </div>
      </section>

      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">CHANEL 25 Mini · White</p>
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
      <YouMayAlsoLikeCarousel excludeKey="chanel-25-mini-white" />
      <LuxuryInstagramSection />
      <MaisonFooter />
    </div>
  );
};

export default Chanel25MiniWhitePage;
