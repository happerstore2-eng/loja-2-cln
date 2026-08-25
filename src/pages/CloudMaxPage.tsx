import { useState, useEffect } from "react";
import { Loader2, Star, Check, ShieldCheck, Truck, Clock, ChevronLeft, ChevronRight, Zap, Package, Award, Timer, Gift, Lock, Flame, ChevronRight as ChevronR } from "lucide-react";
import { LowStockBadge } from "@/components/LowStockBadge";
import { getMainCheckoutVariantId } from "@/lib/checkoutMapping";
import { getConfigForVariant } from "@/lib/luxuryCheckout";

import logoBlack from "@/assets/logo-black.png";
import cmAction1 from "@/assets/cloudmax/cm-action-1.gif";
import cmAction2 from "@/assets/cloudmax/cm-action-2.gif";
import smartwatchProX from "@/assets/cloudmax/smartwatch-pro-x.png";
import drChenPodiatrist from "@/assets/dr-chen-podiatrist.jpg";
import testimonial1 from "@/assets/cloudmax/testimonial-1.jpg";
import testimonial2 from "@/assets/cloudmax/testimonial-2.jpg";
import testimonial3 from "@/assets/cloudmax/testimonial-3.jpg";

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


const BRAND = "PANTHARI";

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
    images: [pink1.url, pink2.url, pink3.url, pink4.url, pink5.url, pink6.url],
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
const PRICE = 120;
const COMPARE_AT = 180;
const SECOND_UNIT_PRICE = Math.round(PRICE * 0.7); // 30% off on the 2nd pair
const CHECKOUT_DOMAIN = "pantharioficialus.com";
const SMARTWATCH_VARIANT_ID = "59407872229457"; // free gift
const BUNDLE_DISCOUNT_CODE = "CLOUD30"; // applies 30% off the 2nd pair at checkout

const fmt = (amount: number) => `£${amount.toFixed(2)}`;


/* Minimal landing header — logo only, no navigation to other collections */
const LandingHeader = () => (
  <header className="bg-white text-black border-b border-black/5 sticky top-0 z-40">
    <div className="bg-black text-white text-center py-2 px-4">
      <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] flex items-center justify-center gap-2">
        <Truck className="w-3.5 h-3.5" /> UK Local Express Shipping · Dispatched from our London warehouse
      </p>
    </div>
    <div className="container mx-auto flex items-center justify-center px-4 lg:px-8 h-16">
      <img src={logoBlack} alt="Panthari" className="h-8 lg:h-10 w-auto object-contain max-w-[200px]" />
    </div>
  </header>
);

const LandingFooter = () => (
  <footer className="border-t border-border mt-6">
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-10 text-center space-y-3">
      <img src={logoBlack} alt="Panthari" className="h-7 w-auto object-contain mx-auto opacity-80" />
      <p className="text-xs text-muted-foreground">UK Local Express Shipping · 30-Day Money-Back Guarantee · Secure SSL Checkout</p>
      <p className="text-[11px] text-muted-foreground">Customer care: support@panthari-oficial.com · Mon–Fri, 9am–6pm GMT</p>
      <p className="text-[10px] text-muted-foreground/70">© {new Date().getFullYear()} Panthari. All rights reserved.</p>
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

const CloudMaxPage = () => {
  const [selectedColor, setSelectedColor] = useState("black");
  const [selectedSize, setSelectedSize] = useState("UK 8");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const countdown = useCountdown();
  const discount = Math.round(((COMPARE_AT - PRICE) / COMPARE_AT) * 100);

  const color = COLORS.find(c => c.id === selectedColor)!;
  const total = quantity === 2 ? PRICE + SECOND_UNIT_PRICE : PRICE * quantity;

  const heroImages = [
    ...color.images,
    ...COLORS.filter(c => c.id !== selectedColor).map(c => c.images[0]),
    cmAction1,
    cmAction2,
  ];

  /** Straight to Shopify checkout — UK market, GBP, free smartwatch included. */
  const handleCheckout = async () => {
    setLoading(true);
    try {
      const ukSize = selectedSize.replace(/^UK\s*/i, "").trim();

      // 1) Variant ID registered in /admin-checkouts (per colorway + UK size)
      let shoeId: string | null = null;
      let domain = CHECKOUT_DOMAIN;
      const adminKey = `${color.checkoutKey}:UK${ukSize}`;
      const cfg = await getConfigForVariant(adminKey);
      if (cfg?.variants?.[adminKey]) {
        shoeId = cfg.variants[adminKey];
        domain = cfg.domain || CHECKOUT_DOMAIN;
      }

      // 2) Fallback: legacy US-size variant mapping
      if (!shoeId) {
        const usSize = UK_TO_US[ukSize] || "9";
        const gid = getMainCheckoutVariantId(color.handle, usSize);
        shoeId = gid ? gid.replace("gid://shopify/ProductVariant/", "") : null;
      }

      if (!shoeId) {
        setLoading(false);
        return;
      }
      const lines = [`${shoeId}:${quantity}`, `${SMARTWATCH_VARIANT_ID}:1`].join(",");
      const params = new URLSearchParams({
        country: "GB",
        currency: "GBP",
        locale: "en-GB",
      });
      if (quantity >= 2) params.set("discount", BUNDLE_DISCOUNT_CODE);
      window.location.href = `https://${domain}/cart/${lines}?${params.toString()}`;
    } catch {
      setLoading(false);
    }
  };



  const reviews = [
    { name: "David T.", text: "Honestly the most comfortable sneakers I've owned. Wore them on a 10-hour shift, zero foot pain. The cloud sole really lives up to the name.", date: "April 2026", verified: true },
    { name: "Patricia M.", text: "I have wide feet and these fit perfectly without squeezing. Super lightweight and my knees stopped hurting after a week of wearing them daily.", date: "March 2026", verified: true },
    { name: "Carlos R.", text: "Got the black pair and they're insanely comfy — it feels like walking on pillows. Great quality and the price is unbeatable.", date: "April 2026", verified: true },
    { name: "Megan H.", text: "I walk 15k+ steps a day for work. These changed my life. No more swollen feet, no more back pain. Buying another color this week.", date: "March 2026", verified: true },
    { name: "Tomás G.", text: "Bought the gray ones for the gym and casual wear. They breathe well, feel light and the bounce is incredible. Worth every penny.", date: "April 2026", verified: true },
    { name: "Lina F.", text: "Stylish, comfortable, and the build quality is top-notch. Best purchase I've made this year.", date: "March 2026", verified: true },
  ];

  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />

      <main>
        {/* Urgency banner */}
        <div className="bg-foreground text-background text-center py-2.5 px-4">
          <p className="text-xs font-bold flex items-center justify-center gap-2 flex-wrap">
            <Timer className="w-3.5 h-3.5" />
            <span>Promo price ends in: {String(countdown.h).padStart(2, "0")}:{String(countdown.m).padStart(2, "0")}:{String(countdown.s).padStart(2, "0")}</span>
            <span className="mx-1">·</span>
            <span>{discount}% OFF · UK stock running low</span>
          </p>
        </div>


        <div className="max-w-[1280px] mx-auto px-4 lg:px-8">
          {/* Hero Product */}
          <div className="mt-5 mb-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="aspect-square rounded-3xl overflow-hidden bg-secondary">
                <ProductImageCarousel images={heroImages} title="Cloud Max" />
              </div>

              <div className="flex flex-col gap-3.5 py-1">
                <div>
                  <p className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em] mb-1">{BRAND}</p>
                  <h1 className="text-[22px] sm:text-[28px] font-extrabold leading-[1.15]">
                    Cloud Max — Maximum<br />Comfort Sneakers
                  </h1>
                  <p className="text-sm text-muted-foreground mt-1.5">Cloud Foam Sole · All-Day Support · Memory Foam Insole</p>
                </div>

                <StarRow rating="4.9" count="3,127 reviews" />

                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-[32px] font-extrabold leading-none">{fmt(PRICE)}</span>
                  <span className="text-base text-muted-foreground line-through">{fmt(COMPARE_AT)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </div>
                <p className="text-[11px] font-bold text-emerald-700 uppercase tracking-[0.14em] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5" /> UK Local Express Shipping · 1–3 working days
                </p>

                <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-bold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  Promo price: you save {fmt(COMPARE_AT - PRICE)} today!
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-xl px-3 py-2 text-xs text-orange-700 font-semibold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 flex-shrink-0" />
                  Only a few pairs left in this size at the promo price — UK warehouse stock is being restocked at {fmt(COMPARE_AT)}.
                </div>

                {/* Trust badges */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {[
                    { icon: <Truck className="w-3 h-3" />, text: "UK Express Shipping" },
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
                  <div className="flex gap-2 flex-wrap">
                    {COLORS.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedColor(c.id)}
                        className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${selectedColor === c.id ? "border-foreground shadow-md" : "border-border hover:border-foreground/30"}`}
                      >
                        <img src={c.images[0]} alt={c.name} className="w-full h-full object-cover" />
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

                {/* Quantity / bundle offer */}
                <div className="space-y-2">
                  <label className="text-xs font-bold tracking-wider uppercase block">Choose your offer</label>
                  <button
                    onClick={() => setQuantity(1)}
                    className={`w-full text-left rounded-2xl border-2 p-3 transition-all ${quantity === 1 ? "border-foreground bg-secondary" : "border-border hover:border-foreground/30"}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-extrabold text-sm">1 Pair</p>
                        <p className="text-[11px] text-muted-foreground">Free Smartwatch Pro X included</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-sm">{fmt(PRICE)}</p>
                        <p className="text-[11px] text-muted-foreground line-through">{fmt(COMPARE_AT)}</p>
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => setQuantity(2)}
                    className={`relative w-full text-left rounded-2xl border-2 p-3 transition-all ${quantity === 2 ? "border-foreground bg-secondary" : "border-border hover:border-foreground/30"}`}
                  >
                    <span className="absolute -top-2 right-3 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">MOST POPULAR</span>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-extrabold text-sm">2 Pairs · 2nd pair 30% OFF</p>
                        <p className="text-[11px] text-muted-foreground">Free Smartwatch Pro X included</p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-sm">{fmt(PRICE + SECOND_UNIT_PRICE)}</p>
                        <p className="text-[11px] text-muted-foreground line-through">{fmt(PRICE * 2)}</p>
                      </div>
                    </div>
                  </button>
                </div>

                {/* Free gift */}
                <div className="flex items-center gap-3 bg-secondary rounded-2xl p-3">
                  <img src={smartwatchProX} alt="Free Smartwatch Pro X gift" className="w-14 h-14 object-contain flex-shrink-0" loading="lazy" />
                  <div>
                    <p className="text-xs font-extrabold flex items-center gap-1.5"><Gift className="w-3.5 h-3.5" /> FREE GIFT — Smartwatch Pro X</p>
                    <p className="text-[11px] text-muted-foreground">Worth £89. Automatically added to your order at checkout.</p>
                  </div>
                </div>

                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="bg-[#CFB178] text-black hover:bg-[#b89a63] w-full h-[56px] rounded-2xl font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(0,0,0,0.15)]"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                    <>
                      <Zap className="w-4 h-4" />
                      Buy Now — {fmt(total)}
                    </>
                  )}
                </button>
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

          {/* Doctor Recommendation */}
          <section className="py-6">
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 max-w-md mx-auto">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-full overflow-hidden border border-blue-200 flex-shrink-0">
                  <img src={drChenPodiatrist} alt="Dr. Michael Chen, Podiatrist" width={512} height={512} loading="lazy" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="inline-block text-[9px] font-bold text-blue-700 uppercase tracking-wider bg-blue-100 px-1.5 py-0.5 rounded-full mb-1">Doctor Recommended</span>
                  <p className="text-[11px] leading-snug italic mb-1">
                    "Cloud Max's foam-injected sole and ergonomic footbed make it one of the most comfortable everyday sneakers I've prescribed."
                  </p>
                  <p className="text-[10px] font-bold">Dr. Michael Chen, DPM <span className="font-normal text-muted-foreground">· Board-Certified Podiatrist</span></p>
                </div>
              </div>
            </div>
          </section>

          {/* Action GIFs */}
          <section className="py-6">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-3xl overflow-hidden">
                <img src={cmAction1} alt="Cloud Max in motion" className="w-full aspect-square object-cover" loading="lazy" />
              </div>
              <div className="rounded-3xl overflow-hidden">
                <img src={cmAction2} alt="Cloud Max sole technology" className="w-full aspect-square object-cover" loading="lazy" />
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
              <img src={COLORS[2].images[1]} alt="Cloud Max in action" className="w-full h-full object-cover" loading="lazy" />
            </div>

            <p className="text-sm text-muted-foreground max-w-lg mx-auto leading-relaxed text-center mb-6">
              Cloud Max was engineered to <span className="font-bold text-foreground">protect your body from the ground up</span> — absorbing up to 87% of impact and relieving pressure on every joint with each step.
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                { emoji: "🦵", title: "Leg & Calf Fatigue", problem: "Hard flat soles overwork your calves, leaving legs heavy by midday.", solution: "Cloud foam reduces muscle strain by up to 40%, keeping legs fresh." },
                { emoji: "🦴", title: "Knee Pain", problem: "Each step sends 3-5x your body weight straight into your knee joints.", solution: "Triple-density foam disperses impact, easing the load on your knees." },
                { emoji: "🧘", title: "Lower Back Pain", problem: "Misaligned feet pull on your lower back muscles all day.", solution: "Contoured arch support realigns your stance so your spine sits naturally." },
                { emoji: "🦶", title: "Plantar Fasciitis", problem: "Lack of arch support causes sharp stabbing pain — especially mornings.", solution: "Memory foam cradles your arch and heel, supporting the fascia all day." },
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
                    <span className="font-bold text-green-600">Cloud Max: </span>{p.solution}
                  </p>
                </div>
              ))}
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
              <img src={COLORS[3].images[2]} alt="Cloud Max comfort technology" className="w-full object-cover aspect-[16/9]" loading="lazy" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: "☁️", title: "Cloud Foam Sole", desc: "Hollow-pod outsole compresses and rebounds, absorbing impact at every step." },
                { icon: "🦶", title: "Memory Insole", desc: "Adapts to your foot's unique shape, cradling every arch and pressure point." },
                { icon: "💨", title: "Breathable Knit", desc: "Lightweight engineered upper keeps your feet cool and dry on long days." },
              ].map((s, i) => (
                <div key={i} className="bg-secondary rounded-2xl p-4 text-center">
                  <div className="text-2xl mb-2">{s.icon}</div>
                  <h3 className="font-bold text-xs mb-1">{s.title}</h3>
                  <p className="text-[11px] text-muted-foreground leading-snug">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>


          {/* Color showcase */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">{COLORS.length} COLORWAYS</span>
              <h2 className="text-2xl font-extrabold mt-1">Find Your Style</h2>
              <p className="text-sm text-muted-foreground mt-2">Add a 2nd pair for only £84 — 30% off at checkout</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {COLORS.map(c => (
                <button
                  key={c.id}
                  onClick={() => { setSelectedColor(c.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="rounded-2xl overflow-hidden bg-secondary aspect-square"
                  title={c.name}
                >
                  <img src={c.images[0]} alt={c.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" />
                </button>
              ))}
            </div>
          </section>

          {/* Comparison table */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">COMPARISON</span>
              <h2 className="text-2xl font-extrabold mt-1">Cloud Max vs The Competition</h2>
            </div>
            <div className="max-w-md mx-auto rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-foreground text-background">
                    <th className="text-left p-3 font-bold text-xs">Feature</th>
                    <th className="p-3 font-bold text-xs">Cloud Max</th>
                    <th className="p-3 font-bold text-xs text-background/70">Others</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Cloud Foam Sole", true, "Basic"],
                    ["Memory Insole", true, "Standard"],
                    ["Doctor Recommended", true, false],
                    ["All-Day Comfort", "12hrs+", "4-6hrs"],
                    ["UK Express Shipping", true, false],
                    ["Price", "£120", "£200+"],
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
                  img: testimonial1,
                  name: "Linda M.",
                  location: "Verified Buyer",
                  text: "I'm a nurse on 12-hour shifts and these are the only sneakers that don't leave my feet aching. They feel like walking on actual clouds.",
                },
                {
                  img: testimonial2,
                  name: "Marcus T.",
                  location: "Verified Buyer",
                  text: "Travelled through 4 cities last month wearing only these. Zero blisters, zero foot pain. The build quality is way better than I expected for the price.",
                },
                {
                  img: testimonial3,
                  name: "Sofia R.",
                  location: "Verified Buyer",
                  text: "Got the Lake Mint pair for my morning walks and yoga sessions. Insanely comfortable, super lightweight, and they look gorgeous on. Already ordered a second pair in black!",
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
                { q: "What makes Cloud Max so comfortable?", a: "Cloud Max combines a hollow-pod cloud foam sole, memory foam insole and breathable engineered knit upper. Together, they cradle your feet and absorb impact at every step — perfect for all-day wear." },
                { q: "How fast does shipping take?", a: "All UK orders are dispatched within 24 hours from our local warehouse. Express delivery arrives in 1-3 working days, fully tracked, free on every order." },
                { q: "Are Cloud Max good for people who stand all day?", a: "Absolutely. Nurses, teachers, retail workers and travellers consistently tell us Cloud Max eliminates foot fatigue and back pain after long days on their feet." },
                { q: "Do they help with plantar fasciitis or arch pain?", a: "Yes. The contoured memory foam insole provides exceptional arch support, and our podiatrist-recommended design helps relieve pressure on the plantar fascia." },
                { q: "What sizes are available?", a: "Cloud Max is available in US sizes 7 through 13, including half sizes. The fit is true to size — order your regular sneaker size." },
                { q: "What is your return policy?", a: "We offer a 30-day money-back guarantee. If Cloud Max isn't the most comfortable sneaker you've ever worn, return them for a full refund — no questions asked." },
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
              <p className="text-sm text-muted-foreground mb-4">UK Local Express Shipping · 30-Day Guarantee · Free Smartwatch Gift</p>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex h-[52px] px-10 rounded-2xl bg-foreground text-background font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] transition-all shadow-[0_16px_35px_rgba(0,0,0,0.15)] gap-2"
              >
                <Zap className="w-4 h-4" />
                Buy Now — £120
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
