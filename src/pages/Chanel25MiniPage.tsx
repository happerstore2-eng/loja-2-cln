import { useState, useEffect, useRef } from "react";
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

const IMAGES = [bagMain, bag2, bag1, bag4];



const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "I absolutely loved it! The free earrings were gorgeous and matched the bag perfectly. Everything arrived so much faster than I expected here in New York.", highlight: "" },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "The bag is even more beautiful in person. The quality surprised me, and the free gift was such a nice bonus. I'm obsessed!", highlight: "" },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "I wasn't expecting the earrings to be this beautiful. The whole package felt premium from start to finish. Definitely worth it.", highlight: "" },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Shipping was incredibly fast to New York. The bag arrived perfectly packaged and the complimentary earrings were stunning.", highlight: "" },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "Such a beautiful bag for the price. The earrings were a lovely surprise and I've already received so many compliments.", highlight: "" },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "Everything arrived in less than a week. The bag looks amazing and the free earrings made the purchase feel even more special.", highlight: "" },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "I honestly didn't expect it to look this good. The craftsmanship is beautiful and the free earrings were the perfect finishing touch.", highlight: "" },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "The presentation was amazing. Beautiful bag, beautiful earrings, and super fast delivery. I'll definitely order again.", highlight: "" },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];

const PURCHASE_DATA = [
  { name: "Sarah J.", city: "New York, NY" },
  { name: "Emily R.", city: "Los Angeles, CA" },
  { name: "Jessica M.", city: "Chicago, IL" },
  { name: "Amanda K.", city: "Houston, TX" },
  { name: "Rachel T.", city: "Phoenix, AZ" },
  { name: "Lauren B.", city: "Philadelphia, PA" },
  { name: "Megan S.", city: "San Antonio, TX" },
  { name: "Ashley W.", city: "San Diego, CA" },
  { name: "Nicole C.", city: "Dallas, TX" },
  { name: "Stephanie L.", city: "San Jose, CA" },
  { name: "Elizabeth H.", city: "Austin, TX" },
  { name: "Brittany G.", city: "Jacksonville, FL" },
  { name: "Tiffany P.", city: "Fort Worth, TX" },
  { name: "Amber D.", city: "Columbus, OH" },
  { name: "Crystal F.", city: "Charlotte, NC" },
  { name: "Michelle V.", city: "San Francisco, CA" },
  { name: "Kimberly N.", city: "Indianapolis, IN" },
  { name: "Rebecca Z.", city: "Seattle, WA" },
  { name: "Laura Y.", city: "Denver, CO" },
  { name: "Melissa X.", city: "Washington, DC" },
];

const LivePurchaseNotifications = () => {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState<{ name: string; city: string } | null>(null);
  const [stockCount, setStockCount] = useState(20);
  const indexRef = useRef(0);
  const stockRef = useRef(20);

  useEffect(() => {
    const showNotification = () => {
      if (stockRef.current > 3) {
        const data = PURCHASE_DATA[indexRef.current % PURCHASE_DATA.length];
        setCurrent(data);
        setVisible(true);
        stockRef.current = Math.max(3, stockRef.current - 1);
        setStockCount(stockRef.current);
        indexRef.current += 1;

        setTimeout(() => setVisible(false), 4000);
      }
    };

    const firstTimer = setTimeout(showNotification, 3000);
    const intervalTimer = setInterval(() => {
      showNotification();
    }, 120000);

    return () => {
      clearTimeout(firstTimer);
      clearInterval(intervalTimer);
    };
  }, []);

  return (
    <>
      {visible && current && (
        <div className="fixed bottom-4 left-4 z-50 animate-in slide-in-from-left fade-in duration-500">
          <div className="bg-background border border-border shadow-lg rounded-xl p-3 flex items-center gap-3 max-w-[280px]">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 text-green-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold truncate">{current.name}</p>
              <p className="text-xs text-muted-foreground truncate">{current.city}</p>
              <p className="text-[10px] text-green-600 font-medium mt-0.5">just purchased this bag</p>
            </div>
            <button onClick={() => setVisible(false)} className="text-muted-foreground hover:text-foreground shrink-0 text-xs">✕</button>
          </div>
        </div>
      )}
      <div className="mt-3 text-center">
        <p className="text-xs text-red-600 font-semibold">
          Only {stockCount} pieces left in stock
        </p>
      </div>
    </>
  );
};

const PRICE_USD = 250;
const COMPARE_AT_USD = 850;

const LUXURY_BRANDS = [
  "CHANEL", "GUCCI", "LOUIS VUITTON", "PRADA", "DIOR", "HERMÈS", "FENDI", "CELINE", "SAINT LAURENT", "BOTTEGA VENETA", "VALENTINO", "BALENCIAGA",
];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Absolutely flawless. The stitching, the chain, the weight in your hand — it feels like the real thing. I've owned designer bags and this holds up beautifully." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at this price point, but I'm genuinely stunned. The lambskin is buttery soft and the gold hardware doesn't look cheap at all." },
  { name: "Grace M.", time: "4 days ago", text: "Got so many compliments at brunch. Three people asked where I got it. I just smiled. Worth every penny and then some." },
  { name: "Lily F.", time: "6 days ago", text: "Customer service was amazing when I had a shipping question. The bag itself? Even better than the photos. Obsessed." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase I've made all year. Looks identical to the one my friend paid thousands for. Highly recommend." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was so luxurious — felt like a real boutique experience. The earrings were a beautiful unexpected bonus." },
  { name: "Madison E.", time: "2 weeks ago", text: "I carry this every single day. It goes with everything and holds more than you'd expect for a mini." },
  { name: "Aria S.", time: "2 weeks ago", text: "The quality genuinely shocked me. I keep checking it for flaws and finding none. Such a treasure." },
  { name: "Chloe N.", time: "3 weeks ago", text: "Five stars isn't enough. Five stars and a standing ovation. The most-used bag in my closet now." },
  { name: "Stella K.", time: "3 weeks ago", text: "Bought one for me and one for my sister. We're both completely in love. Shipping was lightning fast." },
  { name: "Ruby V.", time: "1 month ago", text: "I get stopped on the street. Strangers want to know where it's from. Best-kept secret in fashion right now." },
  { name: "Penelope J.", time: "1 month ago", text: "The mini size is perfect — fits my phone, lipstick, cards, keys. Looks tiny, carries the world." },
];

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
  const [showStickyCta, setShowStickyCta] = useState(false);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const useLocalized = CHECKOUT_CURRENCIES.includes(localeCurrency);
  const displayCurrency: CurrencyCode = useLocalized ? localeCurrency : 'USD';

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
  const compareLabel = formatLocalized(COMPARE_AT_USD, displayCurrency);
  const totalLabel = formatLocalized(PRICE_USD * qty, displayCurrency);

  const handleBuy = () => {
    const base = `https://pantharioficialus.com/cart/59638507339857:${qty}?checkout`;
    const url = useLocalized ? `${base}&currency=${displayCurrency}` : base;
    window.location.href = url;
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top marquee bar */}
      <div className="bg-muted text-foreground overflow-hidden py-2 relative">
        <div className="flex animate-scroll-gallery whitespace-nowrap" style={{ width: 'max-content' }}>
          {Array.from({ length: 4 }).map((_, groupIdx) => (
            <div key={groupIdx} className="flex items-center gap-8 sm:gap-12 px-4 sm:px-6">
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">Free Shipping USA</span>
              <span className="w-1 h-1 rounded-full bg-foreground/30 shrink-0" />
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">Free Gift Included Today</span>
              <span className="w-1 h-1 rounded-full bg-foreground/30 shrink-0" />
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">1:1 Top Quality</span>
              <span className="w-1 h-1 rounded-full bg-foreground/30 shrink-0" />
              <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-medium">30-Day Free Returns</span>
              <span className="w-1 h-1 rounded-full bg-foreground/30 shrink-0" />
            </div>
          ))}
        </div>
      </div>

      <Header hideHomeLink showCart={false} showSearch={false} showWishlist={false} showTrackOrder={false} variant="light" />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="aspect-square bg-secondary/30 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL 25 Mini" className="w-full h-full object-contain p-1 sm:p-3" />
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

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">CHANEL · 1:1 Top Quality</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">CHANEL 25 Mini Bag</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">The icon, reimagined. Lambskin, gold hardware, timeless silhouette.</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{compareLabel}</span>
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold bg-foreground text-background px-2 py-1 rounded-full">-{Math.round(((COMPARE_AT_USD - PRICE_USD) / COMPARE_AT_USD) * 100)}%</span>
          </div>
          <p className="text-xs text-muted-foreground mt-1">Free Local Shipping USA</p>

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
            <Lock className="w-4 h-4" /> SECURE CHECKOUT — {totalLabel}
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


      {/* Detail */}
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
            <div className="mt-2">
              <LivePurchaseNotifications />
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Collection Change Promotion</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            To make room for our upcoming collection, the final units of this model are being offered at a special promotional price. Availability is limited and this offer ends once the remaining inventory is sold out.
          </p>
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

      {/* Luxury brands marquee */}
      <section className="border-y border-border bg-secondary/30 py-8 overflow-hidden">
        <p className="text-center text-[10px] uppercase tracking-[0.3em] font-bold text-muted-foreground mb-5">
          Among the world's most coveted houses
        </p>
        <div className="relative w-full overflow-hidden">
          <div className="flex items-center gap-10 sm:gap-16 animate-scroll-brands whitespace-nowrap" style={{ width: `${LUXURY_BRANDS.length * 2 * 200}px` }}>
            {[...LUXURY_BRANDS, ...LUXURY_BRANDS].map((b, i) => (
              <span key={i} className="font-serif text-2xl sm:text-3xl lg:text-4xl tracking-[0.25em] text-foreground/70">
                {b}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Detail */}
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Crafted for the Everyday Icon</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            For the woman who knows quiet luxury speaks louder. The CHANEL 25 Mini fuses heritage silhouette with everyday wearability — soft lambskin, refined white piping, and that unmistakable chain. From morning coffee to evening cocktails, it moves with you.
          </p>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Every detail, hand-finished. Every stitch, intentional. Carry the statement.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Why You'll Love It</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Soft premium lambskin construction</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Elegant white piping accents</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Signature chain detailing</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Spacious and organized interior</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Timeless design for everyday wear</li>
          </ul>
        </div>
      </section>

      {/* Photo Reviews — big image style */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Photos</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
            </div>
          </div>

          <div className="space-y-6 mt-8">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img
                  src={r.image}
                  alt={`${r.name} with CHANEL 25 Mini`}
                  loading="lazy"
                  className="w-full aspect-square sm:aspect-[4/3] object-cover"
                />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                    <span className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">
                    "{r.text}{r.highlight ? ` ${r.highlight}` : ''}"
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Text-only reviews */}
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
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">1:1 Top Quality</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Yours Today<br/>— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Free CC Crystal Earrings with every order, while supplies last.</p>
          <p className="mt-1 text-sm opacity-60 line-through">Was {compareLabel}</p>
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

      {/* Sticky bottom CTA */}
      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">CHANEL 25 Mini Bag</p>
              <p className="text-xs text-muted-foreground">{priceLabel} <span className="line-through text-muted-foreground/60">{compareLabel}</span></p>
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

      <Footer />
    </div>
  );
};

export default Chanel25MiniPage;
