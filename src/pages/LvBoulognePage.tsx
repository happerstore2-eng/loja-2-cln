import { useState, useEffect } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, Gift } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { TopBar, MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import bagMain from "@/assets/lv-boulogne/bag-main.png.asset.json";
import bagSide from "@/assets/lv-boulogne/bag-side.png.asset.json";
import bagBottom from "@/assets/lv-boulogne/bag-bottom.png.asset.json";
import bagInterior from "@/assets/lv-boulogne/bag-interior.png.asset.json";
import bagModel from "@/assets/lv-boulogne/bag-model.png.asset.json";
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

const IMAGES = [bagMain.url, bagModel.url, bagSide.url, bagInterior.url, bagBottom.url];

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "Absolutely stunning! The Monogram canvas is exactly as pictured and the beige lining is so elegant. Everything arrived faster than expected." },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "This tote is a dream. Fits my laptop, gym clothes, everything. The natural leather trim is beautiful." },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "The GM size is perfect for travel — I flew with it and used it as my personal item. So spacious and chic." },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "The interior beige lining makes it so easy to find things inside. Craftsmanship is incredible for the price." },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "I've been eyeing this tote for years. Finally pulled the trigger and I could not be happier." },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "The canvas feels premium, the leather handles are gorgeous. I get compliments every single day." },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "Roomy, iconic, timeless. The Neverfull lives up to its name — I've been carrying it everywhere." },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "Beautiful packaging, beautiful bag. Feels like a real boutique experience. Will order again." },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];

const PRICE_USD = 190;

const LUXURY_BRANDS = [
  "CHANEL", "GUCCI", "LOUIS VUITTON", "PRADA", "DIOR", "HERMÈS", "FENDI", "CELINE", "SAINT LAURENT", "BOTTEGA VENETA", "VALENTINO", "BALENCIAGA",
];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "The monogram canvas is coated to perfection and the vachetta leather trim will patina beautifully over time. Genuinely impressed." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical, but this is the real deal in terms of look and feel. My friends can't tell the difference." },
  { name: "Grace M.", time: "4 days ago", text: "Fits everything — 15\" laptop, iPad, wallet, water bottle, umbrella. And still looks polished." },
  { name: "Lily F.", time: "6 days ago", text: "The gold-tone hardware and the D-ring inside are perfect touches. Customer service was lovely too." },
  { name: "Hannah O.", time: "1 week ago", text: "Best purchase of the year. Looks identical to the ones selling for over two thousand." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was luxurious — dust bag included. Felt like unboxing an authentic piece from the boutique." },
  { name: "Madison E.", time: "2 weeks ago", text: "I use it as a work bag, weekend tote, and travel companion. Truly does it all." },
  { name: "Aria S.", time: "2 weeks ago", text: "The proportions are spot on. The GM is generous but never looks bulky on the shoulder." },
  { name: "Chloe N.", time: "3 weeks ago", text: "Five stars. Iconic silhouette, elevated everyday piece. Highly recommend." },
  { name: "Stella K.", time: "3 weeks ago", text: "Bought one for me and my mom. We both use them daily. Shipping was incredibly fast." },
  { name: "Ruby V.", time: "1 month ago", text: "Strangers stop me constantly. Timeless piece that goes with absolutely everything." },
  { name: "Penelope J.", time: "1 month ago", text: "The GM is worth the size upgrade — I don't have to choose what stays home anymore." },
];

const REGIONAL_PRICES: Partial<Record<CurrencyCode, number>> = {
  CAD: 329,
  EUR: 219,
  AUD: 329,
  NZD: 329,
};

const CHECKOUT_CURRENCIES: CurrencyCode[] = ['CAD', 'EUR', 'AUD', 'NZD'];

const formatLocalized = (amountUsd: number, code: CurrencyCode) => {
  const info = currencies[code];
  const fixedPrice = REGIONAL_PRICES[code];
  let converted: number;
  if (fixedPrice !== undefined) {
    converted = amountUsd * (fixedPrice / PRICE_USD);
    if (converted > 1000) converted = Math.round(converted / 100) * 100;
    else converted = Math.round(converted);
  } else {
    converted = amountUsd * info.rate;
  }
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
};

const faqs = [
  { q: "What materials is the bag made of?", a: "Iconic Iconic Monogram coated canvas exterior with natural cowhide leather trim, chain-link top handle, and adjustable leather shoulder strap. Interior features brown twill lining, a single interior pocket, and brass hardware." },
  { q: "What are the dimensions?", a: "GM size: approximately 39 × 32 × 19 cm (15.4\" × 12.6\" × 7.5\"). Fits a laptop, tablet, wallet and everyday essentials with room to spare." },
  { q: "Does it come with the removable pouch?", a: "Yes — every order ships with the original Louis Vuitton box and dust bag included." },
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

const LvBoulognePage = () => {
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const useLocalized = CHECKOUT_CURRENCIES.includes(localeCurrency);
  const displayCurrency: CurrencyCode = useLocalized ? localeCurrency : 'USD';

  useEffect(() => {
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

  const handleBuy = async () => {
    const { buildLuxuryCheckoutUrl } = await import('@/lib/luxuryCheckout');
    const url = await buildLuxuryCheckoutUrl('lv-boulogne', qty, useLocalized ? displayCurrency : undefined);
    window.location.href = url;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-muted text-foreground overflow-hidden py-2 relative">
        <div className="flex animate-scroll-gallery whitespace-nowrap" style={{ width: 'max-content' }}>
          {Array.from({ length: 4 }).map((_, groupIdx) => (
            <div key={groupIdx} className="flex items-center gap-8 sm:gap-12 px-4 sm:px-6">
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">Free Shipping USA</span>
              <span className="w-1 h-1 rounded-full bg-foreground/30 shrink-0" />
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">Box Removable Pouch Included Dust Bag Included</span>
              <span className="w-1 h-1 rounded-full bg-foreground/30 shrink-0" />
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">30-Day Free Returns</span>
              <span className="w-1 h-1 rounded-full bg-foreground/30 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      <TopBar />
      <MaisonHeader />

      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="Louis Vuitton Boulogne" className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div className="grid grid-cols-5 gap-2 mt-2">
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
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">LOUIS VUITTON</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Louis Vuitton Monogram Boulogne</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            The iconic shoulder bag in Monogram coated canvas with natural cowhide leather trim, a chain-link top handle, and an adjustable leather strap. Compact, refined, endlessly wearable.
          </p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 1,842 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">$1,875</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Free Local Shipping USA</p>

          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border flex items-center justify-center">
              <Gift className="w-7 h-7" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Included Free</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">Original Box Matching Removable Pouch Dust Bag</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                Signature Neverfull zip pouch — attaches inside via the interior D-ring.
              </p>
            </div>
          </div>

          <button
            onClick={handleBuy}
            className="mt-5 w-full bg-green-800 text-white py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:bg-green-900 transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> SECURE CHECKOUT — {totalLabel}
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure checkout · Encrypted payment
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center"><Truck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Free Shipping</p></div>
            <div className="text-center"><RotateCcw className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">30-Day Returns</p></div>
            <div className="text-center"><ShieldCheck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Authentic Look</p></div>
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

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Collection Change Promotion</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            To make room for our upcoming collection, the final units of the Monogram Boulogne are being offered at a special promotional price. Availability is limited and this offer ends once inventory is sold out.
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

      <section className="border-y border-border bg-secondary/30 py-8 overflow-hidden">
        <p className="text-center text-[10px] uppercase tracking-[0.3em] font-bold text-muted-foreground mb-5">
          Among the world's most coveted houses
        </p>
        <div className="relative w-full overflow-hidden">
          <div className="flex items-center gap-10 sm:gap-16 animate-scroll-brands whitespace-nowrap" style={{ width: `${LUXURY_BRANDS.length * 2 * 200}px` }}>
            {[...LUXURY_BRANDS, ...LUXURY_BRANDS].map((b, i) => (
              <span key={i} className="font-serif text-2xl sm:text-3xl lg:text-4xl tracking-[0.25em] text-foreground/70">{b}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">The tote that carries everything, gracefully.</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Cut from coated Monogram canvas and trimmed with natural cowhide that will patina beautifully with time, the Boulogne is the largest of its family — designed for those who never travel light. Adjustable side laces let you cinch the silhouette; a spacious beige-lined interior keeps the essentials easy to find.
          </p>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Every seam, every rivet, every stitch — considered. Made to be lived in.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Why You'll Love It</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Iconic Monogram coated canvas exterior</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Natural cowhide leather trim and adjustable strap</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Brown twill interior lining with single pocket</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Chain-link top handle · adjustable leather shoulder strap</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Includes original box and dust bag</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Compact everyday size — phone, wallet, essentials</li>
          </ul>
        </div>
      </section>

      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Photos</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}</div>
              <span className="text-xs text-muted-foreground">4.9/5 · 1,842 reviews</span>
            </div>
          </div>

          <div className="space-y-6 mt-8">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img src={r.image} alt={`${r.name} with the Boulogne`} loading="lazy" className="w-full aspect-square sm:aspect-[4/3] object-cover" />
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
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">More Reviews</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-center mt-2">Thousands more love it too</h3>
            <div className="grid sm:grid-cols-2 gap-3 mt-6">
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className="bg-background rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                    <span className="text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified</span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: "Free Worldwide Shipping", d: "Ships in 24h with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every bag inspected before shipping." },
          ].map((b) => (
            <div key={b.t} className="bg-secondary/40 rounded-2xl p-4 text-center">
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
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Edition</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Yours Today<br/>— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Ships with the original Louis Vuitton box and dust bag.</p>
          <button
            onClick={handleBuy}
            className="mt-6 w-full sm:w-auto bg-background text-foreground px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> SECURE CHECKOUT
          </button>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] opacity-70">
            <Lock className="w-3 h-3" /> Secure encrypted checkout
          </div>
        </div>
      </section>

      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">Monogram Boulogne</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <button
              onClick={handleBuy}
              className="flex-1 sm:flex-none bg-green-800 text-white py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold hover:bg-green-900 transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Secure Checkout — {totalLabel}
            </button>
          </div>
        </div>
      )}

      <MaisonFooter />
    </div>
  );
};

export default LvBoulognePage;
