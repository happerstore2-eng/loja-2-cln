import { useState } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, ShoppingBag, Lock, Check, X, Sparkles, Sun, Heart } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import img1 from "@/assets/revyve/main-1.png.asset.json";
import img2 from "@/assets/revyve/main-2.png.asset.json";
import img3 from "@/assets/revyve/main-3.png.asset.json";
import img4 from "@/assets/revyve/main-4.png.asset.json";
import img5 from "@/assets/revyve/main-5.png.asset.json";
import img6 from "@/assets/revyve/main-6.png.asset.json";

import rev1 from "@/assets/revyve/review-1.png.asset.json";
import rev2 from "@/assets/revyve/review-2.png.asset.json";
import rev3 from "@/assets/revyve/review-3.png.asset.json";
import rev4 from "@/assets/revyve/review-4.png.asset.json";
import rev5 from "@/assets/revyve/review-5.png.asset.json";
import rev6 from "@/assets/revyve/review-6.png.asset.json";
import serumImg from "@/assets/revyve/serum.png.asset.json";

const hero = img1;
const IMAGES = [img1.url, img2.url, img3.url, img4.url, img5.url, img6.url];

const VIDEO_1 = "https://tryspectrumlabs.com/cdn/shop/videos/c/vp/a8cb78e2c2984e65a7df552844756110/a8cb78e2c2984e65a7df552844756110.HD-1080p-7.2Mbps-82531504.mp4?v=0";
const VIDEO_2 = "https://tryspectrumlabs.com/cdn/shop/videos/c/vp/bab37155e9d14b9281c34c0e3474a1ec/bab37155e9d14b9281c34c0e3474a1ec.HD-1080p-7.2Mbps-82530985.mp4?v=0";

const CAP_PRICE = 89;
const SERUM_PRICE = 29;
const BUNDLE_PRICE = CAP_PRICE + SERUM_PRICE;

// Checkout variant IDs (replace with your store's once available)
const CAP_VARIANT_ID = "52265345155353";
const SERUM_VARIANT_ID = "52265345155354";

const MARQUEE = ["Red light therapy", "Lightweight comfort", "Daily wear design"];
const MARQUEE_2 = ["Gentle light", "Everyday wear", "Hair care support"];

const REVIEWS = [
  { name: "Ricardo M.", title: "Worth It", days: "Day 1 → Day 90", text: "Honestly, I just throw it on for about 20 minutes while I'm chilling watching TV. That's it. After a few months, I started noticing real changes, and now my hair actually looks full again.", image: rev1.url },
  { name: "Mark T.", title: "Didn't Expect This", days: "Day 1 → Day 40", text: "I was honestly skeptical at first. I've tried a bunch of stuff before and nothing really stuck. But after using it consistently, I started noticing less shedding and my hair looking thicker.", image: rev2.url },
  { name: "Ben R.", title: "Super Easy", days: "Day 1 → Day 82", text: "I use it while I'm relaxing at night, usually just watching TV or scrolling on my phone. It's become part of my routine without even thinking about it. A few months in, I could actually see the difference especially around my hairline.", image: rev3.url },
  { name: "Marcus J.", title: "Real Difference", days: "Day 1 → Day 90", text: "I've been using it consistently and the change in density is unreal. My barber even noticed and asked what I was doing differently.", image: rev4.url },
  { name: "Sarah L.", title: "My Part Filled In", days: "Day 1 → Day 90", text: "I noticed my part getting wider over the past year and started panicking. After 3 months with the cap, it's visibly filled in. So relieved.", image: rev5.url },
  { name: "Emily K.", title: "Worth Every Penny", days: "Day 1 → Day 90", text: "Was losing hair after pregnancy and nothing worked. This cap was the only thing that actually helped me regain density on the crown.", image: rev6.url },
];

const COMPARISONS = [
  { feature: "Distributed laser coverage", us: true, them: false },
  { feature: "Lightweight, comfortable fit", us: true, them: false },
  { feature: "Made for daily hair care use", us: true, them: false },
  { feature: "Hands-free cap design", us: true, them: false },
  { feature: "Bulky helmet style", us: false, them: true },
];

const FEATURES = [
  { icon: Heart, t: "Hands-free comfort", d: "Enjoy a cap-style design that sits comfortably while you go about your day." },
  { icon: Sun, t: "Targeted scalp coverage", d: "Distributed laser light is designed to reach the scalp evenly for consistent support." },
  { icon: Sparkles, t: "Easy daily use", d: "Lightweight and simple to wear, making it easy to stay consistent with your routine." },
  { icon: ShieldCheck, t: "For men and women", d: "Designed for users looking for a practical red light therapy solution for hair growth support." },
];

const RESULTS = [
  { pct: "87%", text: "Customers love how easy it is to stay consistent with the Laser Cap." },
  { pct: "90%", text: "Many users appreciate the comfortable fit and simple daily routine." },
  { pct: "92%", text: "Noticed that this product has significantly improved their life." },
];

const faqs = [
  { q: "How often should I use the Red Light Cap?", a: "For best results, wear the cap for around 20 minutes per day. Consistency is key — most users notice changes after a few months of daily use." },
  { q: "Is it safe for daily use?", a: "Yes. The cap uses gentle red light therapy designed for safe, daily wear. There's no heat, no UV, and no discomfort." },
  { q: "Will it work for me?", a: "The cap is designed for both men and women looking to support hair growth. Results vary, but most users report visible improvements within 3–6 months of consistent use." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days with full tracking." },
  { q: "What is your return policy?", a: "30-day satisfaction guarantee. If it doesn't work for you, return it for a full refund." },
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

const Marquee = ({ items }: { items: string[] }) => (
  <div className="overflow-hidden bg-foreground text-background py-3">
    <div className="flex gap-8 animate-[scroll_30s_linear_infinite] whitespace-nowrap">
      {Array.from({ length: 8 }).flatMap((_, i) => items.map((t, j) => (
        <span key={`${i}-${j}`} className="text-xs uppercase tracking-[0.3em] inline-flex items-center gap-8">
          {t}<span className="opacity-40">●</span>
        </span>
      )))}
    </div>
  </div>
);

const RevyvePage = () => {
  const [active, setActive] = useState(0);
  const [bundle, setBundle] = useState(false);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const unitPrice = bundle ? BUNDLE_PRICE : CAP_PRICE;
  const total = unitPrice * qty;

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      // Cap
      const capGid = `gid://shopify/ProductVariant/${CAP_VARIANT_ID}`;
      await addItem({
        product: {
          node: {
            id: "gid://external/revyve-cap",
            title: "Revyve — Red Light Laser Cap",
            description: "Red light therapy cap for hair growth support.",
            handle: "revyve-red-light-cap",
            vendor: "Revyve",
            productType: "Hair Care",
            tags: ["red-light", "hair"],
            priceRange: { minVariantPrice: { amount: String(CAP_PRICE), currencyCode: "USD" } },
            images: { edges: IMAGES.map(url => ({ node: { url, altText: "Revyve Red Light Cap" } })) },
            variants: { edges: [{ node: { id: capGid, title: "Default", price: { amount: String(CAP_PRICE), currencyCode: "USD" }, availableForSale: true, selectedOptions: [] } }] },
            options: [],
          },
        } as any,
        variantId: capGid,
        variantTitle: "Default",
        price: { amount: String(CAP_PRICE), currencyCode: "USD" },
        quantity: qty,
        selectedOptions: [],
        isExternalProduct: true,
        checkoutVariantId: capGid,
      });

      if (bundle) {
        const serumGid = `gid://shopify/ProductVariant/${SERUM_VARIANT_ID}`;
        await addItem({
          product: {
            node: {
              id: "gid://external/revyve-serum",
              title: "Botanical Hair Support Serum",
              description: "Botanical serum to complement your hair growth routine.",
              handle: "revyve-serum",
              vendor: "Revyve",
              productType: "Hair Care",
              tags: ["serum", "hair"],
              priceRange: { minVariantPrice: { amount: String(SERUM_PRICE), currencyCode: "USD" } },
              images: { edges: [] },
              variants: { edges: [{ node: { id: serumGid, title: "Default", price: { amount: String(SERUM_PRICE), currencyCode: "USD" }, availableForSale: true, selectedOptions: [] } }] },
              options: [],
            },
          } as any,
          variantId: serumGid,
          variantTitle: "Default",
          price: { amount: String(SERUM_PRICE), currencyCode: "USD" },
          quantity: qty,
          selectedOptions: [],
          isExternalProduct: true,
          checkoutVariantId: serumGid,
        });
      }
    } catch (e) {
      toast.error("Failed to add to cart");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <style>{`@keyframes scroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>

      <div className="bg-foreground text-background text-[10px] sm:text-xs text-center py-2 tracking-[0.2em] uppercase">
        Free Shipping · 30-Day Guarantee · Limited Stock
      </div>
      <Header hideHomeLink />

      {/* Hero */}
      <section className="relative bg-gradient-to-b from-zinc-950 to-zinc-900 text-white">
        <div className="container mx-auto px-4 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-red-400">Red Light Therapy</p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mt-3 leading-[1.05]">Upgrade your hair care routine</h1>
            <p className="mt-5 text-white/80 leading-relaxed max-w-md">
              Discover our Red Light Laser Cap, a lightweight red light therapy device designed to help promote hair growth for men and women. Comfortable, easy to wear, and made for daily use.
            </p>
            <a href="#buy" className="mt-7 inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 transition px-7 py-4 rounded-full uppercase tracking-[0.2em] text-xs font-semibold">
              <ShoppingBag className="w-4 h-4" /> Shop now
            </a>
          </div>
          <div className="aspect-square rounded-3xl overflow-hidden bg-zinc-900">
            <img src={hero.url} alt="Revyve Red Light Cap" className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      {/* Product / buy */}
      <section id="buy" className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 grid lg:grid-cols-2 gap-8 lg:gap-16">
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden bg-secondary/40">
            <img src={IMAGES[active]} alt="Revyve Red Light Cap" className="w-full h-full object-cover" />
          </div>
          <div className="grid grid-cols-6 gap-2 mt-2">
            {IMAGES.map((src, i) => (
              <button key={i} onClick={() => setActive(i)} className={`aspect-square rounded-lg overflow-hidden border-2 ${active === i ? "border-foreground" : "border-transparent"}`}>
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-red-600">Revyve · Best Seller</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2 leading-tight">Red Light Laser Cap</h2>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}</div>
            <span className="text-xs text-muted-foreground">2,418 reviews</span>
          </div>
          <div className="flex items-baseline gap-3 mt-4">
            <span className="text-4xl font-bold">${unitPrice}</span>
            <span className="text-lg text-muted-foreground line-through">${Math.round(unitPrice * 1.45)}</span>
            <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">SAVE 30%</span>
          </div>

          {/* Bundle selector */}
          <div className="mt-6 space-y-3">
            <p className="text-xs uppercase tracking-wider font-semibold">Choose your kit</p>
            <button onClick={() => setBundle(false)} className={`w-full text-left rounded-2xl border-2 p-4 transition ${!bundle ? "border-red-600 bg-red-50/50" : "border-border"}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">Red Light Cap</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Just the cap — start your routine</p>
                </div>
                <span className="font-bold">${CAP_PRICE}</span>
              </div>
            </button>
            <button onClick={() => setBundle(true)} className={`w-full text-left rounded-2xl border-2 p-4 transition relative ${bundle ? "border-red-600 bg-red-50/50" : "border-border"}`}>
              <span className="absolute -top-2 right-3 bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Best Value</span>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">Cap + Botanical Hair Serum</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Complete hair support routine</p>
                </div>
                <div className="text-right">
                  <span className="font-bold">${BUNDLE_PRICE}</span>
                  <p className="text-[10px] text-muted-foreground">+${SERUM_PRICE} serum</p>
                </div>
              </div>
            </button>
          </div>

          <div className="mt-5 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <button onClick={handleAddToCart} disabled={loading} className="mt-5 w-full bg-red-600 text-white py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:bg-red-700 transition flex items-center justify-center gap-2 disabled:opacity-60">
            <ShoppingBag className="w-4 h-4" /> {loading ? "Adding..." : `Add to Cart — $${total}`}
          </button>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure checkout · Encrypted payment
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center"><Truck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Free Shipping</p></div>
            <div className="text-center"><RotateCcw className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">30-Day Returns</p></div>
            <div className="text-center"><ShieldCheck className="w-4 h-4 mx-auto mb-1" /><p className="text-[10px] uppercase tracking-wider">Quality Guarantee</p></div>
          </div>
        </div>
      </section>

      <Marquee items={MARQUEE} />

      {/* Simple daily use */}
      <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
        <div className="aspect-video rounded-2xl overflow-hidden bg-black order-2 lg:order-1">
          <video src={VIDEO_1} autoPlay muted loop playsInline className="w-full h-full object-cover" />
        </div>
        <div className="order-1 lg:order-2">
          <p className="text-[10px] uppercase tracking-[0.3em] text-red-600">Effortless</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2">Simple Daily Use</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Just put it on and go. Our Red Light Therapy Cap is designed to be lightweight, breathable, and comfortable enough to wear every day without thinking twice. It fits easily into your routine — whether you're relaxing, working, or watching TV. No complicated setup, no extra steps — just a simple, consistent way to stay on track.
          </p>
        </div>
      </section>

      {/* It actually works */}
      <section className="bg-zinc-950 text-white py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-red-400">Real results</p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2">It Actually Works</h2>
            <p className="mt-4 text-white/80 leading-relaxed">
              Designed to deliver consistent red light therapy, this cap helps support stronger, fuller-looking hair over time. With regular use, many users notice less shedding and visible improvements in thickness and overall appearance. It's not about overnight change — it's about steady, real progress you can actually see.
            </p>
          </div>
          <div className="aspect-video rounded-2xl overflow-hidden bg-black">
            <video src={VIDEO_2} autoPlay muted loop playsInline className="w-full h-full object-cover" />
          </div>
        </div>
      </section>

      <Marquee items={MARQUEE} />

      {/* Comparison */}
      <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20 max-w-3xl">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-red-600">Comparison</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2">Why Revyve Stands Out</h2>
          <p className="mt-3 text-sm text-muted-foreground">More comfortable fit, targeted scalp coverage, and a design built for consistent daily use.</p>
        </div>
        <div className="mt-8 border border-border rounded-2xl overflow-hidden">
          <div className="grid grid-cols-3 bg-secondary/60 text-xs uppercase tracking-wider font-bold py-3 px-4">
            <span>Feature</span>
            <span className="text-center text-red-600">Revyve</span>
            <span className="text-center text-muted-foreground">Others</span>
          </div>
          {COMPARISONS.map((c) => (
            <div key={c.feature} className="grid grid-cols-3 py-4 px-4 border-t border-border items-center">
              <span className="text-sm">{c.feature}</span>
              <span className="flex justify-center">{c.us ? <Check className="w-5 h-5 text-red-600" /> : <X className="w-5 h-5 text-muted-foreground" />}</span>
              <span className="flex justify-center">{c.them ? <Check className="w-5 h-5 text-muted-foreground" /> : <X className="w-5 h-5 text-muted-foreground" />}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-5xl">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl font-bold">Built for Daily Hair Care</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {FEATURES.map((f) => (
              <div key={f.t} className="bg-background rounded-2xl p-5 text-center">
                <div className="w-10 h-10 mx-auto rounded-full bg-red-50 flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-red-600" />
                </div>
                <p className="font-semibold text-sm mt-3">{f.t}</p>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Marquee items={MARQUEE_2} />

      {/* Results */}
      <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20 max-w-5xl">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-red-600">Results</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2">The Numbers Speak</h2>
        </div>
        <div className="grid sm:grid-cols-3 gap-6 mt-10">
          {RESULTS.map((r) => (
            <div key={r.pct} className="text-center">
              <p className="text-6xl font-bold text-red-600">{r.pct}</p>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-red-600">Testimonials</p>
            <h2 className="text-3xl sm:text-4xl font-bold mt-2">Loved by Thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}</div>
              <span className="text-xs text-muted-foreground">4.9/5 · 2,418 reviews</span>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {REVIEWS.map((r) => (
              <div key={r.name} className="bg-background rounded-2xl border border-border overflow-hidden flex flex-col">
                <div className="aspect-square bg-secondary">
                  <img src={r.image} alt={`${r.name} before and after`} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between">
                    <p className="text-amber-500 text-sm">★★★★★</p>
                    <p className="text-[10px] uppercase tracking-wider text-red-600 font-semibold">{r.days}</p>
                  </div>
                  <p className="font-bold text-sm mt-2">{r.title}</p>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed flex-1">"{r.text}"</p>
                  <p className="text-xs font-semibold mt-3">— {r.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 py-12 max-w-2xl">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-4">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-red-600 text-white py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-80">Limited Stock</p>
          <h2 className="text-3xl sm:text-4xl font-bold mt-2">Start Today — ${CAP_PRICE}</h2>
          <p className="mt-2 text-sm opacity-90">Hair care that actually fits into your day.</p>
          <a href="#buy" className="mt-6 inline-flex items-center gap-2 bg-white text-red-600 px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs font-semibold hover:opacity-90 transition">
            <ShoppingBag className="w-4 h-4" /> Get Yours
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RevyvePage;
