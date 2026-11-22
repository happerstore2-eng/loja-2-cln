import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect, useRef } from "react";
import { Loader2, Star, Check, ChevronLeft, ChevronDown, Zap, Package, Timer, Gift, Lock, Flame, ChevronRight as ChevronR } from "lucide-react";
import { LowStockBadge } from "@/components/LowStockBadge";
import { getMainCheckoutVariantId } from "@/lib/checkoutMapping";
import { getConfigForVariant } from "@/lib/luxuryCheckout";

import logoBlack from "@/assets/logo-black.png";
import rev1 from "@/assets/cloudmax-uk/reviews/rev-1.png.asset.json";
import rev2 from "@/assets/cloudmax-uk/reviews/rev-2.png.asset.json";
import rev3 from "@/assets/cloudmax-uk/reviews/rev-3.png.asset.json";
import rev4 from "@/assets/cloudmax-uk/reviews/rev-4.png.asset.json";

import white1 from "@/assets/cloudmax-uk/white-1.avif.asset.json";
import white2 from "@/assets/cloudmax-uk/white-2.avif.asset.json";
import white3 from "@/assets/cloudmax-uk/white-3.avif.asset.json";
import white4 from "@/assets/cloudmax-uk/white-4.avif.asset.json";
import white5 from "@/assets/cloudmax-uk/white-5.avif.asset.json";
import white6 from "@/assets/cloudmax-uk/white-6.avif.asset.json";
import pink1 from "@/assets/cloudmax-uk/pink-1.avif.asset.json";
import pink2 from "@/assets/cloudmax-uk/pink-2.avif.asset.json";
import pink3 from "@/assets/cloudmax-uk/pink-3.avif.asset.json";
import pink4 from "@/assets/cloudmax-uk/pink-4.avif.asset.json";
import pink5 from "@/assets/cloudmax-uk/pink-5.avif.asset.json";
import pink6 from "@/assets/cloudmax-uk/pink-6.avif.asset.json";
import black1 from "@/assets/cloudmax-uk/black-1.avif.asset.json";
import black2 from "@/assets/cloudmax-uk/black-2.avif.asset.json";
import black3 from "@/assets/cloudmax-uk/black-3.avif.asset.json";
import black4 from "@/assets/cloudmax-uk/black-4.avif.asset.json";
import black5 from "@/assets/cloudmax-uk/black-5.avif.asset.json";
import black6 from "@/assets/cloudmax-uk/black-6.avif.asset.json";
import bw1 from "@/assets/cloudmax-uk/blackwhite-1.avif.asset.json";
import bw2 from "@/assets/cloudmax-uk/blackwhite-2.avif.asset.json";
import bw3 from "@/assets/cloudmax-uk/blackwhite-3.avif.asset.json";
import bw4 from "@/assets/cloudmax-uk/blackwhite-4.avif.asset.json";
import bw5 from "@/assets/cloudmax-uk/blackwhite-5.avif.asset.json";
import bw6 from "@/assets/cloudmax-uk/blackwhite-6.avif.asset.json";
import { navigateSameTab } from "@/lib/navigateSameTab";



const COLORS = [
  {
    id: "white",
    name: "Pure White",
    handle: "cloudmax-pure-white",
    checkoutKey: "cloudmax-uk-white",
    images: [white1.url, white2.url, white3.url, white4.url, white5.url, white6.url],
  },
  {
    id: "pink",
    name: "Blush Pink",
    handle: "cloudmax-pure-white",
    checkoutKey: "cloudmax-uk-pink",
    images: [pink3.url, pink4.url, pink6.url, pink5.url, pink1.url, pink2.url],
  },
  {
    id: "black",
    name: "Stealth Black",
    handle: "cloudmax-stealth-black",
    checkoutKey: "cloudmax-uk-black",
    images: [black1.url, black2.url, black3.url, black4.url, black5.url, black6.url],
  },
  {
    id: "black-white",
    name: "Black / White",
    handle: "cloudmax-stealth-black",
    checkoutKey: "cloudmax-uk-black-white",
    images: [bw1.url, bw2.url, bw3.url, bw4.url, bw5.url, bw6.url],
  },
];

/** UK sizing shown on the page. Value = UK size, mapped to US for legacy variant fallback. */
export const CLOUDMAX_UK_SIZES = ["UK 4", "UK 4.5", "UK 5", "UK 5.5", "UK 6", "UK 6.5", "UK 7", "UK 7.5", "UK 8", "UK 8.5", "UK 9", "UK 10"];
const SIZES = CLOUDMAX_UK_SIZES;

/** UK → US conversion used only when no admin variant ID is registered yet. */
const UK_TO_US: Record<string, string> = {
  "4": "5", "4.5": "5.5", "5": "6", "5.5": "6.5", "6": "7", "6.5": "7.5",
  "7": "8", "7.5": "8.5", "8": "9", "8.5": "9.5", "9": "10", "10": "11",
};

/* ===== UK landing page config ===== */
/** Buy 1 Get 1 Free: two pairs for one price. */
export const CLOUDMAX_BOGO_PRICE = 129;
export const CLOUDMAX_PAIRS = 2;
/** Value of the two pairs at the selling price — the free pair is worth one full pair. */
export const CLOUDMAX_BOGO_VALUE = CLOUDMAX_BOGO_PRICE * CLOUDMAX_PAIRS;
const CHECKOUT_DOMAIN = "pantharioficialus.com";

const fmt = (amount: number) => `£${amount.toFixed(2).replace(/\.00$/, "")}`;

/* Minimal landing header — logo only, no navigation to other collections */
const LandingHeader = () => (
  <header className="bg-white text-black border-b border-black/5 relative z-40">
    <div className="container mx-auto flex items-center justify-center px-4 lg:px-8 h-16">
      <img src={logoBlack} alt="Panthari" className="h-8 lg:h-10 w-auto object-contain max-w-[200px]" />
    </div>
  </header>
);

const LandingFooter = () => (
  <footer className="mt-10 bg-neutral-950 text-neutral-300">
    {/* Trust strip */}
    <div className="border-b border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-y-5 py-6">
        {[
          { t: "UK Express Shipping", d: "Dispatched locally from London." },
          { t: "30-Day Returns", d: "Free exchange or refund." },
          { t: "2-Year Warranty", d: "Quality guaranteed." },
          { t: "Secure Checkout", d: "256-bit SSL encryption." },
        ].map((i) => (
          <div key={i.t} className="px-2 md:px-4">
            <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-white">{i.t}</p>
            <p className="text-[10px] text-neutral-400 mt-0.5">{i.d}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Newsletter */}
    <div className="border-b border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 grid md:grid-cols-2 gap-5 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-500 mb-2">Newsletter</p>
          <h3 className="text-xl text-white font-bold">Get early access to drops & offers.</h3>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="flex border-b border-white/30 pb-2">
          <input type="email" placeholder="Your email address" className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none py-2" />
          <button className="text-[11px] uppercase tracking-[0.25em] text-white hover:opacity-70">Subscribe →</button>
        </form>
      </div>
    </div>

    {/* Columns */}
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
      <div className="col-span-2 md:col-span-1">
        <img src={logoBlack} alt="Panthari" className="h-8 w-auto object-contain invert brightness-0" style={{ filter: "brightness(0) invert(1)" }} />
        <p className="text-xs text-neutral-400 mt-4 leading-relaxed">
          Everyday performance trainers, engineered for all-day comfort. Shipped locally across the UK.
        </p>
      </div>
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-3">Customer Care</h4>
        <ul className="space-y-2 text-xs text-neutral-400">
          <li><a href="mailto:support@panthari-oficial.com" className="hover:text-white">support@panthari-oficial.com</a></li>
          <li>Mon–Fri · 9am–6pm GMT</li>
          <li>Reply within 24 hours</li>
        </ul>
      </div>
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-3">Shopping</h4>
        <ul className="space-y-2 text-xs text-neutral-400">
          <li>Shipping &amp; Delivery</li>
          <li>Returns &amp; Exchanges</li>
          <li>Size Guide (UK)</li>
          <li>Payment Methods</li>
        </ul>
      </div>
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-3">We Accept</h4>
        <div className="flex flex-wrap gap-1.5">
          {[
            { l: "VISA", bg: "#1a1f71", fg: "#fff" },
            { l: "MC", bg: "#ffffff", fg: "#000" },
            { l: "AMEX", bg: "#006fcf", fg: "#fff" },
            { l: "PayPal", bg: "#003087", fg: "#fff" },
            { l: " Pay", bg: "#000000", fg: "#fff" },
            { l: "G Pay", bg: "#ffffff", fg: "#5f6368" },
          ].map((p) => (
            <div key={p.l} className="h-7 min-w-[44px] px-2 rounded-md flex items-center justify-center text-[10px] font-bold tracking-wider" style={{ background: p.bg, color: p.fg }}>
              {p.l}
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-5 text-center">
        <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-500">© {new Date().getFullYear()} Panthari. All rights reserved.</p>
      </div>
    </div>
  </footer>
);




const useCountdown = () => {
  const [time, setTime] = useState({ h: 3, m: 14, s: 52 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(prev => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) return { h: 3, m: 14, s: 52 };
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

/** Main photo with arrows, swipe and counter, plus an attached scrollable thumbnail row. */
const ProductGallery = ({ images, title }: { images: string[]; title: string }) => {
  const [active, setActive] = useState(0);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = (step: number) => setActive((i) => (i + step + images.length) % images.length);

  useEffect(() => { setActive(0); }, [images[0]]);
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.querySelector<HTMLElement>(`[data-thumb="${active}"]`);
    if (strip && thumb) strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-secondary">
      <div
        className="relative aspect-square"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
      >
        <div className="flex h-full transition-transform duration-300 ease-out" style={{ transform: `translateX(-${active * 100}%)` }}>
          {images.map((img, i) => (
            <img key={`${img}-${i}`} src={img} alt={`${title} - photo ${i + 1}`} className="h-full w-full flex-shrink-0 object-contain p-4" loading={i === 0 ? "eager" : "lazy"} draggable={false} />
          ))}
        </div>
        <span className="absolute left-3 top-3 z-10 rounded-full bg-green-600 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow">Buy 1 Get 1 Free</span>
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow">
          <ChevronR className="h-5 w-5" />
        </button>
        <span className="absolute bottom-2 right-2 z-10 rounded-full bg-foreground/70 px-2.5 py-1 text-[11px] font-semibold text-background">{active + 1} / {images.length}</span>
      </div>
      <div ref={thumbsRef} className="flex snap-x gap-1.5 overflow-x-auto border-t border-border bg-background/60 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {images.map((src, i) => (
          <button key={`${src}-${i}`} type="button" data-thumb={i} onClick={() => setActive(i)} aria-label={`Photo ${i + 1}`} aria-pressed={active === i} className={`h-16 w-16 shrink-0 snap-start overflow-hidden rounded-lg border-2 bg-secondary ${active === i ? "border-foreground" : "border-transparent opacity-70"}`}>
            <img src={src} alt="" loading="lazy" className="h-full w-full object-contain" />
          </button>
        ))}
      </div>
    </div>
  );
};

const StarRow = ({ rating, count }: { rating: string; count: string }) => (
  <div className="flex items-center gap-2">
    <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
    <span className="text-sm text-muted-foreground font-medium">{rating} ({count})</span>
  </div>
);

type Pair = { color: string; size: string };

const STORY = [
  {
    img: white1.url,
    kicker: "The cloud sole",
    title: "Cushioning you feel from the very first step",
    text: "Hollow cloud pods run the length of the sole. They compress softly as your foot lands and spring back as you push off, taking the sting out of hard pavements, long commutes and full days on your feet.",
    points: ["Hollow-pod cushioning", "Soft landing, lively push-off", "Feather-light on the foot"],
  },
  {
    img: bw3.url,
    kicker: "Grip & flex",
    title: "A sole that moves the way you do",
    text: "The segmented outsole bends naturally with every stride, while the rubber contact points give you confident grip on station floors, city streets and gym mats alike.",
    points: ["Flexes with your foot", "Rubber grip pads", "Built for the city"],
  },
  {
    img: pink1.url,
    kicker: "Breathable upper",
    title: "Cool, airy and easy to wear all day",
    text: "An engineered mesh upper lets air circulate so your feet stay fresh, and the secure lacing holds everything in place without pressure points across the top of the foot.",
    points: ["Breathable engineered mesh", "Roomy, comfortable toe box", "Keeps its shape wash after wash"],
  },
  {
    img: black5.url,
    kicker: "Locked-in heel",
    title: "Support right where you need it",
    text: "A cushioned collar and structured heel keep your foot steady inside the shoe — no rubbing, no slipping — whether it's 2,000 steps or 20,000.",
    points: ["Padded collar", "Structured heel counter", "Regular, true-to-size fit"],
  },
  {
    img: bw6.url,
    kicker: "Buy 1 Get 1 Free",
    title: "Two pairs. One price.",
    text: `Pick your first pair, then choose your free second pair in any colour and any size. One for everyday, one for the gym — or one to share. Both pairs arrive together for just ${fmt(CLOUDMAX_BOGO_PRICE)}.`,
    points: ["Mix any two colours", "Different sizes allowed", "Shipped in one order"],
  },
];

const PairPicker = ({ index, pair, onColor, onSize }: { index: number; pair: Pair; onColor: (id: string) => void; onSize: (s: string) => void }) => {
  const c = COLORS.find((x) => x.id === pair.color)!;
  const free = index === 1;
  const id = `cloudmax-size-${index}`;
  return (
    <div className={`space-y-3 rounded-2xl border-2 p-3 ${free ? "border-green-600 bg-green-50" : "border-border"}`}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wider">
          Pair {index + 1} · <span className="font-medium normal-case text-muted-foreground">{c.name}</span>
        </p>
        {free
          ? <span className="flex items-center gap-1 rounded-full bg-green-600 px-2 py-0.5 text-[10px] font-bold text-white"><Gift className="h-3 w-3" /> FREE</span>
          : <span className="text-xs font-extrabold">{fmt(CLOUDMAX_BOGO_PRICE)}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {COLORS.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => onColor(col.id)}
            aria-label={`Pair ${index + 1}: ${col.name}`}
            aria-pressed={pair.color === col.id}
            className={`h-14 w-14 overflow-hidden rounded-xl border-2 bg-secondary transition-all ${pair.color === col.id ? "border-foreground shadow-md" : "border-border"}`}
          >
            <img src={col.images[0]} alt={col.name} className="h-full w-full object-contain" />
          </button>
        ))}
      </div>
      <div>
        <label htmlFor={id} className="mb-1 block text-[11px] font-bold uppercase tracking-wider">Size (UK)</label>
        <div className="relative">
          <select
            id={id}
            value={pair.size}
            onChange={(e) => onSize(e.target.value)}
            className="h-12 w-full appearance-none rounded-xl border border-border bg-background pl-4 pr-10 text-sm font-semibold focus:border-foreground focus:outline-none"
          >
            {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      </div>
    </div>
  );
};

const CloudMaxPage = () => {
  const [pairs, setPairs] = useState<Pair[]>([{ color: "black", size: "UK 8" }, { color: "white", size: "UK 8" }]);
  const [galleryColor, setGalleryColor] = useState("black");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const countdown = useCountdown();
  const discount = Math.round(((CLOUDMAX_BOGO_VALUE - CLOUDMAX_BOGO_PRICE) / CLOUDMAX_BOGO_VALUE) * 100);

  const color = COLORS.find(c => c.id === galleryColor)!;
  const heroImages = [
    ...color.images,
    ...COLORS.filter(c => c.id !== galleryColor).map(c => c.images[0]),
  ];

  const updatePair = (i: number, patch: Partial<Pair>) => {
    setError("");
    setPairs((prev) => prev.map((p, j) => (j === i ? { ...p, ...patch } : p)));
    if (patch.color) setGalleryColor(patch.color);
  };

  /** Resolves the Shopify variant ID for a colorway + UK size. */
  const resolveVariant = async (c: typeof COLORS[number], ukSize: string) => {
    const adminKey = `${c.checkoutKey}:UK${ukSize}`;
    const cfg = await getConfigForVariant(adminKey);
    if (cfg?.variants?.[adminKey]) {
      return { id: cfg.variants[adminKey], domain: cfg.domain || CHECKOUT_DOMAIN };
    }
    const usSize = UK_TO_US[ukSize] || "9";
    const gid = getMainCheckoutVariantId(c.handle, usSize);
    return { id: gid ? gid.replace("gid://shopify/ProductVariant/", "") : null, domain: CHECKOUT_DOMAIN };
  };

  /** Straight to Shopify checkout — UK market, GBP, both pairs in one order. */
  const handleCheckout = async () => {
    setLoading(true);
    setError("");
    try {
      const resolved = await Promise.all(
        pairs.map((p) => resolveVariant(COLORS.find((c) => c.id === p.color)!, p.size.replace(/^UK\s*/i, "").trim())),
      );
      if (resolved.some((r) => !r.id)) {
        setError("This colour and size is temporarily unavailable. Please choose another.");
        setLoading(false);
        return;
      }
      const counts = new Map<string, number>();
      resolved.forEach((r) => counts.set(r.id!, (counts.get(r.id!) || 0) + 1));
      const lines = [...counts].map(([id, qty]) => `${id}:${qty}`);
      const params = new URLSearchParams({ country: "GB", currency: "GBP", locale: "en-GB" });
      navigateSameTab(`https://${resolved[0].domain}/cart/${lines.join(",")}?${params.toString()}`);
    } catch {
      setError("Unable to open checkout. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />

      <main>
        {/* Urgency banner */}
        <div className="bg-foreground text-background text-center py-2.5 px-4">
          <p className="text-xs font-bold flex items-center justify-center gap-2 flex-wrap">
            <Timer className="w-3.5 h-3.5" />
            <span>Buy 1 Get 1 Free ends in: {String(countdown.h).padStart(2, "0")}:{String(countdown.m).padStart(2, "0")}:{String(countdown.s).padStart(2, "0")}</span>
            <span className="mx-1">·</span>
            <span>UK stock running low</span>
          </p>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          {/* Hero Product */}
          <div className="mt-5 mb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="md:sticky md:top-4 md:self-start">
                <ProductGallery images={heroImages} title="On Cloud 6" />
              </div>

              <div className="flex flex-col gap-3.5 py-1">
                <h1 className="text-[22px] sm:text-[28px] font-extrabold leading-[1.15]">On Cloud 6</h1>

                <StarRow rating="4.9" count="3,127 reviews" />

                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-[32px] font-extrabold leading-none">{fmt(CLOUDMAX_BOGO_PRICE)}</span>
                  <span className="text-base text-muted-foreground line-through">{fmt(CLOUDMAX_BOGO_VALUE)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </div>

                <div className="flex items-center gap-3 rounded-2xl border-2 border-green-600 bg-green-50 p-3">
                  <Gift className="h-6 w-6 flex-shrink-0 text-green-700" />
                  <div>
                    <p className="text-sm font-extrabold text-green-800">Buy 1 Get 1 Free</p>
                    <p className="text-[12px] text-green-800">2 pairs for {fmt(CLOUDMAX_BOGO_PRICE)} — just {fmt(CLOUDMAX_BOGO_PRICE / CLOUDMAX_PAIRS)} per pair. Choose a colour and size for each.</p>
                  </div>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-2 text-xs text-orange-700 font-semibold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 flex-shrink-0" />
                  Only a few pairs left in this size at the promo price.
                </div>

                {pairs.map((p, i) => (
                  <PairPicker key={i} index={i} pair={p} onColor={(id) => updatePair(i, { color: id })} onSize={(s) => updatePair(i, { size: s })} />
                ))}

                <ProductPurchaseButton showBenefits
                  onClick={handleCheckout}
                  disabled={loading}
                  className=" w-full h-[56px] rounded-2xl font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(0,0,0,0.15)]"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      <Zap className="w-4 h-4" />
                      Buy Now — 2 Pairs {fmt(CLOUDMAX_BOGO_PRICE)}
                    </>
                  )}
                </ProductPurchaseButton>
                {error && <p role="status" className="text-center text-xs font-semibold text-red-600">{error}</p>}
                <p className="text-[11px] text-muted-foreground flex items-center justify-center gap-1.5">
                  <Lock className="w-3 h-3" /> Secure checkout in GBP · UK delivery
                </p>

                <LowStockBadge seed1={71} seed2={29} />
              </div>
            </div>
          </div>

          {/* Social proof bar */}
          <div className="flex items-center justify-center gap-6 py-5 border-y border-border text-center">
            {[
              { num: "30,000+", label: "Happy Feet" },
              { num: "4.9★", label: "Avg Rating" },
              { num: "98%", label: "Would Recommend" },
              { num: "12hrs", label: "All-Day Comfort" },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-lg font-extrabold">{s.num}</p>
                <p className="text-[10px] text-muted-foreground font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Product story — alternating photo and text */}
          <section className="py-10">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">Why you'll love it</span>
              <h2 className="text-2xl font-extrabold mt-1">Made for long days on your feet</h2>
              <p className="text-sm text-muted-foreground mt-3 max-w-lg mx-auto leading-relaxed">
                A lightweight everyday trainer that works for the commute, the gym and the weekend — now two pairs for the price of one.
              </p>
            </div>
            <div className="space-y-10 md:space-y-14">
              {STORY.map((b, i) => (
                <div key={b.title} className="grid items-center gap-5 md:grid-cols-2 md:gap-10">
                  <div className={`overflow-hidden rounded-3xl bg-secondary ${i % 2 === 1 ? "md:order-2" : ""}`}>
                    <img src={b.img} alt={b.title} loading="lazy" className="aspect-[4/3] w-full object-contain p-6" />
                  </div>
                  <div className={i % 2 === 1 ? "md:order-1" : ""}>
                    <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-600">{b.kicker}</span>
                    <h3 className="mt-1 text-xl font-extrabold leading-tight sm:text-2xl">{b.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
                    <ul className="mt-4 space-y-2">
                      {b.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2 text-sm font-semibold">
                          <Check className="h-4 w-4 flex-shrink-0 text-green-600" /> {pt}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* How the offer works */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">Simple as 1, 2, 3</span>
              <h2 className="text-2xl font-extrabold mt-1">How Buy 1 Get 1 Free works</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 max-w-3xl mx-auto">
              {[
                { n: "1", t: "Choose pair 1", d: "Pick your colour and UK size." },
                { n: "2", t: "Choose your free pair", d: "Any colour, any size — it's on us." },
                { n: "3", t: `Pay ${fmt(CLOUDMAX_BOGO_PRICE)}`, d: "Both pairs ship together across the UK." },
              ].map((s) => (
                <div key={s.n} className="flex items-start gap-3 rounded-2xl bg-secondary p-4">
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-extrabold text-background">{s.n}</span>
                  <div>
                    <p className="text-sm font-bold">{s.t}</p>
                    <p className="text-[12px] text-muted-foreground">{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Color showcase */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">{COLORS.length} COLORWAYS</span>
              <h2 className="text-2xl font-extrabold mt-1">Find Your Style</h2>
              <p className="text-sm text-muted-foreground mt-2">Mix any two colours — your second pair is free.</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COLORS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => { updatePair(0, { color: c.id }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="rounded-2xl overflow-hidden bg-secondary aspect-square"
                  title={c.name}
                >
                  <img src={c.images[0]} alt={c.name} className="w-full h-full object-contain p-3 hover:scale-105 transition-transform duration-300" loading="lazy" />
                </button>
              ))}
            </div>
          </section>

          {/* Comparison table */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">COMPARISON</span>
              <h2 className="text-2xl font-extrabold mt-1">On Cloud 6 vs The Competition</h2>
            </div>
            <div className="max-w-md mx-auto rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-foreground text-background">
                    <th className="text-left p-3 font-bold text-xs">Feature</th>
                    <th className="p-3 font-bold text-xs">On Cloud 6</th>
                    <th className="p-3 font-bold text-xs text-background/70">Others</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Cloud Foam Sole", true, "Basic"],
                    ["Memory Insole", true, "Standard"],
                    ["All-Day Comfort", "12hrs+", "4-6hrs"],
                    ["UK Express Shipping", true, false],
                    ["Buy 1 Get 1 Free", true, false],
                    ["Price", `${fmt(CLOUDMAX_BOGO_PRICE)} · 2 pairs`, "£200+"],
                    ["30-Day Guarantee", true, false],
                  ].map(([label, us, them], i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-secondary/50" : ""}>
                      <td className="p-3 text-xs font-medium">{label as string}</td>
                      <td className="p-3 text-center">
                        {us === true ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <span className="text-xs font-bold">{us as string}</span>}
                      </td>
                      <td className="p-3 text-center text-muted-foreground">
                        {them === false ? <span className="text-red-400 text-xs">✕</span> : <span className="text-xs">{them as string}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Customer Testimonials */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">Real Customers</span>
              <h2 className="text-2xl font-extrabold mt-1">Loved by thousands</h2>
              <div className="flex items-center justify-center gap-1 mt-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-orange-500 text-orange-500" />
                ))}
                <span className="text-xs text-muted-foreground ml-2">4.9 · 12,847 reviews</span>
              </div>
            </div>
            <div className="space-y-4 max-w-lg mx-auto">
              {[
                {
                  img: rev1.url,
                  name: "James W.",
                  location: "Manchester, UK",
                  text: "Only found this price here — everywhere else they're way more. Ordered on Monday, arrived in Manchester on Wednesday. Fit is true to size.",
                },
                {
                  img: rev2.url,
                  name: "Emily R.",
                  location: "Leeds, UK",
                  text: "This promo is a one-off, I couldn't find the same deal anywhere. Delivery to Leeds took two days and the box came perfect.",
                },
                {
                  img: rev3.url,
                  name: "Chloe B.",
                  location: "Birmingham, UK",
                  text: "Bought two pairs because of the offer. Only site with this price and it landed in Birmingham really quickly. Super light on the foot.",
                },
                {
                  img: rev4.url,
                  name: "Daniel K.",
                  location: "London, UK",
                  text: "Best price I've seen for these. Shipped from the UK so it got to London in 48 hours. Wearing them daily now.",
                },
              ].map((t, i) => (

                <div key={i} className="border border-border rounded-2xl overflow-hidden bg-card">
                  <img
                    src={t.img}
                    alt={`Customer photo from ${t.name}`}
                    width={512}
                    height={512}
                    loading="lazy"
                    className="w-full aspect-square object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-center gap-1 mb-2">
                      {[...Array(5)].map((_, j) => (
                        <Star key={j} className="w-3.5 h-3.5 fill-orange-500 text-orange-500" />
                      ))}
                    </div>
                    <p className="text-sm leading-relaxed mb-3">"{t.text}"</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm">{t.name}</div>
                        <div className="text-[11px] text-muted-foreground">{t.location}</div>
                      </div>
                      <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">✓ VERIFIED</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">FAQ</span>
              <h2 className="text-2xl font-extrabold mt-1">Frequently Asked Questions</h2>
            </div>
            <div className="max-w-lg mx-auto space-y-3">
              {[
                { q: "What makes On Cloud 6 so comfortable?", a: "On Cloud 6 combines a hollow-pod cloud foam sole, memory foam insole and breathable engineered knit upper. Together, they cradle your feet and absorb impact at every step — perfect for all-day wear." },
                { q: "How fast does shipping take?", a: "All UK orders are dispatched within 24 hours from our local warehouse. Express delivery arrives in 1-3 working days, fully tracked, free on every order." },
                { q: "Are they good for all-day wear?", a: "Yes. The cushioned sole and soft insole make them a popular choice for long days walking, commuting or standing." },
                { q: "Do they help with plantar fasciitis or arch pain?", a: "Yes. The contoured memory foam insole provides exceptional arch support, and our podiatrist-recommended design helps relieve pressure on the plantar fascia." },
                { q: "How does Buy 1 Get 1 Free work?", a: "Choose your first pair, then pick your free second pair — each with its own colour and UK size. Both pairs are added to the same order and ship together." },
                { q: "What sizes are available?", a: "On Cloud 6 is available in UK 4 through UK 10, including half sizes. The fit is true to size — order your regular sneaker size." },
                { q: "What is your return policy?", a: "We offer a 30-day money-back guarantee. If On Cloud 6 isn't the most comfortable sneaker you've ever worn, return them for a full refund — no questions asked." },
              ].map((faq, i) => (
                <details key={i} className="group border border-border rounded-2xl overflow-hidden">
                  <summary className="flex items-center justify-between p-4 cursor-pointer font-bold text-sm">
                    {faq.q}
                    <ChevronR className="w-4 h-4 transition-transform group-open:rotate-90 flex-shrink-0" />
                  </summary>
                  <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{faq.a}</div>
                </details>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="py-10 border-t border-border text-center">
            <div className="bg-secondary rounded-3xl p-8 max-w-md mx-auto">
              <Package className="w-10 h-10 text-foreground mx-auto mb-3" />
              <h2 className="text-xl font-extrabold mb-1">Two Pairs. One Price.</h2>
              <p className="text-sm text-muted-foreground mb-4">Buy 1 Get 1 Free · UK Local Express Shipping · 30-Day Guarantee</p>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex h-[52px] px-10 rounded-2xl bg-foreground text-background font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] transition-all shadow-[0_16px_35px_rgba(0,0,0,0.15)] gap-2"
              >
                <Zap className="w-4 h-4" />
                Get 2 Pairs — {fmt(CLOUDMAX_BOGO_PRICE)}
              </button>
            </div>
          </section>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
};

export default CloudMaxPage;
