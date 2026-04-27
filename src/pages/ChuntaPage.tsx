import { useState, useEffect, useMemo } from "react";
import { Loader2, Star, Check, ShieldCheck, Truck, Clock, ChevronLeft, ChevronRight, Zap, Package, Award, Timer, Gift, ChevronRight as ChevronR } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { AnnouncementBar } from "@/components/AnnouncementBar";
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
import chuntaTech from "@/assets/chunta-tech.png";
import chuntaHero from "@/assets/chunta-hero.png";
import chuntaHeroArt from "@/assets/chunta-hero-art.jpg";
import chuntaLifestyle from "@/assets/chunta-lifestyle.png";
import chuntaOnfoot from "@/assets/chunta-onfoot.png";
import chuntaWater from "@/assets/chunta-water.png";
import smartwatchGift from "@/assets/smartwatch-gift.png";
import sunglassesWhite from "@/assets/sunglasses-white.png";
import sunglassesPink from "@/assets/sunglasses-pink.png";
import sunglassesBlack from "@/assets/sunglasses-black.png";
import chuntaReview1 from "@/assets/chunta-review1.png";
import chuntaReview2 from "@/assets/chunta-review2.png";
import chuntaReview3 from "@/assets/chunta-review3.png";
import chuntaReview4 from "@/assets/chunta-review4.png";
import drChenPodiatrist from "@/assets/dr-chen-podiatrist.jpg";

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
  { id: "white-blue", name: "Arctic Storm", image: chuntaWhiteBlue },
  { id: "beige-orange", name: "Desert Flame", image: chuntaBeigeOrange },
  { id: "green", name: "Neon Rush", image: chuntaGreen },
  { id: "mint-purple", name: "Lavender Ice", image: chuntaMintPurple },
  { id: "orange", name: "Sunset Blaze", image: chuntaOrange },
];

const SIZES = ["US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 13"];

const BUNDLES = [
  { id: "chunta-1x", qty: 1, label: "1 Pair", price: 99, compareAt: 269, savings: 170, tag: null },
  { id: "chunta-2x", qty: 2, label: "2 Pairs", price: 158, compareAt: 538, savings: 380, tag: "Most Popular" },
  { id: "chunta-3x", qty: 3, label: "3 Pairs", price: 217, compareAt: 807, savings: 590, tag: "Best Value" },
];

const GALLERY_IMAGES = [chuntaWhiteBlue, chuntaBeigeOrange, chuntaGreen, chuntaMintPurple, chuntaOrange, chuntaTech, chuntaHero, chuntaLifestyle, chuntaOnfoot, chuntaWater];

const COLOR_TO_HANDLE: Record<string, string> = {
  "white-blue": "chunta-arctic-storm",
  "beige-orange": "chunta-desert-flame",
  "green": "chunta-neon-rush",
  "mint-purple": "chunta-lavender-ice",
  "orange": "chunta-sunset-blaze",
};

interface UnitSelection {
  color: string;
  size: string;
}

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

const ProductImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [current, setCurrent] = useState(0);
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

/* ── Per-unit color/size selector for bundles ── */
const UnitSelector = ({ unitIndex, selection, onChange }: { unitIndex: number; selection: UnitSelection; onChange: (s: UnitSelection) => void }) => {
  const color = COLORS.find(c => c.id === selection.color)!;
  return (
    <div className="bg-secondary/50 border border-border rounded-xl p-3 space-y-2">
      <p className="text-xs font-bold">Pair {unitIndex + 1}: <span className="text-muted-foreground font-medium">{color.name} · {selection.size}</span></p>
      <div className="flex gap-1.5">
        {COLORS.map(c => (
          <button
            key={c.id}
            onClick={() => onChange({ ...selection, color: c.id })}
            className={`w-9 h-9 rounded-lg overflow-hidden border-2 transition-all ${selection.color === c.id ? "border-foreground shadow-sm" : "border-transparent hover:border-foreground/20"}`}
          >
            <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1">
        {SIZES.map(s => (
          <button
            key={s}
            onClick={() => onChange({ ...selection, size: s })}
            className={`text-[10px] font-semibold px-2 py-1 rounded-md border transition-all ${selection.size === s ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/30"}`}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
};

const ChuntaPage = () => {
  const [selectedColor, setSelectedColor] = useState("white-blue");
  const [selectedSize, setSelectedSize] = useState("US 9");
  const [selectedBundle, setSelectedBundle] = useState("chunta-1x");
  const [loading, setLoading] = useState(false);
  const [selectedSunglassesColor, setSelectedSunglassesColor] = useState("white");
  const [unitSelections, setUnitSelections] = useState<UnitSelection[]>([
    { color: "white-blue", size: "US 9" },
    { color: "beige-orange", size: "US 9" },
    { color: "green", size: "US 9" },
  ]);
  const addItem = useCartStore((s) => s.addItem);
  
  const countdown = useCountdown();

  const currency = useLocaleStore((s) => s.currency);
  const setCurrency = useLocaleStore((s) => s.setCurrency);
  const detectLocale = useLocaleStore((s) => s.detectLocale);
  useEffect(() => { detectLocale(); }, [detectLocale]);
  // CHUNTA is always priced in USD — reset stale EUR sessions
  useEffect(() => { if (currency === 'EUR') setCurrency('USD'); }, [currency, setCurrency]);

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

  const heroImages = [chuntaHeroArt, color.image, ...COLORS.filter(c => c.id !== selectedColor).map(c => c.image), chuntaTech, chuntaHero, chuntaLifestyle, chuntaOnfoot, chuntaWater];

  const handleAddToCart = async () => {
    setLoading(true);

    try {
      const units = unitSelections.slice(0, bundle.qty);
      const pricePerUnit = Math.round(bundle.price / bundle.qty);
      const comparePerUnit = 269;

      for (let i = 0; i < units.length; i++) {
        const u = units[i];
        const unitColor = COLORS.find(x => x.id === u.color)!;
        const unitPrice = i === units.length - 1 ? bundle.price - pricePerUnit * (units.length - 1) : pricePerUnit;

        const handle = COLOR_TO_HANDLE[u.color] || "chunta-arctic-storm";
        const sizeNorm = u.size.replace(/^US\s*/i, '');

        const shopifyFormat = {
          node: {
            id: `gid://external/chunta-${u.color}-${u.size}-${bundle.id}-${i}`,
            title: `${BRAND} CHUNTA`,
            description: "",
            handle,
            vendor: BRAND,
            productType: "Running Shoes",
            tags: ["chunta", "running"],
            priceRange: { minVariantPrice: { amount: String(unitPrice), currencyCode: "USD" } },
            images: { edges: [{ node: { url: unitColor.image, altText: `${BRAND} CHUNTA — ${unitColor.name}` } }] },
            variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/chunta-${u.color}-${sizeNorm}-${i}`, title: `${unitColor.name} / ${u.size}`, price: { amount: String(unitPrice), currencyCode: "USD" }, compareAtPrice: { amount: String(comparePerUnit), currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: unitColor.name }, { name: "Size", value: u.size }] } }] },
            options: [{ name: "Color", values: [unitColor.name] }, { name: "Size", values: [u.size] }],
          },
        };

        await addItem({
          product: shopifyFormat,
          variantId: `gid://shopify/ProductVariant/chunta-${u.color}-${sizeNorm}-${bundle.id}-${i}`,
          variantTitle: `${unitColor.name} / ${u.size}`,
          price: { amount: String(unitPrice), currencyCode: "USD" },
          quantity: 1,
          selectedOptions: [
            { name: "Color", value: unitColor.name },
            { name: "Size", value: sizeNorm },
          ],
          isExternalProduct: false,
        });
      }

      const sgColor = SUNGLASSES_COLORS.find(c => c.id === selectedSunglassesColor)!;
      // Stable variantId so only ONE sunglasses gift line ever exists in the cart.
      // Remove any previously-added sunglasses gift (any color) before adding the new one.
      const STABLE_SG_VARIANT_ID = "gid://shopify/ProductVariant/chunta-sunglasses-gift";
      const cartState = useCartStore.getState();
      cartState.items
        .filter(it =>
          it.product.node.handle === "chunta-sunglasses" ||
          (it.product.node.tags?.includes("sunglasses") && it.product.node.tags?.includes("gift")) ||
          it.variantId === STABLE_SG_VARIANT_ID
        )
        .forEach(it => cartState.removeItem(it.variantId));

      const sunglassesFormat = {
        node: {
          id: "gid://external/chunta-sunglasses-gift",
          title: "Performance Running Sunglasses",
          description: "FREE Gift",
          handle: "chunta-sunglasses",
          vendor: BRAND,
          productType: "Gift",
          tags: ["gift", "sunglasses", "chunta"],
          priceRange: { minVariantPrice: { amount: "0", currencyCode: "USD" } },
          images: { edges: [{ node: { url: sgColor.image, altText: `Running Sunglasses — ${sgColor.name}` } }] },
          variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${sgColor.variantId}`, title: sgColor.name, price: { amount: "0", currencyCode: "USD" }, compareAtPrice: { amount: "59.00", currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: sgColor.name }] } }] },
          options: [{ name: "Color", values: [sgColor.name] }],
        },
      };

      await addItem({
        product: sunglassesFormat,
        variantId: STABLE_SG_VARIANT_ID,
        checkoutVariantId: `gid://shopify/ProductVariant/${sgColor.variantId}`,
        variantTitle: `FREE Gift 🎁 — ${sgColor.name}`,
        price: { amount: "0", currencyCode: "USD" },
        quantity: 1,
        selectedOptions: [{ name: "Color", value: sgColor.name }],
        isExternalProduct: true,
      });

      const unitSummary = units.map(u => {
        const c = COLORS.find(x => x.id === u.color)!;
        return `${c.name} (${u.size})`;
      }).join(" + ");

      toast.success("Added to cart!", { description: `CHUNTA ${bundle.label}: ${unitSummary}`, position: "top-center" });
    } finally {
      setLoading(false);
    }
  };

  const reviews = [
    { name: "Marcus J.", text: "I'm on my feet 12 hours a day at the hospital. These are the only shoes that don't leave my feet aching by the end of my shift. Pure cloud comfort.", date: "March 2026", verified: true, image: chuntaReview1 },
    { name: "Elena R.", text: "I have plantar fasciitis and these are LIFE-CHANGING. The memory foam insole molds perfectly to my arch. Zero pain after walking all day.", date: "April 2026", verified: true, image: chuntaReview2 },
    { name: "Jessica K.", text: "Got the 3-pack for the whole family. My mom (62) says they're the most comfortable shoes she's ever worn. Walking around feels like floating.", date: "March 2026", verified: true, image: chuntaReview3 },
    { name: "Sarah L.", text: "I work retail and used to come home with swollen feet every night. Two weeks in CHUNTA and that's completely gone. Cannot recommend enough.", date: "February 2026", verified: true, image: chuntaReview4 },
    { name: "James W.", text: "Travelled through 4 cities in Europe walking 25,000+ steps a day in these. Zero blisters, zero soreness. The cushioning is genuinely incredible.", date: "April 2026", verified: true },
    { name: "Aisha B.", text: "Was paying $200+ for premium walking shoes. CHUNTA is just as comfortable — honestly more so. My back pain from standing has disappeared too.", date: "March 2026", verified: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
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
                <ProductImageCarousel images={heroImages} title="CHUNTA" />
              </div>

              <div className="flex flex-col gap-3.5 py-1">
                <div>
                  <p className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em] mb-1">{BRAND}</p>
                  <h1 className="text-[22px] sm:text-[28px] font-extrabold leading-[1.15]">
                    CHUNTA Ultra-Comfort<br />Everyday Sneaker
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1.5">Memory Foam Insole · Cloud Cushioning · All-Day Support</p>
                </div>

                <StarRow rating="4.9" count="2,431 reviews" />

                <div className="flex items-baseline gap-3">
                  <span className="text-[32px] font-extrabold leading-none">{fmt(bundle.price)}</span>
                  <span className="text-base text-muted-foreground line-through">{fmt(bundle.compareAt)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </div>

                {bundle.savings > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-bold flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    You save {fmt(bundle.savings)}!
                  </div>
                )}

                {/* Trust badges */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    { icon: <Truck className="w-3 h-3" />, text: "Free Shipping" },
                    { icon: <Clock className="w-3 h-3" />, text: "All-Day Comfort" },
                    { icon: <ShieldCheck className="w-3 h-3" />, text: "30-Day Guarantee" },
                    { icon: <Award className="w-3 h-3" />, text: "Doctor Recommended" },
                  ].map((b, i) => (
                    <span key={i} className="flex items-center gap-1 bg-secondary px-2.5 py-1.5 rounded-full font-medium">{b.icon} {b.text}</span>
                  ))}
                </div>

                {/* Color selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold tracking-wider uppercase block">Color: <span className="text-muted-foreground font-medium normal-case">{color.name}</span></label>
                  <div className="flex gap-2">
                    {COLORS.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedColor(c.id)}
                        className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${selectedColor === c.id ? "border-foreground shadow-md" : "border-border hover:border-foreground/30"}`}
                      >
                        <img src={c.image} alt={c.name} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Size selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold tracking-wider uppercase block">Size: <span className="text-muted-foreground font-medium normal-case">{selectedSize}</span></label>
                  <div className="flex flex-wrap gap-1.5">
                    {SIZES.map(s => (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-all ${selectedSize === s ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground/30"}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sunglasses color selector — compact */}
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl px-3 py-2 flex items-center gap-2.5">
                  <Gift className="w-3.5 h-3.5 text-orange-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold leading-tight">FREE Sunglasses 🕶️</p>
                    <p className="text-[9px] text-muted-foreground">
                      <span className="line-through">$59</span> <span className="text-green-600 font-bold">FREE</span> · pick color
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {SUNGLASSES_COLORS.map(sg => (
                      <button
                        key={sg.id}
                        onClick={() => setSelectedSunglassesColor(sg.id)}
                        title={sg.name}
                        className={`w-9 h-9 rounded-lg overflow-hidden border-2 transition-all flex items-center justify-center bg-background ${selectedSunglassesColor === sg.id ? "border-orange-500 shadow-sm" : "border-border hover:border-orange-300"}`}
                      >
                        <img src={sg.image} alt={sg.name} className="w-full h-full object-contain p-0.5" />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={loading}
                  className="w-full h-[56px] rounded-2xl bg-foreground text-background font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(0,0,0,0.15)]"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      <Zap className="w-4 h-4" />
                      Add to Cart — {fmt(bundle.price)}
                    </>
                  )}
                </button>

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
                    "The memory foam insole and cloud cushioning make CHUNTA the most comfortable everyday sneaker I've prescribed."
                  </p>
                  <p className="text-[10px] font-bold">Dr. Michael Chen, DPM <span className="font-normal text-muted-foreground">· Board-Certified Podiatrist</span></p>
                </div>
              </div>
            </div>
          </section>

          {/* Pain Relief — Problems Solved */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">END THE PAIN</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Say Goodbye to Daily Aches</h2>
              <p className="text-sm text-muted-foreground mt-3 max-w-lg mx-auto leading-relaxed">
                Most everyday shoes weren't built for the human body. Flat soles and zero arch support force your feet, knees and back to absorb shock that should be cushioned.
              </p>
            </div>

            <div className="rounded-3xl overflow-hidden mb-6 aspect-[16/9]">
              <img src={chuntaOnfoot} alt="CHUNTA in motion" className="w-full h-full object-cover" loading="lazy" />
            </div>

            <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed text-center mb-6">
              CHUNTA was engineered to <span className="font-bold text-foreground">protect your body from the ground up</span> — absorbing up to 87% of impact and relieving pressure on every joint with each step.
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { emoji: "🦵", title: "Leg & Calf Fatigue", problem: "Hard flat soles overwork your calves, leaving legs heavy by midday.", solution: "Cloud cushioning reduces muscle strain by up to 40%, keeping legs fresh." },
                { emoji: "🦴", title: "Knee Pain", problem: "Each step sends 3-5x your body weight straight into your knee joints.", solution: "Triple-density foam disperses impact, easing the load on your knees." },
                { emoji: "🧘", title: "Lower Back Pain", problem: "Misaligned feet pull on your lower back muscles all day.", solution: "Contoured arch support realigns your stance so your spine sits naturally." },
              ].map((p, i) => (
                <div key={i} className="bg-card border border-border rounded-2xl p-4">
                  <div className="flex items-start gap-3 mb-2">
                    <span className="text-2xl flex-shrink-0">{p.emoji}</span>
                    <h3 className="font-extrabold text-sm leading-tight pt-0.5">{p.title}</h3>
                  </div>
                  <p className="text-[12px] text-muted-foreground leading-relaxed mb-1.5">
                    <span className="font-bold text-red-600">Problem: </span>{p.problem}
                  </p>
                  <p className="text-[12px] text-foreground leading-relaxed">
                    <span className="font-bold text-green-600">CHUNTA: </span>{p.solution}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-3xl overflow-hidden my-6 aspect-[16/9]">
              <img src={chuntaLifestyle} alt="CHUNTA all-day comfort" className="w-full h-full object-cover" loading="lazy" />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { emoji: "🦶", title: "Plantar Fasciitis", problem: "Lack of arch support causes sharp stabbing pain — especially in the morning.", solution: "Memory foam cradles your arch and heel, supporting the fascia as you walk." },
                { emoji: "🏃", title: "Hip Discomfort", problem: "Poor support creates a slight limp pattern that strains your hips over time.", solution: "Balanced cushioning evens out your gait, freeing your hips to move." },
                { emoji: "💨", title: "Swollen Feet & Ankles", problem: "Tight, unsupportive shoes restrict circulation, leaving feet swollen.", solution: "Breathable knit expands with your feet and promotes airflow." },
              ].map((p, i) => (
                <div key={i} className="bg-card border border-border rounded-2xl p-4">
                  <div className="flex items-start gap-3 mb-2">
                    <span className="text-2xl flex-shrink-0">{p.emoji}</span>
                    <h3 className="font-extrabold text-sm leading-tight pt-0.5">{p.title}</h3>
                  </div>
                  <p className="text-[12px] text-muted-foreground leading-relaxed mb-1.5">
                    <span className="font-bold text-red-600">Problem: </span>{p.problem}
                  </p>
                  <p className="text-[12px] text-foreground leading-relaxed">
                    <span className="font-bold text-green-600">CHUNTA: </span>{p.solution}
                  </p>
                </div>
              ))}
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

              <div className="rounded-3xl overflow-hidden mb-5 aspect-[16/9]">
                <img src={chuntaWater} alt="CHUNTA biomechanical comfort" className="w-full h-full object-cover" loading="lazy" />
              </div>

              <p className="text-sm leading-relaxed text-center mb-5">
                CHUNTA's biomechanical footbed restores your natural alignment from the first step — <span className="font-bold">less pain everywhere</span>: lighter legs, happier knees, effortless posture.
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

          {/* Comfort tech section */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">THE COMFORT TECH</span>
              <h2 className="text-2xl font-extrabold mt-1">Engineered for All-Day Wear</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
                Every layer designed with one goal: keeping your feet feeling fresh from sunrise to sunset.
              </p>
            </div>
            <div className="rounded-3xl overflow-hidden mb-6">
              <img src={chuntaTech} alt="CHUNTA comfort technology" className="w-full object-cover" loading="lazy" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: "☁️", title: "Memory Foam Insole", desc: "Adapts perfectly to your foot's unique shape, cradling every arch and pressure point all day long." },
                { icon: "🦶", title: "Cloud Cushioning", desc: "Multi-layer sole absorbs impact and protects your joints — feels like walking on pillows." },
                { icon: "💨", title: "Breathable Knit", desc: "Lightweight engineered upper keeps your feet cool and dry during long days on your feet." },
              ].map((s, i) => (
                <div key={i} className="bg-secondary rounded-2xl p-4 text-center">
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <h3 className="font-bold text-xs mb-1">{s.title}</h3>
                  <p className="text-[11px] text-muted-foreground leading-snug">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Lifestyle images strip */}
          <section className="py-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-3xl overflow-hidden">
                <img src={chuntaHero} alt="CHUNTA in action" className="w-full aspect-square object-cover" loading="lazy" />
              </div>
              <div className="rounded-3xl overflow-hidden">
                <img src={chuntaLifestyle} alt="CHUNTA on track" className="w-full aspect-square object-cover" loading="lazy" />
              </div>
            </div>
          </section>

          {/* Gift callout */}
          <section className="py-8">
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-3xl p-6 flex items-center gap-5">
              <img src={SUNGLASSES_COLORS.find(c => c.id === selectedSunglassesColor)?.image || sunglassesWhite} alt="Free Sunglasses" className="w-24 h-24 object-contain flex-shrink-0" />
              <div>
                <h3 className="text-lg font-extrabold mb-1">FREE Performance Running Sunglasses 🕶️</h3>
                <p className="text-sm text-muted-foreground mb-1">
                  UV400 polarized lenses for every run. <span className="line-through">$129</span> — yours FREE with any bundle.
                </p>
                <p className="text-xs text-muted-foreground mb-3">Available in White, Pink & Black</p>
                <button
                  onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="inline-flex h-[40px] px-6 rounded-xl bg-orange-500 text-white font-bold text-sm items-center justify-center hover:bg-orange-600 transition-colors gap-2"
                >
                  <Gift className="w-4 h-4" />
                  Shop Now
                </button>
              </div>
            </div>
          </section>

          {/* Color showcase */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">5 COLORWAYS</span>
              <h2 className="text-2xl font-extrabold mt-1">Find Your Style</h2>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {COLORS.map(c => (
                <button
                  key={c.id}
                  onClick={() => { setSelectedColor(c.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="rounded-2xl overflow-hidden bg-secondary aspect-square"
                >
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" />
                </button>
              ))}
            </div>
          </section>

          {/* On-foot section */}
          <section className="py-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-3xl overflow-hidden">
                <img src={chuntaOnfoot} alt="CHUNTA on foot" className="w-full aspect-[3/4] object-cover" loading="lazy" />
              </div>
              <div className="rounded-3xl overflow-hidden">
                <img src={chuntaWater} alt="CHUNTA water-resistant" className="w-full aspect-[3/4] object-cover" loading="lazy" />
              </div>
            </div>
          </section>

          {/* Comparison table */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">COMPARISON</span>
              <h2 className="text-2xl font-extrabold mt-1">CHUNTA vs The Competition</h2>
            </div>
            <div className="max-w-md mx-auto rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-foreground text-background">
                    <th className="text-left p-3 font-bold text-xs">Feature</th>
                    <th className="p-3 font-bold text-xs">CHUNTA</th>
                    <th className="p-3 font-bold text-xs text-background/70">Others</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Memory Foam Insole", true, "Basic"],
                    ["Cloud Cushioning", true, "Standard"],
                    ["Doctor Recommended", true, false],
                    ["All-Day Comfort", "12hrs+", "4-6hrs"],
                    ["Price", "$119", "$200+"],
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

          {/* Reviews */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">REVIEWS</span>
              <h2 className="text-2xl font-extrabold mt-1">Real Comfort Stories</h2>
              <div className="flex justify-center mt-2"><StarRow rating="4.9" count="2,431 reviews" /></div>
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
                { q: "What makes CHUNTA so comfortable?", a: "CHUNTA combines a memory foam insole, multi-layer cloud cushioning, and a breathable knit upper. Together, they cradle your feet and absorb impact at every step — perfect for all-day wear." },
                { q: "Are CHUNTA good for people who stand all day?", a: "Absolutely. Nurses, teachers, retail workers and travellers consistently tell us CHUNTA eliminates foot fatigue and back pain after long days on their feet. They're built for 12+ hours of continuous comfort." },
                { q: "Do they help with plantar fasciitis or arch pain?", a: "Yes. The contoured memory foam insole provides exceptional arch support, and our podiatrist-recommended design helps relieve pressure on the plantar fascia. Many customers report dramatic pain reduction." },
                { q: "What sizes are available?", a: "CHUNTA is available in US sizes 7 through 13, including half sizes. The fit is true to size — we recommend ordering your regular sneaker size." },
                { q: "Can I wear them every day?", a: "That's exactly what they're made for. CHUNTA is the perfect daily sneaker — comfortable enough for errands, walks, work, travel, and casual outings. The cushioning actually gets better the more you wear them." },
                { q: "What is your return policy?", a: "We offer a 30-day money-back guarantee. If CHUNTA isn't the most comfortable sneaker you've ever worn, return them for a full refund — no questions asked." },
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

      <Footer />
    </div>
  );
};

export default ChuntaPage;
