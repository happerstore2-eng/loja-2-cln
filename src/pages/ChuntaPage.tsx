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
  { id: "chunta-1x", qty: 1, label: "1 Pair", price: 119, compareAt: 269, savings: 150, tag: null },
  { id: "chunta-2x", qty: 2, label: "2 Pairs", price: 199, compareAt: 238, savings: 39, tag: "Most Popular" },
  { id: "chunta-3x", qty: 3, label: "3 Pairs", price: 269, compareAt: 357, savings: 88, tag: "Best Value" },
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
  const getCheckoutUrl = useCartStore((s) => s.getCheckoutUrl);
  const countdown = useCountdown();

  const currency = useLocaleStore((s) => s.currency);
  const detectLocale = useLocaleStore((s) => s.detectLocale);
  useEffect(() => { detectLocale(); }, [detectLocale]);

  const isEur = isEurCurrency(currency);
  const fmt = (amountUsd: number) => isEur ? formatPrice(amountUsd, 'EUR') : `$${amountUsd}`;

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

  const heroImages = [chuntaHeroArt, color.image, chuntaTech, chuntaHero, chuntaLifestyle, chuntaOnfoot, chuntaWater];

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
          variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${sgColor.variantId}`, title: sgColor.name, price: { amount: "0", currencyCode: "USD" }, compareAtPrice: { amount: "59", currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: sgColor.name }] } }] },
          options: [{ name: "Color", values: [sgColor.name] }],
        },
      };

      await addItem({
        product: sunglassesFormat,
        variantId: `gid://shopify/ProductVariant/${sgColor.variantId}`,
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

      toast.success("Redirecting to checkout!", { description: `CHUNTA ${bundle.label}: ${unitSummary}`, position: "top-center" });

      const checkoutUrl = getCheckoutUrl();
      if (checkoutUrl) {
        window.location.assign(checkoutUrl);
        return;
      }

      toast.error("Could not open checkout. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reviews = [
    { name: "Marcus J.", text: "Best carbon plate shoe I've ever run in. Hit a new PR on my half marathon by 3 minutes. The energy return is unreal.", date: "March 2026", verified: true, image: chuntaReview1 },
    { name: "Elena R.", text: "I was skeptical about a brand outside the big three, but these are incredible. Light as air but the support is phenomenal. My knees thank me.", date: "April 2026", verified: true, image: chuntaReview2 },
    { name: "Jessica K.", text: "Got the 3-pack for my running club. Everyone is obsessed. The smartwatch bonus is a nice touch too — actually decent quality!", date: "March 2026", verified: true, image: chuntaReview3 },
    { name: "Sarah L.", text: "The Arctic Storm colorway gets me compliments every single run. More importantly, they're the most comfortable shoes I've owned.", date: "February 2026", verified: true, image: chuntaReview4 },
    { name: "James W.", text: "Ran a full marathon in these — zero blisters, zero hotspots. The carbon plate gives insane push-off. Officially my race day shoe.", date: "April 2026", verified: true },
    { name: "Aisha B.", text: "Was paying $250+ for Nike Vaporfly. These are just as good if not better. At $119 it's a no-brainer. Already ordered a second pair.", date: "March 2026", verified: true },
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
                    CHUNTA Carbon<br />Racing Shoe
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1.5">Carbon Fiber Plate · ZoomX Foam · 195g Ultra-Light</p>
                </div>

                <StarRow rating="4.8" count="2,431 reviews" />

                <div className="flex items-baseline gap-3">
                  <span className="text-[32px] font-extrabold leading-none">{formatUSD(bundle.price)}</span>
                  <span className="text-base text-muted-foreground line-through">{formatUSD(bundle.compareAt)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </div>

                {bundle.savings > 0 && (
                  <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-bold flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" />
                    You save {formatUSD(bundle.savings)}!
                  </div>
                )}

                {/* Trust badges */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    { icon: <Truck className="w-3 h-3" />, text: "Free Shipping" },
                    { icon: <Clock className="w-3 h-3" />, text: "Fast Delivery" },
                    { icon: <ShieldCheck className="w-3 h-3" />, text: "30-Day Guarantee" },
                    { icon: <Award className="w-3 h-3" />, text: "Carbon Plate Tech" },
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

                {/* Bundle selection */}
                <div className="space-y-2.5 mt-1">
                  <label className="text-xs font-bold tracking-wider uppercase block">Select Your Bundle</label>
                  {BUNDLES.map((b) => {
                    const bDiscount = Math.round(((b.compareAt - b.price) / b.compareAt) * 100);
                    return (
                      <button
                        key={b.id}
                        onClick={() => setSelectedBundle(b.id)}
                        className={`w-full flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all text-left relative overflow-hidden ${
                          selectedBundle === b.id
                            ? "border-orange-500 bg-orange-50 shadow-[0_0_0_1px_rgba(249,115,22,0.3)]"
                            : "border-border hover:border-orange-300"
                        }`}
                      >
                        {b.tag && (
                          <span className="absolute top-0 right-0 bg-orange-500 text-white text-[9px] font-bold px-2.5 py-0.5 rounded-bl-xl">{b.tag}</span>
                        )}
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="text-sm font-bold">{b.label}</p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {bDiscount}% OFF · Save {formatUSD(b.savings)}
                              <span className="text-orange-600 font-bold"> + FREE Sunglasses 🕶️</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-extrabold">{formatUSD(b.price)}</p>
                          <p className="text-[11px] text-muted-foreground line-through">{formatUSD(b.compareAt)}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Per-unit selectors for 2x and 3x bundles */}
                {bundle.qty > 1 && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold tracking-wider uppercase block">Customize Each Pair</label>
                    {Array.from({ length: bundle.qty }).map((_, i) => (
                      <UnitSelector
                        key={i}
                        unitIndex={i}
                        selection={unitSelections[i]}
                        onChange={(s) => {
                          setUnitSelections(prev => {
                            const next = [...prev];
                            next[i] = s;
                            return next;
                          });
                          if (i === 0) {
                            setSelectedColor(s.color);
                            setSelectedSize(s.size);
                          }
                        }}
                      />
                    ))}
                  </div>
                )}

                {/* Sunglasses color selector */}
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-2xl p-3.5 space-y-2">
                  <div className="flex items-center gap-2">
                    <Gift className="w-4 h-4 text-orange-600" />
                    <p className="text-xs font-bold">FREE Gift: Performance Running Sunglasses</p>
                    <span className="text-[10px] text-muted-foreground line-through ml-auto">$129</span>
                    <span className="text-[10px] font-bold text-green-600">FREE</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">Choose your sunglasses color:</p>
                  <div className="flex gap-2">
                    {SUNGLASSES_COLORS.map(sg => (
                      <button
                        key={sg.id}
                        onClick={() => setSelectedSunglassesColor(sg.id)}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${selectedSunglassesColor === sg.id ? "border-orange-500 bg-orange-50/50" : "border-border hover:border-orange-300"}`}
                      >
                        <img src={sg.image} alt={sg.name} className="w-14 h-10 object-contain" />
                        <span className="text-[10px] font-semibold">{sg.name}</span>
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
                      Checkout Now — {formatUSD(bundle.price)}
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
              { num: "25,000+", label: "Pairs Sold" },
              { num: "4.8★", label: "Avg Rating" },
              { num: "97%", label: "Would Recommend" },
              { num: "3min", label: "Avg PR Improvement" },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-lg font-extrabold">{s.num}</p>
                <p className="text-[10px] text-muted-foreground font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Tech section */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-8">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">THE TECHNOLOGY</span>
              <h2 className="text-2xl font-extrabold mt-1">Built for Speed</h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-md mx-auto">
                Race-grade engineering that was once exclusive to elite athletes — now available to every runner.
              </p>
            </div>
            <div className="rounded-3xl overflow-hidden mb-6">
              <img src={chuntaTech} alt="CHUNTA carbon fiber technology" className="w-full object-cover" loading="lazy" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: "⚡", title: "Carbon Fiber Plate", desc: "Full-length carbon plate delivers explosive propulsion and 40% more energy return than standard foam." },
                { icon: "🪶", title: "195g Ultra-Light", desc: "One of the lightest racing shoes on the market. Feel fast without the bulk weighing you down." },
                { icon: "🔥", title: "ZoomX Foam", desc: "Premium responsive cushioning absorbs impact and bounces back, keeping your legs fresh mile after mile." },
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
                    ["Carbon Fiber Plate", true, "Some"],
                    ["Weight", "195g", "220g+"],
                    ["Energy Return", "40%+", "~25%"],
                    ["Price", "$119", "$250+"],
                    ["Free Shipping", true, false],
                    ["30-Day Guarantee", true, false],
                    ["5 Colorways", true, "2-3"],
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
              <h2 className="text-2xl font-extrabold mt-1">What Runners Say</h2>
              <div className="flex justify-center mt-2"><StarRow rating="4.8" count="2,431 reviews" /></div>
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
                { q: "What makes CHUNTA different from other racing shoes?", a: "CHUNTA features a full-length carbon fiber plate with ZoomX-grade foam, delivering 40%+ energy return — performance that rivals shoes costing 2-3x more." },
                { q: "Is the smartwatch really free?", a: "Yes! When you purchase the 3-pair bundle, you receive a complimentary sports smartwatch (worth $89) that tracks steps, heart rate, distance, and pace." },
                { q: "What sizes are available?", a: "CHUNTA is available in US sizes 7 through 13, including half sizes. The fit is true to size — we recommend ordering your regular running shoe size." },
                { q: "Can I use these for marathon running?", a: "Absolutely. CHUNTA was designed specifically for long-distance racing. The carbon plate maximizes efficiency while the cushioning protects your joints over 26.2 miles." },
                { q: "What is your return policy?", a: "We offer a 30-day money-back guarantee. If you're not fully satisfied with your CHUNTA, return them for a full refund — no questions asked." },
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
              <h2 className="text-xl font-extrabold mb-1">Run Faster. Go Further.</h2>
              <p className="text-sm text-muted-foreground mb-4">Free Shipping · 30-Day Guarantee · Carbon Plate Tech</p>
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
