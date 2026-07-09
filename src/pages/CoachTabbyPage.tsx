import { useState, useEffect } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, Gift } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { TopBar, MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import bagMain from "@/assets/coach-tabby/bag-main.png.asset.json";
import bagSide from "@/assets/coach-tabby/bag-side.png.asset.json";
import bagInterior from "@/assets/coach-tabby/bag-interior.png.asset.json";
import bagDetail from "@/assets/coach-tabby/bag-detail.png.asset.json";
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

const IMAGES = [bagMain.url, bagSide.url, bagInterior.url, bagDetail.url];

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "The Tabby is even more beautiful in person. The pebbled leather feels so soft and the C hardware is stunning." },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "I wear this shoulder bag every single day. The taupe color goes with everything I own." },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "The size is perfect — fits my phone, wallet, keys, lip gloss. Chic without being oversized." },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Shipping was so fast and the packaging felt luxe. The bag hangtag is such a nice touch." },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "The brass C closure is gorgeous. Feels weighty and expensive. Genuinely impressed." },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "I bought it in brown and I'm already eyeing a second color. Love the shoulder strap length." },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "The craftsmanship is beautiful. Clean stitching, structured shape, holds itself up nicely." },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "Feels like a luxury investment for a fraction of what I expected to pay. Zero regrets." },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];

const PRICE_USD = 129;

const LUXURY_BRANDS = [
  "COACH", "CHANEL", "GUCCI", "LOUIS VUITTON", "PRADA", "DIOR", "HERMÈS", "FENDI", "CELINE", "SAINT LAURENT", "BOTTEGA VENETA", "VALENTINO",
];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Buttery pebbled leather, sturdy stitching, and that iconic C hardware. It looks and feels like a bag twice the price." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at $129 but it exceeded every expectation. The proportions are perfect." },
  { name: "Grace M.", time: "4 days ago", text: "Structured but soft, small but roomy. It has become my go-to shoulder bag for work and after." },
  { name: "Lily F.", time: "6 days ago", text: "The brown/taupe color is so wearable. Neutral but warm. Compliments all day long." },
  { name: "Hannah O.", time: "1 week ago", text: "Best bag purchase this year. The C closure gives that unmistakable Coach silhouette." },
  { name: "Zoe C.", time: "1 week ago", text: "Arrived quickly and beautifully packaged. Includes the little leather hangtag which I love." },
  { name: "Madison E.", time: "2 weeks ago", text: "I use it as a shoulder bag but the strap can be adjusted for a crossbody feel — so versatile." },
  { name: "Aria S.", time: "2 weeks ago", text: "Interior is clean, one main compartment plus a zip pocket. Everything I need, nothing more." },
  { name: "Chloe N.", time: "3 weeks ago", text: "Five stars. The Tabby 20 has that quiet-luxury feel that never goes out of style." },
  { name: "Stella K.", time: "3 weeks ago", text: "Bought one for my sister too. She loves hers as much as I love mine." },
  { name: "Ruby V.", time: "1 month ago", text: "Great weight, great feel, great look. Coach really nailed this silhouette." },
  { name: "Penelope J.", time: "1 month ago", text: "Fits under the arm perfectly, sits beautifully on the shoulder. Just the right size." },
];

const REGIONAL_PRICES: Partial<Record<CurrencyCode, number>> = {
  CAD: 159,
  EUR: 99,
  AUD: 159,
  NZD: 159,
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
  { q: "What materials is the bag made of?", a: "Refined pebbled leather exterior with polished brass-tone C signature closure and hardware. Fully lined interior with a zip pocket." },
  { q: "What are the dimensions?", a: "Tabby Shoulder 20: approximately 20 × 13 × 6 cm (8\" × 5\" × 2.5\"). A perfectly proportioned everyday shoulder bag." },
  { q: "Does it come with a shoulder strap?", a: "Yes — includes the signature top-handle shoulder strap plus a removable, adjustable crossbody strap for two ways to wear." },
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

const CoachTabbyPage = () => {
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
    const url = await buildLuxuryCheckoutUrl('coach-tabby-20', qty, useLocalized ? displayCurrency : undefined);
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
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">Crossbody Strap Included</span>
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
            <img src={IMAGES[active]} alt="Coach Tabby Shoulder Bag 20" className="w-full h-full object-contain p-1 sm:p-3" />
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
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">COACH</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Tabby Shoulder Bag 20 · Brown</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            Refined pebbled leather, signature brass C closure, and a silhouette that carries effortlessly from morning to night.
          </p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 2,412 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">$249</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold bg-red-100 text-red-700 px-2 py-1 rounded">−48% Off</span>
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
              <p className="font-serif text-base mt-0.5 leading-tight">Adjustable Crossbody Strap</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                Wear it two ways — shoulder or hands-free crossbody.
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
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Season Sale · Limited Units</p>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Limited Stock — Selling Fast
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Season Promotion</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            The final units of the Tabby Shoulder 20 in brown are being offered at a special promotional price. Availability is limited and this offer ends once inventory is sold out.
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
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">A quiet-luxury silhouette, refined for every day.</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Cut from softly pebbled leather and finished with the signature brass C closure, the Tabby Shoulder 20 sits perfectly under the arm — structured, elegant, and endlessly versatile.
          </p>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Every rivet, stitch and finish is considered. Wear it on the shoulder or clip on the adjustable strap for a crossbody moment.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Why You'll Love It</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Soft pebbled leather exterior</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Signature brass C closure</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Warm brown / taupe finish</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Two ways to wear — shoulder or crossbody</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Interior zip pocket and hangtag</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Structured yet lightweight everyday size</li>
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
              <span className="text-xs text-muted-foreground">4.9/5 · 2,412 reviews</span>
            </div>
          </div>

          <div className="space-y-6 mt-8">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img src={r.image} alt={`${r.name} with Coach Tabby`} loading="lazy" className="w-full aspect-square sm:aspect-[4/3] object-cover" />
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
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Stock</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Yours Today<br/>— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Adjustable crossbody strap included with every order.</p>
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
              <p className="text-xs font-semibold">Coach Tabby Shoulder 20</p>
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

export default CoachTabbyPage;
