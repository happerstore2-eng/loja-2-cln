import { useState, useEffect } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, Volume2, BatteryFull, Droplets, Bluetooth, Mail, CreditCard, ArrowUp } from "lucide-react";
import logoWhite from "@/assets/logo-white.png";
import { Button } from "@/components/ui/button";
import { useLocaleStore, currencyCountry } from "@/stores/localeStore";
import { buildConfiguredLuxuryCheckoutUrl, JBL_COLOR_PRODUCT_KEYS } from "@/lib/luxuryCheckout";
import { currencies, type CurrencyCode } from "@/lib/currency";
import { useLocalShippingLabel } from "@/components/LocalShippingLabel";
import { navigateSameTab } from "@/lib/navigateSameTab";
import blue1 from "@/assets/jbl/blue-1.jpg";
import blue2 from "@/assets/jbl/blue-2.jpg";
import blue3 from "@/assets/jbl/blue-3.jpg";
import blue4 from "@/assets/jbl/blue-4.jpg";
import blue5 from "@/assets/jbl/blue-5.jpg";
import black1 from "@/assets/jbl/black-1.jpg";
import white1 from "@/assets/jbl/white-1.jpg";
import jblPool from "@/assets/jbl-pool.png.asset.json";
import jblBeach from "@/assets/jbl-beach.png.asset.json";
import jblNight from "@/assets/jbl-night.png.asset.json";
import galaxyWatch from "@/assets/galaxy-watch-ultra.png.asset.json";

const PRICE_USD = 189;
const COMPARE_USD = 450;

type ColorKey = "blue" | "black" | "white";
const COLORS: { key: ColorKey; label: string; swatch: string; images: string[] }[] = [
  { key: "blue", label: "Blue", swatch: "#3a5a72", images: [blue1, blue5, blue2, blue3, blue4] },
  { key: "black", label: "Black", swatch: "#1c1c1e", images: [black1] },
  { key: "white", label: "White", swatch: "#e8e8ea", images: [white1] },
];

const REVIEWS = [
  { name: "Marcus T.", time: "2 days ago", text: "This thing is an absolute monster. The bass shakes the whole backyard and the battery lasted the entire weekend trip. Best speaker I've ever owned." },
  { name: "Jenna R.", time: "4 days ago", text: "Took it to the beach and it survived sand, splashes and 10 hours of non-stop music. Sound stays crystal clear even at max volume." },
  { name: "Diego M.", time: "1 week ago", text: "I compared it side by side with my old speaker and it's not even close. The AI Sound Boost really makes a difference — loud with zero distortion." },
  { name: "Sarah K.", time: "1 week ago", text: "Bought it for our pool parties. IP68 is no joke — it got splashed all day and kept going. Everyone asked where I got it." },
  { name: "Tom H.", time: "2 weeks ago", text: "34 hours of battery is real. Charged it once and used it for a whole week of evening barbecues. The handle makes it easy to carry anywhere." },
  { name: "Alicia P.", time: "2 weeks ago", text: "The deep bass mode is insane for hip hop, and the vibrant mode is perfect for podcasts. Shipping was fast and packaging was premium." },
  { name: "Kevin W.", time: "3 weeks ago", text: "Worth every dollar. Sounds like speakers three times the price. My neighbors both love it and hate it." },
  { name: "Priya S.", time: "1 month ago", text: "Bluetooth 5.3 connects instantly and never drops. Build quality feels tank-like. Highly recommend." },
];

const SPECS = [
  { icon: Volume2, t: "210W JBL Pro Sound", d: "Two woofers, two tweeters and three passive radiators for massive, clean sound." },
  { icon: BatteryFull, t: "Up to 34h Playtime", d: "Playtime Boost keeps the party going all day and all night." },
  { icon: Droplets, t: "IP68 Waterproof & Dustproof", d: "Beach, pool, rain — the weather is never a problem." },
  { icon: Bluetooth, t: "Bluetooth 5.3", d: "Instant, rock-solid connection with your phone or tablet." },
];

const faqs = [
  { q: "How loud is the Boombox 4?", a: "210W of JBL Pro Sound with AI Sound Boost — it analyzes your music in real time to deliver more power with less distortion, even at max volume." },
  { q: "Is it really waterproof?", a: "Yes — IP68 rated, fully waterproof and dustproof. Pool, beach or rain, it keeps playing." },
  { q: "How long does the battery last?", a: "Up to 34 hours of playtime thanks to Playtime Boost. Charge it once, party all weekend." },
  { q: "How is my order delivered?", a: "Your order is sent with local express shipping and full tracking. Delivery details are confirmed at checkout." },
  { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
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

const JblBoomboxPage = () => {
  const [color, setColor] = useState<ColorKey>("blue");
  const [active, setActive] = useState(0);
  const activeColor = COLORS.find((c) => c.key === color) ?? COLORS[0];
  const IMAGES = activeColor.images;
  const [qty, setQty] = useState(1);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const localeCountry = useLocaleStore((s) => s.country);
  const displayCurrency: CurrencyCode = localeCurrency;

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      const footer = document.getElementById("page-footer");
      if (buySection) {
        const pastBuy = buySection.getBoundingClientRect().bottom < 0;
        const footerVisible = footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
        setShowStickyCta(pastBuy && !footerVisible);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const fmt = (usd: number) => {
    const info = currencies[displayCurrency];
    return `${info.symbol}${(usd * info.rate).toFixed(info.decimals)}`;
  };
  const priceLabel = fmt(PRICE_USD);
  const shippingCode = useShippingCountryCode();
  const shippingLabel = shippingCode ? `Local Express Shipping · ${shippingCode}` : "Local Express Shipping";

  const handleBuy = async () => {
    if (redirecting) return;
    setRedirecting(true);
    setError(null);
    try {
      const url = await buildConfiguredLuxuryCheckoutUrl(
        JBL_COLOR_PRODUCT_KEYS[color],
        qty,
        localeCurrency,
        localeCountry ?? currencyCountry[localeCurrency],
      );
      if (!url) {
        setError("Checkout unavailable right now. Please try again later.");
        return;
      }
      navigateSameTab(url);
    } finally {
      setRedirecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-campaign text-campaign-foreground border-b border-campaign-foreground/20 px-4 py-2.5">
        <div className="container mx-auto flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-[10px] sm:text-xs font-semibold uppercase text-center">
          <span>Black Friday · Limited Stock</span>
          <span aria-hidden="true" className="hidden sm:inline opacity-40">|</span>
          <span className="inline-flex items-center justify-center gap-1.5"><Truck className="w-3.5 h-3.5 shrink-0" />{shippingLabel}</span>
        </div>
      </div>
      <header className="bg-header text-header-foreground">
        <div className="container mx-auto px-4 py-4 flex items-center justify-center">
          <a href="/" aria-label="Panthari home">
            <img src={logoWhite} alt="Panthari" className="h-8 w-auto object-contain max-w-[200px]" />
          </a>
        </div>
      </header>

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery */}
        <div className="min-w-0">
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="JBL Boombox 4" className="w-full h-full object-cover" fetchPriority="high" width={1024} height={1024} />
          </div>
          <div className="flex gap-2 mt-2 overflow-x-auto">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`w-20 shrink-0 aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" loading="lazy" width={1024} height={1024} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col min-w-0">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">JBL · Portable Speaker</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Boombox 4 · {activeColor.label}</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            210W of massive JBL Pro Sound, AI Sound Boost, IP68 waterproof and up to 34 hours of playtime. The party goes wherever you go.
          </p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 1,932 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{fmt(COMPARE_USD)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[10px] uppercase tracking-[0.3em] font-semibold mt-2">Black Friday Price</p>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> {shippingLabel}
          </p>

          {/* Color */}
          <div className="mt-6">
            <span className="text-xs uppercase tracking-wider">Color · {activeColor.label}</span>
            <div className="flex gap-2 mt-2">
              {COLORS.map((c) => (
                <button
                  key={c.key}
                  onClick={() => { setColor(c.key); setActive(0); }}
                  aria-label={c.label}
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${color === c.key ? "border-foreground" : "border-border"}`}
                >
                  <span className="w-7 h-7 rounded-full border border-black/10" style={{ backgroundColor: c.swatch }} />
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          {/* Compact gift immediately before checkout */}
          <div className="mt-5 flex items-center gap-3 border border-border rounded-lg p-3 bg-secondary/40">
            <img src={galaxyWatch.url} alt="Samsung Galaxy Watch Ultra gift" loading="lazy" width={80} height={80} className="w-16 h-16 shrink-0 object-contain rounded-md bg-background" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase">Exclusive gift · Today only</p>
              <p className="text-sm font-semibold mt-1">Galaxy Watch Ultra <span className="text-muted-foreground line-through font-normal">{fmt(450)}</span> <span className="text-checkout">FREE</span></p>
              <p className="text-[11px] text-sale mt-1">Last 10 units in stock</p>
            </div>
          </div>

          {/* CTA */}
          <Button
            onClick={handleBuy}
            disabled={redirecting}
            className="bg-checkout text-checkout-foreground hover:bg-checkout/90 disabled:opacity-70 mt-3 w-full h-auto py-4 rounded-full uppercase text-xs sm:text-sm font-semibold"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Redirecting to checkout" : "Secure Checkout"}
          </Button>
          {error && <p className="text-xs text-red-600 mt-2 text-center">{error}</p>}

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase">{shippingLabel}</p>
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

      {/* Stock trigger */}
      <section className="py-6">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Limited Stock — Black Friday Price
            </div>
          </div>
        </div>
      </section>

      {/* Editorial story: copy, photo, copy, photo */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-4xl">
        {[
          { eyebrow: "Poolside, turned up", title: "The party goes where you go", text: "Make every pool day sound bigger. With 210W of JBL Pro Sound and AI Sound Boost, your favorite tracks stay powerful and clear — from the first splash to the last song.", image: jblPool.url, alt: "Friends enjoying the blue JBL Boombox 4 by the pool" },
          { eyebrow: "Built for the outdoors", title: "More music. Less worry.", text: "Sand, splashes and spontaneous plans are all part of the day. The IP68 waterproof and dustproof design is ready for the beach, while the carry handle makes your next spot easy to reach.", image: jblBeach.url, alt: "The blue JBL Boombox 4 on a beach day" },
          { eyebrow: "From daylight to late nights", title: "Keep the good times playing", text: "Up to 34 hours of playtime with Playtime Boost means the soundtrack doesn't have to end at sunset. Connect with Bluetooth 5.3, settle into the evening and let the music take over.", image: jblNight.url, alt: "The blue JBL Boombox 4 at the beach at night" },
        ].map((story) => (
          <div key={story.title} className="mb-10 last:mb-0">
            <div className="max-w-2xl mx-auto text-center py-6 sm:py-8">
              <p className="text-[10px] uppercase text-muted-foreground">{story.eyebrow}</p>
              <h2 className="font-serif text-3xl sm:text-4xl mt-3 leading-tight">{story.title}</h2>
              <p className="text-sm sm:text-base text-muted-foreground mt-4 leading-relaxed">{story.text}</p>
            </div>
            <img src={story.image} alt={story.alt} loading="lazy" width={1024} height={768} className="w-full h-auto rounded-lg" />
          </div>
        ))}
        <div className="max-w-xl mx-auto flex items-center gap-3 mt-8 py-4 border-y border-border">
          <img src={galaxyWatch.url} alt="Galaxy Watch Ultra included gift" loading="lazy" width={64} height={64} className="w-14 h-14 object-contain shrink-0" />
          <div>
            <p className="text-sm font-semibold">Your soundtrack, with something extra.</p>
            <p className="text-xs text-muted-foreground leading-relaxed mt-1">Today only: Galaxy Watch Ultra, <span className="line-through">{fmt(450)}</span> → <span className="font-semibold text-checkout">FREE</span> with your Boombox 4. Last 10 units in stock.</p>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="customer-reviews" className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Reviews</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 1,932 reviews</span>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-2xl border border-border p-5">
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
            ))}
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-4xl">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">Why Boombox 4</p>
        <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1] text-center">Bigger. Bolder. Better.</h3>
        <div className="grid sm:grid-cols-2 gap-3 mt-8">
          {SPECS.map((s) => (
            <div key={s.t} className="bg-secondary/40 rounded-2xl p-5">
              <s.icon className="w-5 h-5 mb-2" />
              <p className="text-sm font-semibold">{s.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shipping & guarantee */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: shippingLabel, d: "Local express delivery with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every unit inspected before shipping." },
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
      <section id="product-faq" className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Panthari Audio · Black Friday</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Boombox 4<br />— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Limited stock at our Black Friday price. 210W of pure power, wherever the party goes.</p>
          <Button
            onClick={handleBuy}
            disabled={redirecting}
            className="bg-checkout text-checkout-foreground hover:bg-checkout/90 disabled:opacity-70 mt-6 w-full sm:w-auto h-auto px-8 py-4 rounded-full uppercase text-xs sm:text-sm font-semibold"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Redirecting to checkout" : "Secure Checkout"}
          </Button>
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
              <p className="text-xs font-semibold">JBL Boombox 4 · {activeColor.label}</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <Button
              onClick={handleBuy}
              disabled={redirecting}
              className="bg-checkout text-checkout-foreground hover:bg-checkout/90 disabled:opacity-70 flex-1 sm:flex-none h-auto py-3 px-6 rounded-full uppercase text-xs font-semibold"
            >
              <Lock className="w-4 h-4" />
              {redirecting ? "Redirecting" : "Secure Checkout"}
            </Button>
          </div>
        </div>
      )}

      {/* Offer-focused ecommerce footer */}
      <footer id="page-footer" className="bg-header text-header-foreground">
        <div className="border-b border-header-foreground/15">
          <div className="container mx-auto px-5 lg:px-8 py-6 grid sm:grid-cols-3 gap-5">
            {[
              { icon: Truck, title: "Local Express Shipping", text: localShipping.split(" · ").pop() },
              { icon: RotateCcw, title: "30-Day Returns", text: "Shop with confidence" },
              { icon: Lock, title: "Secure Checkout", text: "Encrypted payment protection" },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <item.icon className="w-5 h-5 shrink-0" />
                <div><p className="text-xs font-semibold">{item.title}</p><p className="text-[11px] text-header-foreground/60 mt-1">{item.text}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="container mx-auto px-5 lg:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
          <div className="col-span-2 lg:col-span-1">
            <a href="#buy-section" aria-label="Back to Boombox 4"><img src={logoWhite} alt="Panthari" className="h-8 w-auto max-w-[200px] object-contain" /></a>
            <p className="text-sm text-header-foreground/65 leading-relaxed mt-4 max-w-xs">Big sound. Unforgettable moments.<br />Your Boombox 4 Black Friday offer.</p>
          </div>
          <nav aria-label="JBL product information">
            <h3 className="text-xs font-semibold uppercase mb-4">The Boombox Edit</h3>
            <ul className="space-y-3 text-xs text-header-foreground/65">
              <li><a href="#buy-section" className="hover:text-header-foreground">Boombox 4 · Shop the offer</a></li>
              <li><a href="#customer-reviews" className="hover:text-header-foreground">Customer Reviews</a></li>
              <li><a href="#product-faq" className="hover:text-header-foreground">Frequently Asked Questions</a></li>
            </ul>
          </nav>
          <nav aria-label="Customer care policies">
            <h3 className="text-xs font-semibold uppercase mb-4">Customer Care</h3>
            <ul className="space-y-3 text-xs text-header-foreground/65">
              <li><a href="/track" className="hover:text-header-foreground">Track Your Order</a></li>
              <li><a href="/policies/shipping" className="hover:text-header-foreground">Shipping & Delivery</a></li>
              <li><a href="/policies/returns" className="hover:text-header-foreground">Returns & Refunds</a></li>
              <li><a href="/policies/privacy" className="hover:text-header-foreground">Privacy Policy</a></li>
              <li><a href="/policies/terms" className="hover:text-header-foreground">Terms of Service</a></li>
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-1 min-w-0">
            <h3 className="text-xs font-semibold uppercase mb-4">We're Here to Help</h3>
            <a href="mailto:support@pantharisports.com" className="inline-flex items-start gap-2 text-xs text-header-foreground/65 hover:text-header-foreground break-all"><Mail className="w-4 h-4 shrink-0" />support@pantharisports.com</a>
            <p className="text-xs text-header-foreground/65 mt-3 leading-relaxed">Monday–Friday<br />9:00 AM–5:00 PM (ET)</p>
          </div>
        </div>
        <div className="border-t border-header-foreground/15">
          <div className="container mx-auto px-5 lg:px-8 py-5 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-header-foreground/65"><CreditCard className="w-4 h-4" /><span>Visa · Mastercard</span></div>
            <div className="flex items-center gap-1.5 text-[11px] text-header-foreground/65"><Lock className="w-3.5 h-3.5" />SSL encrypted checkout</div>
            <a href="#buy-section" className="inline-flex items-center gap-1.5 text-xs hover:underline">Back to top <ArrowUp className="w-3.5 h-3.5" /></a>
          </div>
        </div>
        <div className="border-t border-header-foreground/15">
          <div className="container mx-auto px-5 lg:px-8 py-5 space-y-2 text-[10px] leading-relaxed text-header-foreground/50">
            <p>© {new Date().getFullYear()} Panthari. All rights reserved.</p>
            <p>MKT MRQS LLC · 1209 Mountain Rd Pl NE, Ste R, Albuquerque, NM 87110, United States · EIN 98-1835099</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default JblBoomboxPage;
