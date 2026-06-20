import { useState, useEffect, useRef } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, ShoppingBag, Lock } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import img1 from "@/assets/chanel-sneakers/new-1.png.asset.json";
import img2 from "@/assets/chanel-sneakers/new-2.png.asset.json";
import img3 from "@/assets/chanel-sneakers/new-3.png.asset.json";
import review1 from "@/assets/chanel-sneakers/review-1.png.asset.json";
import review2 from "@/assets/chanel-sneakers/review-2.png.asset.json";
import review3 from "@/assets/chanel-sneakers/review-3.png.asset.json";
import review4 from "@/assets/chanel-sneakers/review-4.png.asset.json";
import review5 from "@/assets/chanel-sneakers/review-5.png.asset.json";
import review6 from "@/assets/chanel-sneakers/review-6.png.asset.json";

const IMAGES = [img1.url, img2.url, img3.url];
const GALLERY = [img1.url, img2.url, img3.url];

const SIZES = ["US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 13"];

const REVIEWS = [
  { name: "Camille D.", time: "3 days ago", text: "These sneakers are absolutely stunning. The silver leather shines beautifully and they're so comfortable for walking all day.", image: review1.url },
  { name: "Sophia M.", time: "5 days ago", text: "Best sneakers I've ever owned. The CC logo, the mesh and the stitching are flawless. Got tons of compliments already.", image: review2.url },
  { name: "Olivia K.", time: "1 week ago", text: "The sneakers fit true to size. Super lightweight and the silver/white combo goes with every outfit.", image: review3.url },
  { name: "Isabella T.", time: "1 week ago", text: "The sneakers arrived incredibly fast and packaged like a luxury item. Honestly indistinguishable from the boutique pair.", image: review4.url },
  { name: "Emma R.", time: "2 weeks ago", text: "I'm obsessed with these sneakers. The metallic silver is iridescent in the light and the mesh upper feels premium.", image: review5.url },
  { name: "Charlotte W.", time: "3 weeks ago", text: "Best sneaker purchase of the year. Comfortable from day one — no break-in needed.", image: review6.url },
];

const PURCHASE_DATA = [
  { name: "Sarah J.", city: "New York, NY" },
  { name: "Emily R.", city: "Los Angeles, CA" },
  { name: "Jessica M.", city: "Chicago, IL" },
  { name: "Amanda K.", city: "Houston, TX" },
  { name: "Rachel T.", city: "Phoenix, AZ" },
  { name: "Lauren B.", city: "Philadelphia, PA" },
  { name: "Megan S.", city: "Miami, FL" },
  { name: "Ashley W.", city: "San Diego, CA" },
  { name: "Nicole C.", city: "Dallas, TX" },
  { name: "Stephanie L.", city: "San Jose, CA" },
];

const LivePurchaseNotifications = () => {
  const [visible, setVisible] = useState(false);
  const [current, setCurrent] = useState<{ name: string; city: string } | null>(null);
  const [stockCount, setStockCount] = useState(18);
  const indexRef = useRef(0);
  const stockRef = useRef(18);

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
    const intervalTimer = setInterval(showNotification, 120000);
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
              <p className="text-[10px] text-green-600 font-medium mt-0.5">just purchased these sneakers</p>
            </div>
            <button onClick={() => setVisible(false)} className="text-muted-foreground hover:text-foreground shrink-0 text-xs">✕</button>
          </div>
        </div>
      )}
      <div className="mt-3 text-center">
        <p className="text-xs text-red-600 font-semibold">
          Only {stockCount} pairs left in stock
        </p>
      </div>
    </>
  );
};

const PRICE_USD = 140;

const REGIONAL_PRICES: Partial<Record<CurrencyCode, number>> = {
  CAD: 189,
  EUR: 129,
  AUD: 209,
  NZD: 219,
};

const CHECKOUT_CURRENCIES: CurrencyCode[] = ['CAD', 'EUR', 'AUD', 'NZD'];

const formatLocalized = (amountUsd: number, code: CurrencyCode) => {
  const info = currencies[code];
  const fixedPrice = REGIONAL_PRICES[code];
  let converted: number;
  if (fixedPrice !== undefined) {
    converted = amountUsd * (fixedPrice / PRICE_USD);
    converted = Math.round(converted);
  } else {
    converted = amountUsd * info.rate;
  }
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
};

const faqs = [
  { q: "What materials are the sneakers made of?", a: "Premium fabric mesh upper with laminated metallic silver lambskin leather overlays. Rubber outsole for durability and grip." },
  { q: "How do they fit?", a: "True to size. If you're between sizes or have wider feet, we recommend going up half a size." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days with full tracking." },
  { q: "What is your return policy?", a: "Free 30-day returns. If they don't fit perfectly, send them back for a full refund." },
  { q: "Is this 1:1 quality?", a: "Yes — every detail is replicated from the original: the laminated silver leather, the embossed CC logo, the wave midsole, the heel branding and the diamond-pattern emboss." },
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

const ChanelSneakersPage = () => {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const useLocalized = CHECKOUT_CURRENCIES.includes(localeCurrency);
  const displayCurrency: CurrencyCode = useLocalized ? localeCurrency : 'USD';
  const addItem = useCartStore((s) => s.addItem);

  const priceLabel = formatLocalized(PRICE_USD, displayCurrency);
  const totalLabel = formatLocalized(PRICE_USD * qty, displayCurrency);

  const handleAddToCart = async () => {
    if (!size) {
      toast.error("Select a size", { position: "top-center" });
      const el = document.getElementById("size-selector");
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setLoading(true);

    const normalizedSize = size.replace(/^US\s*/i, '').trim();
    const product = {
      node: {
        id: "gid://external/chanel-sneakers",
        title: "CHANEL Sneakers — Fabric & Laminated White & Silver",
        description: "Premium fabric mesh upper with laminated metallic silver lambskin leather overlays.",
        handle: "chanel-sneakers",
        vendor: "CHANEL",
        productType: "Sneakers",
        tags: ["chanel", "sneakers"],
        priceRange: { minVariantPrice: { amount: String(PRICE_USD), currencyCode: "USD" } },
        images: { edges: IMAGES.map(url => ({ node: { url, altText: "CHANEL Sneakers" } })) },
        variants: {
          edges: [{
            node: {
              id: "gid://shopify/ProductVariant/59638507339857",
              title: normalizedSize,
              price: { amount: String(PRICE_USD), currencyCode: "USD" },
              compareAtPrice: { amount: String(PRICE_USD * 1.45), currencyCode: "USD" },
              availableForSale: true,
              selectedOptions: [{ name: "Size", value: normalizedSize }],
            },
          }],
        },
        options: [{ name: "Size", values: SIZES }],
      },
    };

    await addItem({
      product,
      variantId: `gid://shopify/ProductVariant/59638507339857::${normalizedSize}`,
      variantTitle: normalizedSize,
      price: { amount: String(PRICE_USD), currencyCode: "USD" },
      quantity: qty,
      selectedOptions: [{ name: "Size", value: normalizedSize }],
      isExternalProduct: true,
      checkoutVariantId: "gid://shopify/ProductVariant/59638507339857",
    });
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-foreground text-background text-[10px] sm:text-xs text-center py-2 tracking-[0.2em] uppercase">
        Free Shipping · 1:1 Top Quality · Limited Stock
      </div>

      <Header hideHomeLink />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-[#f5f3ee] rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL Sneakers Fabric & Laminated White & Silver" className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-[#f5f3ee] ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">CHANEL · 1:1 Top Quality</p>
          <h1 className="font-serif text-2xl sm:text-3xl lg:text-5xl mt-2 leading-tight">
            CHANEL Sneakers — Fabric & Laminated White & Silver
          </h1>

          <div className="flex items-center gap-2 mt-2">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-foreground text-foreground" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">1,284 reviews</span>
          </div>

          <div className="flex items-baseline gap-2 mt-4">
            <span className="text-3xl sm:text-4xl font-semibold">{priceLabel}</span>
          </div>

          {/* Size selector */}
          <div id="size-selector" className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider font-semibold">Select Size</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider">US sizing</span>
            </div>
            <div className="grid grid-cols-4 gap-2 mt-3">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSize(s)}
                  className={`py-2.5 rounded-full border text-xs font-medium transition ${
                    size === s ? "bg-foreground text-background border-foreground" : "border-border hover:border-foreground"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-5 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={loading}
            className="mt-5 w-full bg-green-800 text-white py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:bg-green-900 transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <ShoppingBag className="w-4 h-4" /> {loading ? "Adding..." : `Add to Cart — ${totalLabel}`}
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
              <p className="text-[10px] uppercase tracking-wider">1:1 Top Quality</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stock + Promo */}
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
            To make room for our upcoming collection, the final pairs of this model are being offered at a special promotional price. Availability is limited and this offer ends once the remaining inventory is sold out.
          </p>
        </div>
      </section>

      {/* Lifestyle gallery */}
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {GALLERY.map((src, i) => (
            <div key={i} className="aspect-square bg-[#f5f3ee] rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-contain p-2" />
            </div>
          ))}
        </div>
      </section>

      {/* Detail */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h3 className="font-serif text-xl sm:text-2xl lg:text-3xl mt-2">Crafted for the Modern Icon</h3>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Designed for women who blend sport and sophistication, these sneakers fuse a breathable white fabric mesh upper with laminated metallic silver leather overlays. The embossed CC logo, sculpted wave midsole and signature heel branding give the sneaker an unmistakable silhouette that elevates every outfit.
          </p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Lightweight, cushioned and built for all-day wear — a versatile sneaker that takes you from city streets to evenings out.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Why You'll Love Them</p>
          <ul className="mt-4 space-y-2 text-sm text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Breathable fabric mesh upper</li>
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Laminated metallic silver lambskin overlays</li>
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Embossed CC logo and signature heel branding</li>
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Sculpted wave midsole for comfort</li>
            <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Durable rubber outsole with grip</li>
          </ul>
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
              <span className="text-xs text-muted-foreground">4.9/5 · 1,284 reviews</span>
            </div>
          </div>

          <div className="space-y-4 mt-6">
            {REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl border border-border p-4">
                <div className="grid sm:grid-cols-[120px_1fr] gap-4 items-start">
                  <div className="aspect-[4/5] rounded-xl overflow-hidden bg-secondary">
                    <img src={r.image} alt={`${r.name} showing the CHANEL sneakers`} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold">{r.name}</p>
                      <span className="text-[10px] text-muted-foreground">{r.time}</span>
                    </div>
                    <p className="text-amber-500 text-xs tracking-tight mt-0.5">★★★★★</p>
                    <p className="text-xs text-muted-foreground leading-relaxed mt-1">"{r.text}"</p>
                  </div>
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
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Wrong fit? Send them back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every pair inspected before shipping." },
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
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">1:1 Top Quality</p>
          <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl mt-2">Yours Today — {priceLabel}</h2>
          <p className="mt-2 text-sm opacity-80">Limited pairs available at this promotional price.</p>
          <button
            onClick={handleAddToCart}
            disabled={loading}
            className="mt-6 w-full sm:w-auto bg-background text-foreground px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <ShoppingBag className="w-4 h-4" /> {loading ? "Adding..." : "Add to Cart"}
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

export default ChanelSneakersPage;
