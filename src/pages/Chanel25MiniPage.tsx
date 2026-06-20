import { useState } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, ShoppingBag, Check, Gift, Lock, Sparkles, Package, Heart } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import bagMain from "@/assets/chanel25black/bag-main.png";
import bag1 from "@/assets/chanel25black/bag-1.png";
import bag2 from "@/assets/chanel25black/bag-2.png";
import bag3 from "@/assets/chanel25black/bag-3.png";
import bag4 from "@/assets/chanel25black/bag-4.png";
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

const IMAGES = [bagMain, bag1, bag2, bag3, bag4];



const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "Absolutely in love. The leather is so soft and the chain is stunning —", highlight: "looks identical to the boutique piece." },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "Quality blew me away. Stitching is flawless and the CC closure is perfect —", highlight: "so many compliments already." },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "The free earrings were such a sweet surprise! Whole package felt luxurious —", highlight: "best online purchase this year." },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Shipping was fast and packaging gorgeous. The mini size is so practical —", highlight: "fits phone, cards and lipstick." },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "Cannot believe the price. Heavy hardware, buttery lambskin, chic white piping —", highlight: "feels like a real designer bag." },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "Wore it to brunch and three strangers asked where I got it —", highlight: "instant wardrobe favorite." },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "Longtime collector here and this exceeded my expectations —", highlight: "elegant beyond the price tag." },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "Beautifully wrapped and the dust bag is a lovely touch —", highlight: "my new everyday carry." },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];

const PRICE_USD = 199;
const COMPARE_AT_USD = 6700;

// Fixed regional prices — override conversion rates for these currencies
const REGIONAL_PRICES: Partial<Record<CurrencyCode, number>> = {
  CAD: 289,   // Canada
  EUR: 179,   // Europe
  AUD: 289,   // Oceania
  NZD: 289,   // Oceania
};

// Currencies routed to the localized checkout (Canada, Europe, Oceania).
// All other regions stay on the default USD checkout.
const CHECKOUT_CURRENCIES: CurrencyCode[] = [
  'CAD', // Canada
  'EUR', // Europe
  'AUD', 'NZD', // Oceania
];

const formatLocalized = (amountUsd: number, code: CurrencyCode) => {
  const info = currencies[code];
  const fixedPrice = REGIONAL_PRICES[code];
  let converted: number;
  if (fixedPrice !== undefined) {
    converted = amountUsd * (fixedPrice / PRICE_USD);
    // Round large compare-at prices to nearest 100 for cleaner display
    if (converted > 1000) {
      converted = Math.round(converted / 100) * 100;
    } else {
      converted = Math.round(converted);
    }
  } else {
    converted = amountUsd * info.rate;
  }
  const fixed = converted.toFixed(info.decimals);
  return `${info.symbol}${fixed}`;
};

const faqs = [
  { q: "What materials is the bag made of?", a: "Soft quilted lambskin leather with contrast white piping and polished gold-tone hardware. Fully lined interior." },
  { q: "What are the dimensions?", a: "Mini size: approximately 18 × 18 × 9 cm (7\" × 7\" × 3.5\"). Perfect for everyday essentials." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days, with full tracking." },
  { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
  { q: "Is the free gift really included?", a: "Yes — every order today ships with a complimentary pair of CC Crystal Earrings, while supplies last." },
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

const Chanel25MiniPage = () => {
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const useLocalized = CHECKOUT_CURRENCIES.includes(localeCurrency);
  const displayCurrency: CurrencyCode = useLocalized ? localeCurrency : 'USD';

  const priceLabel = formatLocalized(PRICE_USD, displayCurrency);
  const compareLabel = formatLocalized(COMPARE_AT_USD, displayCurrency);
  const totalLabel = formatLocalized(PRICE_USD * qty, displayCurrency);

  const handleBuy = () => {
    const base = `https://pantharioficialus.com/cart/59638507339857:${qty}?checkout`;
    const url = useLocalized ? `${base}&currency=${displayCurrency}` : base;
    window.location.href = url;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top bar */}
      <div className="bg-foreground text-background text-[10px] sm:text-xs text-center py-2 tracking-[0.2em] uppercase">
        Free Shipping · Free Gift Included Today
      </div>

      <Header hideHomeLink />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL 25 Mini" className="w-full h-full object-contain p-1 sm:p-3" />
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

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">CHANEL · Limited Mini Edition</p>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-5xl mt-2 leading-tight">CHANEL 25 Mini Bag</h1>

          <div className="flex items-center gap-2 mt-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-foreground text-foreground" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">2,847 reviews</span>
          </div>

          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-3xl sm:text-4xl font-semibold">{priceLabel}</span>
            <span className="text-base text-muted-foreground line-through">{compareLabel}</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Tax included · Free worldwide shipping</p>

          {/* Features */}
          <ul className="space-y-1.5 mt-5 text-sm">
            {[
              "100% Quilted Lambskin Leather",
              "Polished Gold-Tone Hardware",
              "Adjustable Interlaced Chain Strap",
              "Signature CC Drawstring Closure",
            ].map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="w-4 h-4 shrink-0" /> {f}
              </li>
            ))}
          </ul>

          {/* Quantity */}
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          {/* Free gift block */}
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

          {/* CTA */}
          <button
            onClick={handleBuy}
            className="mt-5 w-full bg-green-800 text-white py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:bg-green-900 transition flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" /> Buy Now — {totalLabel}
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure checkout · Encrypted payment
          </div>

          {/* Trust */}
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

      {/* What's in the box */}
      <section className="bg-secondary/40 py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Set</p>
            <h2 className="font-serif text-2xl sm:text-3xl mt-2">What's in the Box</h2>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="bg-background rounded-2xl p-3 text-center">
              <div className="aspect-square rounded-xl overflow-hidden bg-secondary/40 mb-2">
                <img src={bag1} alt="Bag" className="w-full h-full object-contain p-2" />
              </div>
              <p className="text-[11px] sm:text-sm font-semibold leading-tight">CHANEL 25 Mini Bag</p>
            </div>
            <div className="bg-background rounded-2xl p-3 text-center">
              <div className="aspect-square rounded-xl overflow-hidden bg-secondary/40 mb-2 flex items-center justify-center">
                <img src={earrings} alt="Earrings" className="w-full h-full object-cover" />
              </div>
              <p className="text-[11px] sm:text-sm font-semibold leading-tight">CC Crystal Earrings <span className="block text-[9px] uppercase tracking-wider text-muted-foreground mt-0.5">Free Gift</span></p>
            </div>
            <div className="bg-background rounded-2xl p-3 text-center">
              <div className="aspect-square rounded-xl overflow-hidden bg-secondary/40 mb-2 flex items-center justify-center">
                <Package className="w-10 h-10 text-foreground/60" />
              </div>
              <p className="text-[11px] sm:text-sm font-semibold leading-tight">Dust Bag & Gift Box</p>
            </div>
          </div>
        </div>
      </section>

      {/* Detail */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl mt-2">Crafted for the Everyday Icon</h2>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Every CHANEL 25 Mini is meticulously assembled in soft lambskin and accented with hand-applied
            white piping. The drawstring opens to reveal a structured interior with a signature interlaced
            chain detail.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 text-left">
            {[
              { icon: Sparkles, label: "Lambskin", v: "Genuine soft leather" },
              { icon: ShieldCheck, label: "Hardware", v: "Gold-tone polished" },
              { icon: Heart, label: "Lining", v: "Fully structured" },
              { icon: Package, label: "Size", v: "18 × 18 × 9 cm" },
            ].map((s) => (
              <div key={s.label} className="bg-secondary/40 rounded-xl p-3">
                <s.icon className="w-4 h-4 mb-2" />
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.label}</p>
                <p className="text-sm font-semibold mt-0.5">{s.v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lifestyle gallery */}
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {PRESS_PHOTOS.map((src, i) => (
            <div key={i} className="aspect-square bg-secondary/30 rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-secondary/40 py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Testimonials</p>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl mt-2">What Our Customers Say</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
            </div>
          </div>

          <div className="space-y-3 mt-6">
            {REVIEWS.map((r, i) => (
              <div
                key={i}
                className="bg-background rounded-2xl border border-border p-3 flex gap-3 items-start"
              >
                <img
                  src={r.image}
                  alt={`${r.name} with CHANEL 25 Mini`}
                  loading="lazy"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold truncate">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <p className="text-amber-500 text-xs tracking-tight mt-0.5">★★★★★</p>
                  <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                    "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shipping & guarantee */}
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

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-2xl sm:text-3xl text-center mb-4">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Mini Edition</p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl mt-2">Yours Today — {priceLabel}</h2>
          <p className="mt-2 text-sm opacity-80">Free CC Crystal Earrings with every order, while supplies last.</p>
          <button
            onClick={handleBuy}
            className="mt-6 w-full sm:w-auto bg-background text-foreground px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" /> Buy Now
          </button>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] opacity-70">
            <Lock className="w-3 h-3" /> Secure encrypted checkout
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Chanel25MiniPage;
