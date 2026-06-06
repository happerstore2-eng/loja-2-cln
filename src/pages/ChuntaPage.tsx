import { useState, useEffect, useMemo, useRef } from "react";
import { Loader2, Star, Check, ShieldCheck, Truck, Clock, ChevronLeft, ChevronRight, Zap, Package, Award, Timer, Gift, ChevronRight as ChevronR, Plus } from "lucide-react";
import { buildCheckoutPermalink, getMainCheckoutVariantId } from "@/lib/checkoutMapping";
import { toast } from "sonner";
import smartwatchPro from "@/assets/smartwatch-gift.png";

import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LowStockBadge } from "@/components/LowStockBadge";
import { useLocaleStore } from "@/stores/localeStore";
import { formatPrice } from "@/lib/currency";


import chuntaWhiteBlue from "@/assets/chunta-white-blue.png";
import chuntaBeigeOrange from "@/assets/chunta-beige-orange.png";
import chuntaGreen from "@/assets/chunta-green.png";
import chuntaMintPurple from "@/assets/chunta-mint-purple.png";
import chuntaOrange from "@/assets/chunta-orange.png";
import chuntaHero from "@/assets/chunta-hero.png";
import chuntaComfortTech from "@/assets/chunta-comfort-tech.png";
import chuntaMain from "@/assets/chunta-hero-banner.png";
import chuntaHeroArt from "@/assets/chunta-hero-art.jpg";
import chuntaOnfoot from "@/assets/chunta-onfoot.png";
import chuntaWater from "@/assets/chunta-water.png";
import chuntaFeetVideo from "@/assets/chunta-feet-video.mov";
import smartwatchGift from "@/assets/smartwatch-gift.png";
import sunglassesWhite from "@/assets/sunglasses-white.png";
import sunglassesPink from "@/assets/sunglasses-pink.png";
import sunglassesBlack from "@/assets/sunglasses-black.png";
import cloudComfortSocksImg from "@/assets/cloud-comfort-socks.png";
import insolesUltraMaxImg from "@/assets/insoles-ultra-max.jpeg";
import shippingProtectionImg from "@/assets/shipping-protection.webp";
import chuntaReview1 from "@/assets/chunta-review1.png";
import chuntaReview2 from "@/assets/chunta-review2.png";
import chuntaReview3 from "@/assets/chunta-review3.png";
import videoReview from "@/assets/video-review.mp4";
import chuntaReview4 from "@/assets/chunta-review4.png";
import chuntaReview5 from "@/assets/chunta-review5.png";
import chuntaReview6 from "@/assets/chunta-review6.png";
import drChenPodiatrist from "@/assets/dr-chen-podiatrist.jpg";
import { pickInsoleVariantForShoeSize, SOCKS_VARIANT_ID } from "@/lib/insoleVariants";

const SUNGLASSES_COLORS = [
  { id: "white", name: "White", image: sunglassesWhite, variantId: "43209147449434" },
  { id: "pink", name: "Pink", image: sunglassesPink, variantId: "43209147482202" },
  { id: "black", name: "Black", image: sunglassesBlack, variantId: "43209147514970" },
];

// EUR-equivalent countries
const EUR_COUNTRIES = new Set([
  'DE','FR','IT','ES','PT','NL','BE','AT','FI','IE','GR','LU','SK','SI','EE','LV','LT','MT','CY','HR',
]);
const isEurCurrency = (currency: string) => currency === 'EUR';
const BRAND = "PANTHARI";

const COLORS = [
  { id: "white-blue", name: "Arctic Blue", image: chuntaWhiteBlue },
  { id: "beige-orange", name: "Flame Red", image: chuntaBeigeOrange },
  { id: "green", name: "Neon Green", image: chuntaGreen },
  { id: "mint-purple", name: "Blue Ice", image: chuntaMintPurple },
  { id: "orange", name: "Sunset", image: chuntaOrange },
];

const SIZES = ["US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 13"];

const BUNDLES = [
  { id: "chunta-1x", qty: 1, label: "1 Pair", price: 99, compareAt: 189, savings: 90, tag: null },
  { id: "chunta-2x", qty: 2, label: "2 Pairs", price: 159, compareAt: 378, savings: 219, tag: "Most Popular" },
  { id: "chunta-3x", qty: 3, label: "3 Pairs", price: 199, compareAt: 567, savings: 368, tag: "Best Value" },
];

const GALLERY_IMAGES = [chuntaWhiteBlue, chuntaBeigeOrange, chuntaGreen, chuntaMintPurple, chuntaOrange, chuntaHero, chuntaOnfoot, chuntaWater];

const COLOR_TO_HANDLE: Record<string, string> = {
  "white-blue": "chunta-arctic-blue",
  "beige-orange": "chunta-flame-red",
  "green": "chunta-neon-green",
  "mint-purple": "chunta-blue-ice",
  "orange": "chunta-flame-red",
};

interface UnitSelection {
  color: string;
  size: string;
}

const VideoReviewSection = ({ videoSrc }: { videoSrc: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  const handleToggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.muted = false;
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  return (
    <section className="py-8 border-t border-border">
      <div className="text-center mb-5">
        <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">Real Customer</span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">See Chonta in Action</h2>
      </div>
      <div className="rounded-3xl overflow-hidden bg-black max-w-md mx-auto relative">
        <video
          ref={videoRef}
          src={videoSrc}
          loop
          playsInline
          controls={false}
          preload="metadata"
          className="w-full h-auto"
          onClick={handleToggle}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />
        {!isPlaying && (
          <button
            type="button"
            aria-label="Play video"
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center bg-black/30 active:bg-black/40 transition-colors z-10"
          >
            <span className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-xl">
              <svg viewBox="0 0 24 24" className="w-7 h-7 ml-1 fill-black"><path d="M8 5v14l11-7z"/></svg>
            </span>
          </button>
        )}
      </div>
      <p className="text-[10px] text-center text-muted-foreground mt-2">{isPlaying ? "Tap video to pause" : "Tap to play with sound"}</p>
    </section>
  );
};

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

const ProductImageCarousel = ({ images, title, activeIndex }: { images: string[]; title: string; activeIndex?: number }) => {
  const [current, setCurrent] = useState(0);
  useEffect(() => { if (typeof activeIndex === "number") setCurrent(activeIndex); }, [activeIndex]);
  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div className="flex h-full transition-transform duration-350 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={i} src={img} alt={`${title} - ${i + 1}`} className="w-full h-full object-cover flex-shrink-0" loading={i === 0 ? "eager" : "lazy"} />
          ))}
        </div>
      </div>
      <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <ChevronR className="w-4 h-4" />
      </button>
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-background/75 backdrop-blur-sm rounded-full px-2.5 py-1.5 z-10">
        {images.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${current === i ? "bg-foreground scale-110" : "bg-foreground/25"}`} />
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

/* ── Size selector (collapsible dropdown box) ── */
const SizeDropdown = ({ sizes, selected, onChange }: { sizes: string[]; selected: string; onChange: (s: string) => void }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 border-border bg-background text-sm font-bold hover:border-foreground transition-all"
      >
        <span>Size: <span className="font-extrabold">{selected}</span></span>
        <ChevronR className={`w-4 h-4 transition-transform ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="absolute z-30 left-0 right-0 mt-2 rounded-xl border-2 border-border bg-background shadow-xl p-2 grid grid-cols-4 gap-2 max-h-64 overflow-auto">
          {sizes.map(s => (
            <button
              key={s}
              type="button"
              onClick={() => { onChange(s); setOpen(false); }}
              className={`px-2 py-2.5 rounded-lg border text-xs font-semibold transition-all ${
                selected === s
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-background hover:border-foreground"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Per-unit color/size selector for bundles ── */
const UnitSelector = ({ unitIndex, selection, onChange }: { unitIndex: number; selection: UnitSelection; onChange: (s: UnitSelection) => void }) => {
  const color = COLORS.find(c => c.id === selection.color)!;
  return (
    <div className="bg-secondary/50 border border-border rounded-xl p-3 space-y-2.5">
      <p className="text-xs font-bold">Pair {unitIndex + 1}: <span className="text-muted-foreground font-medium">{color.name} · {selection.size}</span></p>
      <div className="grid grid-cols-5 gap-2">
        {COLORS.map(c => (
          <button
            key={c.id}
            onClick={() => onChange({ ...selection, color: c.id })}
            className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${selection.color === c.id ? "border-foreground shadow-md" : "border-transparent hover:border-foreground/20"}`}
          >
            <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      <SizeDropdown sizes={SIZES} selected={selection.size} onChange={(s) => onChange({ ...selection, size: s })} />
    </div>
  );
};

const ChuntaPage = () => {
  const [selectedColor, setSelectedColor] = useState("white-blue");
  const [colorPicked, setColorPicked] = useState(false);
  const [selectedSize, setSelectedSize] = useState("US 9");
  const [selectedBundle, setSelectedBundle] = useState("chunta-1x");
  const [loading, setLoading] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [unitSelections, setUnitSelections] = useState<UnitSelection[]>([
    { color: "white-blue", size: "US 9" },
    { color: "beige-orange", size: "US 9" },
    { color: "green", size: "US 9" },
  ]);

  // Inline upsells (one-click toggles)
  const [addSocks, setAddSocks] = useState(false);
  const [addInsoles, setAddInsoles] = useState(false);
  const [addSmartwatch, setAddSmartwatch] = useState(true); // free gift, on by default
  const [addShippingProtection, setAddShippingProtection] = useState(true);

  const countdown = useCountdown();

  const currency = useLocaleStore((s) => s.currency);
  const setCurrency = useLocaleStore((s) => s.setCurrency);
  const detectLocale = useLocaleStore((s) => s.detectLocale);
  useEffect(() => { detectLocale(); }, [detectLocale]);
  useEffect(() => { if (currency === 'EUR') setCurrency('USD'); }, [currency, setCurrency]);

  useEffect(() => {
    const onScroll = () => setShowScrollBtn(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isEur = false;
  const fmt = (amountUsd: number) => `$${amountUsd}`;

  const bundle = BUNDLES.find(b => b.id === selectedBundle)!;
  const color = COLORS.find(c => c.id === selectedColor)!;
  const discount = Math.round(((bundle.compareAt - bundle.price) / bundle.compareAt) * 100);

  // Sync unit 1 with main selectors
  useEffect(() => {
    setUnitSelections(prev => {
      const next = [...prev];
      next[0] = { color: selectedColor, size: selectedSize };
      return next;
    });
  }, [selectedColor, selectedSize]);

  const heroImages = [chuntaMain, ...COLORS.map(c => c.image), chuntaHero, chuntaOnfoot, chuntaWater];
  const activeImageIndex = colorPicked ? COLORS.findIndex(c => c.id === selectedColor) + 1 : undefined;

  // Total with upsells
  const socksPrice = 12.9;
  const insolesPrice = 18.9;
  const shippingProtPrice = 8.9;
  const upsellTotal =
    (addSocks ? socksPrice : 0) +
    (addInsoles ? insolesPrice : 0) +
    (addShippingProtection ? shippingProtPrice : 0);
  const grandTotal = bundle.price + upsellTotal;

  const handleBuyNow = async () => {
    setLoading(true);
    try {
      const items: Array<{ checkoutVariantId: string; quantity: number; handle: string }> = [];

      // Bundle pairs
      for (let i = 0; i < bundle.qty; i++) {
        const u = unitSelections[i];
        const handle = COLOR_TO_HANDLE[u.color] || "chunta-arctic-blue";
        const variantId = getMainCheckoutVariantId(handle, u.size);
        if (!variantId) {
          toast.error("Variant not available. Please pick another size.");
          setLoading(false);
          return;
        }
        items.push({ checkoutVariantId: variantId, quantity: 1, handle });
      }

      // 6x Cloud Comfort Socks upsell
      if (addSocks) {
        items.push({
          checkoutVariantId: SOCKS_VARIANT_ID,
          quantity: 1,
          handle: "cloud-comfort-socks-6pack",
        });
      }

      // Ultra Max Comfort Insoles upsell (auto-pick size from main selection)
      if (addInsoles) {
        const ins = pickInsoleVariantForShoeSize(selectedSize);
        items.push({
          checkoutVariantId: ins.variantId,
          quantity: 1,
          handle: "4d-cloud-comfort-insoles",
        });
      }

      // Free smartwatch gift (only with 2+ pairs)
      if (addSmartwatch && bundle.qty >= 2) {
        items.push({
          checkoutVariantId: `gid://shopify/ProductVariant/43208643117146`,
          quantity: 1,
          handle: "chunta-smartwatch",
        });
      }

      // Shipping Protection (Chonta store variant — adjust id if different)
      if (addShippingProtection) {
        items.push({
          checkoutVariantId: `gid://shopify/ProductVariant/59563444535377`,
          quantity: 1,
          handle: "chunta-shipping-protection",
        });
      }

      let url = buildCheckoutPermalink(items);

      // Bundle discount codes (configured on Chonta store: OFFCHONTA2 / OFFCHONTA3)
      if (bundle.qty >= 2) {
        url += (url.includes('?') ? '&' : '?') + `discount=OFFCHONTA${bundle.qty}`;
      }

      window.location.href = url;
    } catch (e) {
      console.error('[chunta:buyNow] failed', e);
      toast.error("Checkout failed. Please try again.");
      setLoading(false);
    }
  };


  const reviews = [
    { name: "Marcus J.", text: "I'm on my feet 12 hours a day at the hospital. These are the only shoes that don't leave my feet aching by the end of my shift. Pure cloud comfort.", date: "March 2026", verified: true, image: chuntaReview1 },
    { name: "Elena R.", text: "I have plantar fasciitis and these are LIFE-CHANGING. The memory foam insole molds perfectly to my arch. Zero pain after walking all day.", date: "April 2026", verified: true, image: chuntaReview2 },
    { name: "Jessica K.", text: "Got the 3-pack for the whole family. My mom (62) says they're the most comfortable shoes she's ever worn. Walking around feels like floating.", date: "March 2026", verified: true, image: chuntaReview3 },
    { name: "Sarah L.", text: "I work retail and used to come home with swollen feet every night. Two weeks in Chonta and that's completely gone. Cannot recommend enough.", date: "February 2026", verified: true, image: chuntaReview4 },
    { name: "Tyler P.", text: "Unboxing felt premium — the packaging, the colorway, the cushioning. Hands down the comfiest pair I own and they look great with everything.", date: "May 2026", verified: true, image: chuntaReview5 },
    { name: "Marco D.", text: "Wore them straight out of the box for a full day walking the city. Zero break-in needed, soles feel like clouds. Easily my new daily.", date: "May 2026", verified: true, image: chuntaReview6 },
    { name: "James W.", text: "Travelled through 4 cities in Europe walking 25,000+ steps a day in these. Zero blisters, zero soreness. The cushioning is genuinely incredible.", date: "April 2026", verified: true },
    { name: "Aisha B.", text: "Was paying $200+ for premium walking shoes. Chonta is just as comfortable — honestly more so. My back pain from standing has disappeared too.", date: "March 2026", verified: true },
    { name: "David T.", text: "As a nurse working 14-hour shifts, finding the right shoe is everything. After trying Chonta, I ordered two more pairs immediately. Game changer.", date: "May 2026", verified: true },
    { name: "Rachel M.", text: "I bought these for my husband who has wide feet and can never find sneakers that fit. He says they're like walking on pillows. Best gift ever.", date: "May 2026", verified: true },
    { name: "Kenji S.", text: "I'm a delivery driver doing 15+ hours daily. These sneakers cut my end-of-day foot fatigue by at least 70%. Ordering the other colorways now.", date: "April 2026", verified: true },
    { name: "Olivia C.", text: "I suffer from heel spurs and have tried every orthopedic brand out there. Chonta is the first shoe where I don't feel the ground pounding through my feet.", date: "May 2026", verified: true },
    { name: "Antonio G.", text: "Wore them hiking on rocky trails in Portugal last weekend. My usual hiking boots left blisters but the Chonta was flawless. The grip is surprising.", date: "April 2026", verified: true },
    { name: "Priya N.", text: "I teach yoga and fitness classes 6 days a week. Standing on concrete floors all day used to wreck my knees. The arch support in these is next level.", date: "May 2026", verified: true },
    { name: "Tom H.", text: "Took a 3-week trip through Southeast Asia with only these shoes. Temple stairs, city walking, light trekking — they handled everything. Still look new.", date: "March 2026", verified: true },
    { name: "Nina F.", text: "My podiatrist recommended I try these for my flat feet. Two months later and I'm ordering my third pair. My gait has noticeably improved too.", date: "May 2026", verified: true },
    { name: "Leo B.", text: "I'm a chef standing at the pass for 10+ hours. These replaced my clogs and my feet have never been happier. Breathable too — no more hot feet.", date: "April 2026", verified: true },
    { name: "Amanda K.", text: "Bought the Arctic Blue for spring and got stopped three times in one week asking what brand they were. The style AND comfort combo is unreal.", date: "May 2026", verified: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        {/* Urgency banner */}
        <div className="bg-foreground text-background text-center py-2.5 px-4">
          <p className="text-xs font-bold flex items-center justify-center gap-2">
            <Timer className="w-3.5 h-3.5" />
            <span>Flash Sale ends in: {String(countdown.h).padStart(2, "0")}:{String(countdown.m).padStart(2, "0")}:{String(countdown.s).padStart(2, "0")}</span>
            <span className="mx-1">·</span>
            <span>Up to {discount}% OFF</span>
          </p>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          {/* Hero Product */}
          <div className="mt-5 mb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="aspect-square rounded-3xl overflow-hidden bg-secondary">
                <ProductImageCarousel images={heroImages} title="Chonta" activeIndex={activeImageIndex} />
              </div>

              <div className="flex flex-col gap-3.5 py-1">
                <div>
                  <h1 className="text-[22px] sm:text-[28px] font-extrabold leading-[1.15]">
                    Panthari® Chonta<br />Orthopedic Sneakers
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1.5">Memory Foam Insole · Cloud Cushioning · All-Day Support</p>
                </div>

                <button type="button" onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })} className="text-left">
                  <StarRow rating="4.9" count="2,431 reviews" />
                </button>

                <div className="flex items-baseline gap-3">
                  <span className="text-[32px] font-extrabold leading-none">{fmt(bundle.price)}</span>
                  <span className="text-base text-muted-foreground line-through">{fmt(bundle.compareAt)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </div>

                {/* Bundle Selector */}
                <div className="space-y-2 pt-1">
                  <label className="text-xs font-bold tracking-wider uppercase block">Choose your bundle</label>
                  <div className="grid grid-cols-3 gap-2">
                    {BUNDLES.map(b => {
                      const active = selectedBundle === b.id;
                      const perPair = Math.round(b.price / b.qty);
                      return (
                        <button
                          key={b.id}
                          onClick={() => setSelectedBundle(b.id)}
                          className={`relative text-left rounded-xl border-2 p-3 transition-all ${active ? "border-[rgb(51,136,80)] bg-[rgb(51,136,80)]/5 shadow-md" : "border-border bg-background hover:border-foreground/30"}`}
                        >
                          {b.tag && (
                            <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-orange-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase whitespace-nowrap">{b.tag}</span>
                          )}
                          <p className="text-[11px] font-extrabold uppercase tracking-wide">{b.label}</p>
                          <p className="text-lg font-extrabold mt-0.5">${b.price}</p>
                          <p className="text-[10px] text-muted-foreground line-through">${b.compareAt}</p>
                          <p className="text-[9px] text-muted-foreground mt-0.5">${perPair}/pair</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Per-pair color + size selectors */}
                <div className="space-y-2 pt-1">
                  <label className="text-xs font-bold tracking-wider uppercase block">
                    {bundle.qty === 1 ? "Pick color & size" : `Customize your ${bundle.qty} pairs`}
                  </label>
                  {bundle.qty === 1 ? (
                    <>
                      <div className="grid grid-cols-5 gap-2">
                        {COLORS.map(c => (
                          <button
                            key={c.id}
                            onClick={() => { setSelectedColor(c.id); setColorPicked(true); }}
                            className={`aspect-square rounded-2xl overflow-hidden border-2 transition-all ${selectedColor === c.id ? "border-foreground shadow-lg scale-[1.02]" : "border-border hover:border-foreground/30"}`}
                            aria-label={c.name}
                          >
                            <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                      <SizeDropdown sizes={SIZES} selected={selectedSize} onChange={setSelectedSize} />
                    </>
                  ) : (
                    <div className="space-y-2">
                      {Array.from({ length: bundle.qty }).map((_, idx) => (
                        <UnitSelector
                          key={idx}
                          unitIndex={idx}
                          selection={unitSelections[idx]}
                          onChange={(s) => {
                            setUnitSelections(prev => {
                              const next = [...prev];
                              next[idx] = s;
                              if (idx === 0) { setSelectedColor(s.color); setSelectedSize(s.size); setColorPicked(true); }
                              return next;
                            });
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Inline One-Click Upsells */}
                <div className="space-y-2 pt-1">
                  <label className="text-xs font-bold tracking-wider uppercase block flex items-center gap-2">
                    <Gift className="w-3.5 h-3.5 text-orange-600" /> Add to your order
                  </label>

                  {/* 6x Cloud Comfort Socks one-click upsell */}
                  <button
                    type="button"
                    onClick={() => setAddSocks(v => !v)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${addSocks ? "border-[rgb(51,136,80)] bg-[rgb(51,136,80)]/5" : "border-border bg-background"}`}
                  >
                    <div className="w-14 h-14 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                      <img src={cloudComfortSocksImg} alt="6x Cloud Comfort Socks" className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-extrabold leading-tight">6x Pairs of Cloud Comfort Socks</p>
                      <p className="text-[11px] text-muted-foreground">Breathable cushioned — One size fits all</p>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-sm font-extrabold text-emerald-700">$12.90</span>
                        <span className="text-[10px] text-muted-foreground line-through">$36.90</span>
                        <span className="text-[9px] font-bold text-orange-600 bg-orange-100 px-1 rounded">-65%</span>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${addSocks ? "bg-[rgb(51,136,80)] border-[rgb(51,136,80)] text-white" : "border-border"}`}>
                      {addSocks ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-muted-foreground" />}
                    </div>
                  </button>

                  {/* Ultra Max Comfort Insoles one-click upsell */}
                  <button
                    type="button"
                    onClick={() => setAddInsoles(v => !v)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${addInsoles ? "border-[rgb(51,136,80)] bg-[rgb(51,136,80)]/5" : "border-border bg-background"}`}
                  >
                    <div className="w-14 h-14 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                      <img src={insolesUltraMaxImg} alt="Ultra Max Comfort Insoles" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-extrabold leading-tight">Ultra Max Comfort Insoles</p>
                      <p className="text-[11px] text-muted-foreground">4D cloud foam — sized to your pick</p>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-sm font-extrabold text-emerald-700">$18.90</span>
                        <span className="text-[10px] text-muted-foreground line-through">$59.00</span>
                        <span className="text-[9px] font-bold text-orange-600 bg-orange-100 px-1 rounded">-68%</span>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${addInsoles ? "bg-[rgb(51,136,80)] border-[rgb(51,136,80)] text-white" : "border-border"}`}>
                      {addInsoles ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-muted-foreground" />}
                    </div>
                  </button>

                  {/* Free Smartwatch (only with 2+ pairs) */}
                  {bundle.qty >= 2 && (
                    <button
                      type="button"
                      onClick={() => setAddSmartwatch(v => !v)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${addSmartwatch ? "border-[rgb(51,136,80)] bg-[rgb(51,136,80)]/5" : "border-border bg-background"}`}
                    >
                      <div className="w-14 h-14 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                        <img src={smartwatchPro} alt="Smartwatch" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-extrabold leading-tight">Premium Smartwatch</p>
                        <p className="text-[11px] text-muted-foreground">Free gift with 2+ pairs</p>
                        <div className="flex items-baseline gap-1.5 mt-0.5">
                          <span className="text-sm font-extrabold text-emerald-700">FREE</span>
                          <span className="text-[10px] text-muted-foreground line-through">$129</span>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${addSmartwatch ? "bg-[rgb(51,136,80)] border-[rgb(51,136,80)] text-white" : "border-border"}`}>
                        {addSmartwatch ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-muted-foreground" />}
                      </div>
                    </button>
                  )}

                  {/* Shipping Protection */}
                  <button
                    type="button"
                    onClick={() => setAddShippingProtection(v => !v)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left ${addShippingProtection ? "border-[rgb(51,136,80)] bg-[rgb(51,136,80)]/5" : "border-border bg-background"}`}
                  >
                    <div className="w-14 h-14 rounded-lg bg-secondary overflow-hidden flex-shrink-0">
                      <img src={shippingProtectionImg} alt="Shipping Protection" className="w-full h-full object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-extrabold leading-tight">Shipping Protection</p>
                      <p className="text-[11px] text-muted-foreground">Insure against loss, theft & damage</p>
                      <div className="flex items-baseline gap-1.5 mt-0.5">
                        <span className="text-sm font-extrabold">$8.90</span>
                        <span className="text-[10px] text-muted-foreground">Recommended</span>
                      </div>
                    </div>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${addShippingProtection ? "bg-[rgb(51,136,80)] border-[rgb(51,136,80)] text-white" : "border-border"}`}>
                      {addShippingProtection ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-muted-foreground" />}
                    </div>
                  </button>
                </div>

                {/* Total + Buy Now */}
                <div className="pt-2 border-t border-border space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Total</span>
                    <span className="text-xl font-extrabold">${grandTotal.toFixed(2)}</span>
                  </div>
                  <button
                    onClick={handleBuyNow}
                    disabled={loading}
                    className="w-full h-[56px] rounded-2xl bg-[rgb(51,136,80)] text-white font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(51,136,80,0.25)] animate-soft-pulse"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                      <>
                        <Zap className="w-4 h-4" />
                        Buy Now — Secure Checkout
                      </>
                    )}
                  </button>
                </div>

                <LowStockBadge seed1={88} seed2={13} />

                <div className="flex items-center gap-4 text-[11px] text-muted-foreground pt-2 border-t border-border">
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Free Shipping</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Authentic Product</span>
                  <span className="flex items-center gap-1"><Check className="w-3 h-3 text-green-500" /> Money-Back Guarantee</span>
                </div>

              </div>
            </div>
          </div>

          {/* Social proof bar */}
          <div className="flex items-center justify-center gap-6 py-5 border-y border-border text-center">
            {[
              { num: "25,000+", label: "Happy Feet" },
              { num: "4.9★", label: "Avg Rating" },
              { num: "97%", label: "Would Recommend" },
              { num: "12hrs", label: "All-Day Comfort" },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-lg font-extrabold">{s.num}</p>
                <p className="text-[10px] text-muted-foreground font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Doctor Recommendation — compact */}
          <section className="py-6">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 max-w-md mx-auto">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-blue-200 flex-shrink-0">
                  <img src={drChenPodiatrist} alt="Dr. Michael Chen, Podiatrist" width={512} height={512} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="inline-block text-[9px] font-bold text-blue-700 uppercase tracking-wider bg-blue-100 px-1.5 py-0.5 rounded-full mb-1">Doctor Recommended</span>
                  <p className="text-[11px] leading-snug italic mb-1">
                    "The memory foam insole and cloud cushioning make Chonta the most comfortable everyday sneaker I've prescribed."
                  </p>
                  <p className="text-[10px] font-bold">Dr. Michael Chen, DPM <span className="font-normal text-muted-foreground">· Board-Certified Podiatrist</span></p>
                </div>
              </div>
            </div>
          </section>

          {/* Body Alignment Story */}
          <section className="py-10 border-t border-border">
            <div className="max-w-2xl mx-auto">
              <div className="text-center mb-6">
                <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">FULL-BODY COMFORT</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Your Feet Affect Everything</h2>
              </div>

              <p className="text-sm leading-relaxed text-center mb-5">
                Your feet are the foundation of your body. When out of alignment, the pain travels <span className="font-bold">all the way up</span> — through ankles, knees, hips and lower back.
              </p>

              <div className="rounded-3xl overflow-hidden mb-5 aspect-square bg-secondary/30">
                <video src={chuntaFeetVideo} autoPlay muted loop playsInline className="w-full h-full object-cover" />
              </div>

              <p className="text-sm leading-relaxed text-center mb-5">
                Chonta's biomechanical footbed restores your natural alignment from the first step — <span className="font-bold">less pain everywhere</span>: lighter legs, happier knees, effortless posture.
              </p>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { stat: "87%", label: "Impact Absorbed" },
                  { stat: "92%", label: "Report Less Pain" },
                  { stat: "12hrs+", label: "All-Day Comfort" },
                ].map((s, i) => (
                  <div key={i} className="text-center bg-secondary/50 rounded-xl p-3">
                    <p className="text-xl font-extrabold text-orange-600">{s.stat}</p>
                    <p className="text-[10px] text-muted-foreground font-medium leading-tight mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Video Review */}
          <VideoReviewSection videoSrc={videoReview} />

          {/* Pain Relief — Problems Solved */}

          <section className="py-12 border-t border-border">
            <div className="text-center mb-7">
              <span className="inline-block bg-orange-100 text-orange-700 text-[10px] font-extrabold uppercase tracking-[0.2em] px-3 py-1 rounded-full">END THE PAIN</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-3 leading-[1.05]">Say Goodbye to<br />Daily Aches</h2>
              <p className="text-sm text-muted-foreground mt-3 max-w-md mx-auto leading-relaxed">
                Flat soles and zero arch support force your body to absorb shock that should be cushioned.
              </p>
            </div>

            <div className="rounded-3xl overflow-hidden mb-6 bg-secondary">
              <img src={chuntaComfortTech} alt="Chonta comfort tech" className="w-full h-auto object-contain" loading="lazy" />
            </div>

            <p className="text-sm text-muted-foreground max-w-md mx-auto leading-relaxed text-center mb-8">
              Chonta protects your body from the ground up — absorbing up to <span className="font-bold text-foreground">87% of impact</span> at every step.
            </p>

            <div className="space-y-3">
              {[
                { emoji: "🦵", title: "Leg & Calf Fatigue", problem: "Hard flat soles overwork your calves, leaving legs heavy by midday.", solution: "Cloud cushioning reduces muscle strain by up to 40%." },
                { emoji: "🦴", title: "Knee Pain", problem: "Each step sends 3-5x your body weight into your knee joints.", solution: "Triple-density foam disperses impact, easing the load on your knees." },
                { emoji: "🧘", title: "Lower Back Pain", problem: "Misaligned feet pull on your lower back muscles all day.", solution: "Contoured arch support realigns your stance so your spine sits naturally." },
                { emoji: "🦶", title: "Plantar Fasciitis", problem: "Lack of arch support causes sharp stabbing pain — especially in the morning.", solution: "Memory foam cradles your arch and heel, supporting the fascia." },
                { emoji: "🏃", title: "Hip Discomfort", problem: "Poor support creates a slight limp pattern that strains your hips.", solution: "Balanced cushioning evens out your gait, freeing your hips to move." },
                { emoji: "💨", title: "Swollen Feet & Ankles", problem: "Tight, unsupportive shoes restrict circulation, leaving feet swollen.", solution: "Breathable knit expands with your feet and promotes airflow." },
              ].map((p, i) => (
                <div key={i} className="relative bg-card border border-border rounded-2xl p-5 overflow-hidden shadow-sm">
                  <div className="absolute -right-4 -top-4 text-7xl opacity-[0.07] select-none">{p.emoji}</div>
                  <div className="relative flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 rounded-full bg-secondary flex items-center justify-center text-2xl flex-shrink-0">
                      {p.emoji}
                    </div>
                    <h3 className="font-extrabold text-base leading-tight">{p.title}</h3>
                  </div>
                  <div className="relative space-y-2.5">
                    <div className="flex gap-2.5">
                      <span className="flex-shrink-0 w-1 rounded-full bg-red-400" />
                      <div className="flex-1">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-red-600 mb-0.5">Problem</p>
                        <p className="text-[13px] text-muted-foreground leading-relaxed">{p.problem}</p>
                      </div>
                    </div>
                    <div className="flex gap-2.5">
                      <span className="flex-shrink-0 w-1 rounded-full bg-green-500" />
                      <div className="flex-1">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-green-600 mb-0.5">Chonta Fix</p>
                        <p className="text-[13px] text-foreground leading-relaxed">{p.solution}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>





          {/* On-foot section */}
          <section className="py-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-3xl overflow-hidden bg-secondary/30 aspect-square">
                <img src={chuntaOnfoot} alt="Chonta on foot" className="w-full h-full object-contain" loading="lazy" />
              </div>
              <div className="rounded-3xl overflow-hidden bg-secondary/30 aspect-square">
                <img src={chuntaWater} alt="Chonta water-resistant" className="w-full h-full object-contain" loading="lazy" />
              </div>
            </div>
          </section>

          {/* Comparison table */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">COMPARISON</span>
              <h2 className="text-2xl font-extrabold mt-1">Chonta vs The Competition</h2>
            </div>
            <div className="max-w-md mx-auto rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-foreground text-background">
                    <th className="text-left p-3 font-bold text-xs">Feature</th>
                    <th className="p-3 font-bold text-xs">Chonta</th>
                    <th className="p-3 font-bold text-xs text-background/70">Others</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Memory Foam Insole", true, "Basic"],
                    ["Cloud Cushioning", true, "Standard"],
                    ["Doctor Recommended", true, false],
                    ["All-Day Comfort", "12hrs+", "4-6hrs"],
                    ["Price", "$99", "$200+"],
                    ["Free Shipping", true, false],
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


          <section id="reviews" className="py-10 border-t border-border scroll-mt-20">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">REVIEWS</span>
              <h2 className="text-2xl font-extrabold mt-1">Real Comfort Stories</h2>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {reviews.map((r, i) => (
                <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden">
                  {r.image && (
                    <img src={r.image} alt={`Review by ${r.name}`} className="w-full aspect-square object-cover" loading="lazy" />
                  )}
                  <div className="p-4">
                    <div className="flex items-center gap-0.5 mb-2">
                      {[...Array(5)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}
                    </div>
                    <p className="text-[13px] leading-relaxed mb-3">{r.text}</p>
                    <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="font-bold">{r.name}</span>
                      <span>{r.date}</span>
                    </div>
                    {r.verified && (
                      <div className="flex items-center gap-1 mt-1.5">
                        <Check className="w-3 h-3 text-green-500" />
                        <span className="text-[10px] text-muted-foreground">Verified Purchase</span>
                      </div>
                    )}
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
                { q: "What makes Chonta so comfortable?", a: "Chonta combines a memory foam insole, multi-layer cloud cushioning, and a breathable knit upper. Together, they cradle your feet and absorb impact at every step — perfect for all-day wear." },
                { q: "Are Chonta good for people who stand all day?", a: "Absolutely. Nurses, teachers, retail workers and travellers consistently tell us Chonta eliminates foot fatigue and back pain after long days on their feet. They're built for 12+ hours of continuous comfort." },
                { q: "Do they help with plantar fasciitis or arch pain?", a: "Yes. The contoured memory foam insole provides exceptional arch support, and our podiatrist-recommended design helps relieve pressure on the plantar fascia. Many customers report dramatic pain reduction." },
                { q: "What sizes are available?", a: "Chonta is available in US sizes 7 through 13, including half sizes. The fit is true to size — we recommend ordering your regular sneaker size." },
                { q: "Can I wear them every day?", a: "That's exactly what they're made for. Chonta is the perfect daily sneaker — comfortable enough for errands, walks, work, travel, and casual outings. The cushioning actually gets better the more you wear them." },
                { q: "What is your return policy?", a: "We offer a 30-day money-back guarantee. If Chonta isn't the most comfortable sneaker you've ever worn, return them for a full refund — no questions asked." },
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
              <h2 className="text-xl font-extrabold mb-1">Comfort You Can Feel All Day.</h2>
              <p className="text-sm text-muted-foreground mb-4">Free Shipping · 30-Day Guarantee · Doctor Recommended</p>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex h-[52px] px-10 rounded-2xl bg-foreground text-background font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] transition-all shadow-[0_16px_35px_rgba(0,0,0,0.15)] gap-2"
              >
                <Zap className="w-4 h-4" />
                Shop Now
              </button>
            </div>
          </section>
        </div>
      </main>

      {/* Floating scroll-to-product CTA */}
      {showScrollBtn && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 h-[52px] px-8 rounded-full bg-foreground text-background font-bold text-sm tracking-wide shadow-[0_8px_28px_rgba(0,0,0,0.35)] flex items-center gap-2"
        >
          Shop Now
          <ChevronR className="w-4 h-4 rotate-[-90deg]" />
        </button>
      )}

      <Footer />
    </div>
  );
};

export default ChuntaPage;
