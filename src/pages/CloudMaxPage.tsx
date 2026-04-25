import { useState, useEffect } from "react";
import { Loader2, Star, Check, ShieldCheck, Truck, Clock, ChevronLeft, ChevronRight, Zap, Package, Award, Timer, Gift, ChevronRight as ChevronR } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LowStockBadge } from "@/components/LowStockBadge";
import { useLocaleStore } from "@/stores/localeStore";
import { formatPrice } from "@/lib/currency";

import cmWhiteMain from "@/assets/cloudmax/cm-white-main.jpg";
import cmBlackAngle from "@/assets/cloudmax/cm-black-angle.jpg";
import cmBlackPair from "@/assets/cloudmax/cm-black-pair.jpg";
import cmWhite from "@/assets/cloudmax/cm-white-v2.webp";
import cmLakeBlue from "@/assets/cloudmax/cm-lake-blue-v2.webp";
import cmGray from "@/assets/cloudmax/cm-gray-v2.webp";
import cmBrown from "@/assets/cloudmax/cm-brown-v2.webp";
import cmBlack from "@/assets/cloudmax/cm-black-v2.webp";
import cmAction1 from "@/assets/cloudmax/cm-action-1.gif";
import cmAction2 from "@/assets/cloudmax/cm-action-2.gif";
import smartwatchProX from "@/assets/cloudmax/smartwatch-pro-x.png";
import drChenPodiatrist from "@/assets/dr-chen-podiatrist.jpg";
import testimonial1 from "@/assets/cloudmax/testimonial-1.jpg";
import testimonial2 from "@/assets/cloudmax/testimonial-2.jpg";
import testimonial3 from "@/assets/cloudmax/testimonial-3.jpg";

const BRAND = "PANTHARI";

const COLORS = [
  { id: "white", name: "Pure White", image: cmWhite, handle: "cloudmax-pure-white" },
  { id: "black", name: "Stealth Black", image: cmBlack, handle: "cloudmax-stealth-black" },
  { id: "lake-blue", name: "Lake Mint", image: cmLakeBlue, handle: "cloudmax-lake-mint" },
  { id: "gray", name: "Volt Gray", image: cmGray, handle: "cloudmax-volt-gray" },
  { id: "brown", name: "Earth Brown", image: cmBrown, handle: "cloudmax-earth-brown" },
  
];

const SIZES = ["US 7", "US 7.5", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 11.5", "US 12", "US 13"];

const EUR_COUNTRIES = new Set(['DE','FR','IT','ES','PT','NL','BE','AT','FI','IE','GR','LU','SK','SI','EE','LV','LT','MT','CY','HR']);
const isEurCurrency = (currency: string) => currency === 'EUR';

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
  const [selectedSize, setSelectedSize] = useState("US 9");
  const [loading, setLoading] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const countdown = useCountdown();

  const currency = useLocaleStore((s) => s.currency);
  const detectLocale = useLocaleStore((s) => s.detectLocale);
  useEffect(() => { detectLocale(); }, [detectLocale]);

  const isEur = isEurCurrency(currency);
  const fmt = (amountUsd: number) => isEur ? formatPrice(amountUsd, 'EUR') : `$${amountUsd}`;

  const PRICE = 119;
  const COMPARE_AT = 249;
  const discount = Math.round(((COMPARE_AT - PRICE) / COMPARE_AT) * 100);

  const color = COLORS.find(c => c.id === selectedColor)!;

  const heroImages = [
    color.image,
    ...COLORS.filter(c => c.id !== selectedColor).map(c => c.image),
    cmAction1,
    cmBlackAngle,
    cmBlackPair,
    cmAction2,
    cmWhiteMain,
  ];

  const handleAddToCart = async () => {
    setLoading(true);
    try {
      const sizeNorm = selectedSize.replace(/^US\s*/i, '');

      // Main shoe
      const shoeProduct = {
        node: {
          id: `gid://external/cloudmax-${color.id}-${selectedSize}`,
          title: `${BRAND} Cloud Max`,
          description: "",
          handle: color.handle,
          vendor: BRAND,
          productType: "Running Shoes",
          tags: ["cloudmax", "running"],
          priceRange: { minVariantPrice: { amount: String(PRICE), currencyCode: "USD" } },
          images: { edges: [{ node: { url: color.image, altText: `${BRAND} Cloud Max — ${color.name}` } }] },
          variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/cloudmax-${color.id}-${sizeNorm}`, title: `${color.name} / ${selectedSize}`, price: { amount: String(PRICE), currencyCode: "USD" }, compareAtPrice: { amount: String(COMPARE_AT), currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: color.name }, { name: "Size", value: selectedSize }] } }] },
          options: [{ name: "Color", values: [color.name] }, { name: "Size", values: [selectedSize] }],
        },
      };

      await addItem({
        product: shoeProduct,
        variantId: `gid://shopify/ProductVariant/cloudmax-${color.id}-${sizeNorm}`,
        variantTitle: `${color.name} / ${selectedSize}`,
        price: { amount: String(PRICE), currencyCode: "USD" },
        quantity: 1,
        selectedOptions: [
          { name: "Color", value: color.name },
          { name: "Size", value: sizeNorm },
        ],
        isExternalProduct: false,
      });

      // FREE Smartwatch Pro X gift — stable single line
      const STABLE_SW_VARIANT_ID = "gid://shopify/ProductVariant/cloudmax-smartwatch-gift";
      const cartState = useCartStore.getState();
      cartState.items
        .filter(it =>
          it.product.node.handle === "cloudmax-smartwatch" ||
          (it.product.node.tags?.includes("smartwatch") && it.product.node.tags?.includes("gift")) ||
          it.variantId === STABLE_SW_VARIANT_ID
        )
        .forEach(it => cartState.removeItem(it.variantId));

      const watchProduct = {
        node: {
          id: "gid://external/cloudmax-smartwatch-gift",
          title: "Smartwatch Pro X",
          description: "FREE Gift",
          handle: "cloudmax-smartwatch",
          vendor: BRAND,
          productType: "Gift",
          tags: ["gift", "smartwatch", "cloudmax"],
          priceRange: { minVariantPrice: { amount: "0", currencyCode: "USD" } },
          images: { edges: [{ node: { url: smartwatchProX, altText: "Smartwatch Pro X — FREE Gift" } }] },
          variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/cloudmax-smartwatch-gift`, title: "Pro X", price: { amount: "0", currencyCode: "USD" }, compareAtPrice: { amount: "199.00", currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Model", value: "Pro X" }] } }] },
          options: [{ name: "Model", values: ["Pro X"] }],
        },
      };

      await addItem({
        product: watchProduct,
        variantId: STABLE_SW_VARIANT_ID,
        checkoutVariantId: STABLE_SW_VARIANT_ID,
        variantTitle: "FREE Gift 🎁 — Smartwatch Pro X",
        price: { amount: "0", currencyCode: "USD" },
        quantity: 1,
        selectedOptions: [{ name: "Model", value: "Pro X" }],
        isExternalProduct: true,
      });

      toast.success("Added to cart!", { description: `Cloud Max ${color.name} (${selectedSize}) + FREE Smartwatch Pro X`, position: "top-center" });
    } finally {
      setLoading(false);
    }
  };

  const reviews = [
    { name: "David T.", text: "Honestly the most comfortable sneakers I've owned. Wore them on a 10-hour shift, zero foot pain. The cloud sole really lives up to the name.", date: "April 2026", verified: true },
    { name: "Patricia M.", text: "I have wide feet and these fit perfectly without squeezing. Super lightweight and my knees stopped hurting after a week of wearing them daily.", date: "March 2026", verified: true },
    { name: "Carlos R.", text: "Got the black pair + free smartwatch. The watch alone is worth the price! Sneakers are insanely comfy too — it feels like walking on pillows.", date: "April 2026", verified: true },
    { name: "Megan H.", text: "I walk 15k+ steps a day for work. These changed my life. No more swollen feet, no more back pain. Buying another color this week.", date: "March 2026", verified: true },
    { name: "Tomás G.", text: "Bought the gray ones for the gym and casual wear. They breathe well, feel light and the bounce is incredible. The free watch is a great bonus.", date: "April 2026", verified: true },
    { name: "Lina F.", text: "Stylish, comfortable, and the smartwatch was a real surprise — works perfectly with my phone. Best purchase I've made this year.", date: "March 2026", verified: true },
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
            <span>{discount}% OFF + FREE Smartwatch Pro X</span>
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
                  <p className="text-sm text-muted-foreground mt-1.5">Cloud Foam Sole · All-Day Support · Free Smartwatch Pro X</p>
                </div>

                <StarRow rating="4.9" count="3,127 reviews" />

                <div className="flex items-baseline gap-3">
                  <span className="text-[32px] font-extrabold leading-none">{fmt(PRICE)}</span>
                  <span className="text-base text-muted-foreground line-through">{fmt(COMPARE_AT)}</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">{discount}% OFF</span>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-xl px-3 py-2 text-xs text-green-700 font-bold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  You save {fmt(COMPARE_AT - PRICE)} + FREE Smartwatch Pro X (worth $199)!
                </div>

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
                  <div className="flex gap-2 flex-wrap">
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

                {/* Free Smartwatch banner */}
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl px-3 py-2.5 flex items-center gap-3">
                  <img src={smartwatchProX} alt="Smartwatch Pro X" className="w-12 h-12 object-contain flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold leading-tight">FREE Smartwatch Pro X 🎁</p>
                    <p className="text-[10px] text-muted-foreground">
                      <span className="line-through">$199</span> <span className="text-green-600 font-bold">FREE</span> · auto-added with your order
                    </p>
                  </div>
                </div>

                {/* Extra pair upsell banner */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl px-3 py-2.5 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-green-600 text-white flex flex-col items-center justify-center flex-shrink-0 leading-none">
                    <span className="text-[9px] font-bold">ONLY</span>
                    <span className="text-[15px] font-extrabold">$59</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-bold leading-tight">Add another Cloud Max pair 🔥</p>
                    <p className="text-[10px] text-muted-foreground">
                      <span className="line-through">$119</span> <span className="text-green-600 font-bold">just $59</span> · pick any color in the cart
                    </p>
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
                      Add to Cart — {fmt(PRICE)}
                    </>
                  )}
                </button>

                <LowStockBadge seed1={71} seed2={29} />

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
              <img src={cmBlackPair} alt="Cloud Max in action" className="w-full h-full object-cover" loading="lazy" />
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
              <img src={cmBlackAngle} alt="Cloud Max comfort technology" className="w-full object-cover aspect-[16/9]" loading="lazy" />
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

          {/* FREE Smartwatch Spotlight */}
          <section className="py-10 border-t border-border">
            <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-orange-50 border border-orange-200 rounded-3xl p-6 sm:p-8">
              <div className="grid md:grid-cols-2 gap-6 items-center">
                <div className="rounded-2xl overflow-hidden bg-background aspect-square flex items-center justify-center">
                  <img src={smartwatchProX} alt="Smartwatch Pro X — FREE Gift" className="w-full h-full object-contain p-6" loading="lazy" />
                </div>
                <div>
                  <span className="inline-block text-[10px] font-bold text-orange-600 uppercase tracking-[0.2em] bg-orange-100 px-2 py-0.5 rounded-full mb-2">FREE GIFT 🎁</span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mb-2 leading-tight">Smartwatch Pro X</h2>
                  <p className="text-sm text-muted-foreground mb-3">
                    A premium smartwatch worth <span className="line-through">$199</span> — yours <span className="text-orange-600 font-bold">FREE</span> with every Cloud Max purchase. Heart rate monitor, sleep tracking, GPS, 7-day battery and IP68 water resistance.
                  </p>
                  <ul className="space-y-1.5 mb-4">
                    {["Heart rate & blood oxygen monitor", "Sleep & activity tracking", "GPS + 100+ workout modes", "7-day battery life", "Water-resistant IP68"].map((b, i) => (
                      <li key={i} className="flex items-start gap-2 text-[13px]">
                        <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="inline-flex h-[44px] px-6 rounded-xl bg-orange-500 text-white font-bold text-sm items-center justify-center hover:bg-orange-600 transition-colors gap-2"
                  >
                    <Gift className="w-4 h-4" />
                    Claim Your Free Watch
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Color showcase */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-orange-600 uppercase tracking-[0.2em]">{COLORS.length} COLORWAYS</span>
              <h2 className="text-2xl font-extrabold mt-1">Find Your Style</h2>
              <p className="text-sm text-muted-foreground mt-2">Add extra pairs in the cart for only $59 each</p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {COLORS.map(c => (
                <button
                  key={c.id}
                  onClick={() => { setSelectedColor(c.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className="rounded-2xl overflow-hidden bg-secondary aspect-square"
                  title={c.name}
                >
                  <img src={c.image} alt={c.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" loading="lazy" />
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
                    ["Free Smartwatch", true, false],
                    ["Price", "$119", "$200+"],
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
              <div className="flex justify-center mt-2"><StarRow rating="4.9" count="3,127 reviews" /></div>
            </div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              {reviews.map((r, i) => (
                <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden p-4">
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
              ))}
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
                  location: "Verified Buyer · Austin, TX",
                  text: "I'm a nurse on 12-hour shifts and these are the only sneakers that don't leave my feet aching. They feel like walking on actual clouds. The smartwatch was a sweet bonus too!",
                },
                {
                  img: testimonial2,
                  name: "Marcus T.",
                  location: "Verified Buyer · Brooklyn, NY",
                  text: "Travelled through 4 cities last month wearing only these. Zero blisters, zero foot pain. The build quality is way better than I expected for the price.",
                },
                {
                  img: testimonial3,
                  name: "Sofia R.",
                  location: "Verified Buyer · Miami, FL",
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
                { q: "Is the Smartwatch Pro X really free?", a: "Yes. Every Cloud Max order ships with a free Smartwatch Pro X (worth $199). It is automatically added to your cart at $0 — no code or extra step required." },
                { q: "Are Cloud Max good for people who stand all day?", a: "Absolutely. Nurses, teachers, retail workers and travellers consistently tell us Cloud Max eliminates foot fatigue and back pain after long days on their feet." },
                { q: "Do they help with plantar fasciitis or arch pain?", a: "Yes. The contoured memory foam insole provides exceptional arch support, and our podiatrist-recommended design helps relieve pressure on the plantar fascia." },
                { q: "What sizes are available?", a: "Cloud Max is available in US sizes 7 through 13, including half sizes. The fit is true to size — order your regular sneaker size." },
                { q: "What is your return policy?", a: "We offer a 30-day money-back guarantee. If Cloud Max isn't the most comfortable sneaker you've ever worn, return them for a full refund — no questions asked. You keep the smartwatch." },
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
              <p className="text-sm text-muted-foreground mb-4">Free Shipping · 30-Day Guarantee · FREE Smartwatch Pro X</p>
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex h-[52px] px-10 rounded-2xl bg-foreground text-background font-bold text-[15px] items-center justify-center hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] transition-all shadow-[0_16px_35px_rgba(0,0,0,0.15)] gap-2"
              >
                <Zap className="w-4 h-4" />
                Shop Now — $119
              </button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CloudMaxPage;
