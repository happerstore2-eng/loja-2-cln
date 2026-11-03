import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { buildCheckoutPermalink } from "@/lib/checkoutMapping";
import { ShieldCheck, Truck, RotateCcw, Star, Clock, ChevronDown, Zap, Battery, Sparkles, Target, Waves, Check, ArrowRight, Flame } from "lucide-react";
import productMain from "@/assets/cellulift/product-main.png";
import heroFeatures from "@/assets/cellulift/hero-features.png";
import standardFeatures from "@/assets/cellulift/standard-features.png";
import targetCellulite from "@/assets/cellulift/target-cellulite.png";
import twoSteps from "@/assets/cellulift/two-steps.png";
import whyItWorks from "@/assets/cellulift/why-it-works.png";
import beforeAfter from "@/assets/cellulift/before-after.png";
import targetStubborn from "@/assets/cellulift/target-stubborn.png";
import review1 from "@/assets/cellulift/review-1.png";
import review2 from "@/assets/cellulift/review-2.png";
import review3 from "@/assets/cellulift/review-3.png";
import review4 from "@/assets/cellulift/review-4.png";
import review5 from "@/assets/cellulift/review-5.png";
import review6 from "@/assets/cellulift/review-6.png";
import logoWhite from "@/assets/logo-white.png";
import { useCartStore } from "@/stores/cartStore";
import { CartDrawer } from "@/components/CartDrawer";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";

// Clean product shot (image 2) as main, then the rest
const productImages = [productMain, heroFeatures, standardFeatures, targetCellulite, whyItWorks, beforeAfter];

const PRODUCT_PRICE_USD = 89;
const COMPARE_PRICE_USD = 159;
const SAVINGS_PCT = Math.round(((COMPARE_PRICE_USD - PRODUCT_PRICE_USD) / COMPARE_PRICE_USD) * 100);

const ACCENT = "#111111"; // black, works on white

const features = [
  { icon: Flame, title: "Red & Blue LED Therapy", desc: "Clinically inspired light targets stubborn cellulite at the source." },
  { icon: Zap, title: "6 Power Intensities", desc: "From subtle warmth to deep, sculpting pressure — you stay in control." },
  { icon: Sparkles, title: "Visibly Firmer Skin", desc: "Smooths dimples, tightens texture, restores tone in weeks." },
  { icon: Battery, title: "Cordless USB-C", desc: "Long-lasting battery. No wires, no waiting — just results." },
  { icon: Target, title: "Full-Body Sculpt", desc: "Thighs, glutes, belly, arms — wherever cellulite hides." },
  { icon: Waves, title: "Boosts Circulation", desc: "Activates lymphatic drainage to flush toxins and reduce puffiness." },
];

const reviews = [
  { name: "Jessica M.", rating: 5, text: "I've tried everything — creams, gym, brushing. Nothing came close to this. After 3 weeks my thighs are visibly smoother. I'm obsessed.", date: "2 days ago", verified: true, image: review1 },
  { name: "Sophie K.", rating: 5, text: "Finally something that actually works on cellulite. The red light + heat combo feels incredible and the results show fast.", date: "5 days ago", verified: true, image: review2 },
  { name: "Ana R.", rating: 5, text: "Cancelled my $200/month spa appointments. CelluLift Pro does the same thing in my own bathroom. Worth every penny.", date: "1 week ago", verified: true, image: review3 },
  { name: "Maria L.", rating: 5, text: "My back-of-thigh dimples are practically gone. I cried the first time I noticed. Wish I bought it sooner.", date: "1 week ago", verified: true, image: review4 },
  { name: "Laura P.", rating: 5, text: "Powerful but not painful. The 6 levels mean anyone can use it. My skin feels firmer after every single session.", date: "2 weeks ago", verified: true, image: review5 },
  { name: "Emma T.", rating: 5, text: "Game changer. I use it 10 minutes a day with body oil and the difference in 4 weeks is shocking. Pure magic.", date: "3 weeks ago", verified: true, image: review6 },
];

const faqs = [
  { q: "Does CelluLift™ Pro really reduce cellulite?", a: "Yes. By combining red & blue LED light, deep vibration massage, and heat therapy, CelluLift™ Pro stimulates circulation, breaks down stubborn fat pockets, and visibly smooths skin texture. Most users see results in 2–4 weeks." },
  { q: "How often should I use it?", a: "For best results, use 5–10 minutes per area, 4–5 times a week. Always apply body oil first to glide smoothly and protect the skin." },
  { q: "Is it safe? Will it hurt?", a: "100% safe and non-invasive. With 6 intensity levels, you start gentle and work up. Most users describe it as deeply relaxing — like a professional spa treatment." },
  { q: "Where can I use it on my body?", a: "Thighs, glutes, belly, arms, hips, back — anywhere stubborn cellulite or loose skin appears." },
  { q: "How long does the battery last?", a: "A full USB-C charge lasts 2–3 hours of continuous use — enough for 8–12 full sessions." },
  { q: "What if it doesn't work for me?", a: "We offer a 30-day money-back guarantee. If you're not seeing results, return it for a full refund. No questions, no hassle." },
];

const CountdownTimer = () => {
  const [time, setTime] = useState({ hours: 5, minutes: 47, seconds: 33 });
  useEffect(() => {
    const interval = setInterval(() => {
      setTime((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; minutes = 59; seconds = 59; }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="flex items-center gap-2 justify-center">
      {[
        { label: "HRS", value: pad(time.hours) },
        { label: "MIN", value: pad(time.minutes) },
        { label: "SEC", value: pad(time.seconds) },
      ].map((t, i) => (
        <div key={i} className="flex flex-col items-center">
          <span style={{ backgroundColor: ACCENT }} className="text-white font-display text-2xl sm:text-3xl px-3 py-1.5 rounded-lg min-w-[56px] text-center">
            {t.value}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-neutral-500 mt-1">{t.label}</span>
        </div>
      ))}
    </div>
  );
};

const CelluLiftPage = () => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);

  const currency = useLiveCurrency();
  const detectLocale = useLocaleStore((s) => s.detectLocale);
  useEffect(() => { detectLocale(); }, [detectLocale]);

  const fp = useMemo(() => ({
    price: formatPrice(PRODUCT_PRICE_USD, currency),
    compareAt: formatPrice(COMPARE_PRICE_USD, currency),
    savings: formatPrice(COMPARE_PRICE_USD - PRODUCT_PRICE_USD, currency),
  }), [currency]);

  const scrollToBuy = () => {
    document.getElementById("buy-section")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleAddToCart = async () => {
    const { addItem } = useCartStore.getState();
    await addItem({
      product: {
        node: {
          id: "cellulift-pro-1",
          title: "CelluLift™ Pro",
          description: "Smooth & Firm Skin — Anti-Cellulite Therapy Device",
          handle: "cellulift-pro",
          vendor: "Panthari",
          productType: "Beauty Device",
          tags: ["beauty", "cellulite", "cellulift"],
          images: { edges: [{ node: { url: heroFeatures, altText: "CelluLift Pro" } }] },
          variants: { edges: [{ node: { id: "gid://shopify/ProductVariant/43282144690266", title: "Default", price: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" }, compareAtPrice: { amount: String(COMPARE_PRICE_USD), currencyCode: "USD" }, selectedOptions: [{ name: "Style", value: "Pearl White" }] } }] },
          options: [{ name: "Style", values: ["Pearl White"] }],
          priceRange: { minVariantPrice: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" } },
        }
      } as any,
      variantId: "gid://shopify/ProductVariant/43282144690266",
      checkoutVariantId: "gid://shopify/ProductVariant/43282144690266",
      variantTitle: "Pearl White",
      price: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" },
      quantity,
      selectedOptions: [{ name: "Style", value: "Pearl White" }],
      isExternalProduct: true,
    });
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      {/* Sticky top bar */}
      <div className="relative z-50">
      <div style={{ backgroundColor: ACCENT }} className="text-center py-2.5 text-xs font-bold tracking-widest uppercase text-white">
        🔥 FLASH SALE% OFF · FREE LOCAL SHIPPING
      </div>

      {/* Header */}
      <header className="border-b border-neutral-200 py-4 px-4 bg-white">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-8 invert" />
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 font-semibold hidden sm:block">Body Sculpt Series</span>
            <CartDrawer />
          </div>
        </div>
      </header>
      </div>

      {/* Hero Product Section */}
      <section id="buy-section" className="container mx-auto px-4 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-neutral-50 rounded-2xl overflow-hidden border border-neutral-100">
              <img src={productImages[selectedImage]} alt="CelluLift™ Pro" className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-6 gap-2">
              {productImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  style={selectedImage === i ? { borderColor: ACCENT } : {}}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all bg-neutral-50 ${selectedImage === i ? "" : "border-transparent hover:border-neutral-300"}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] mb-2 font-bold">PANTHARI BEAUTY · BEST SELLER</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[0.95] mb-2">
                CELLULIFT<span style={{ color: ACCENT }}>™</span> PRO
              </h1>
              <p className="text-neutral-700 text-base font-medium">Smooth & Firm Skin — Anti-Cellulite Sculpt Device</p>
              <p className="text-neutral-500 text-sm mt-1">Red & Blue LED · Deep Massage · Heat Therapy · 6 Intensities</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <span className="text-xs text-neutral-600 font-medium">4.9 · 3,184 verified reviews</span>
              </div>
            </div>

            {/* Price */}
            <div style={{ borderColor: `${ACCENT}40`, backgroundColor: `${ACCENT}08` }} className="rounded-2xl border p-6 space-y-3">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display text-4xl sm:text-5xl text-neutral-900">{fp.price}</span>
                <span className="text-neutral-400 line-through text-lg">{fp.compareAt}</span>
                <span style={{ backgroundColor: ACCENT }} className="text-xs font-bold px-2.5 py-1 rounded-full text-white">{SAVINGS_PCT}% OFF</span>
              </div>
              <p className="text-[10px] text-neutral-600 uppercase tracking-wider">You save {fp.savings} · Limited stock — selling fast</p>
            </div>

            {/* Key selling points */}
            <div className="space-y-2.5">
              {[
                "Visibly reduces cellulite & dimpled skin",
                "Firms, lifts and tones in weeks",
                "Red & blue LED stimulates collagen",
                "Boosts circulation & lymphatic drainage",
                "Spa-grade results from your couch",
              ].map((point, i) => (
                <p key={i} className="text-sm text-neutral-800 flex items-center gap-2">
                  <Check style={{ color: ACCENT }} className="w-4 h-4 shrink-0" />
                  {point}
                </p>
              ))}
            </div>

            {/* Countdown */}
            <div className="text-center space-y-2 py-2">
              <p className="text-xs uppercase tracking-widest text-neutral-700 font-bold flex items-center justify-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Flash sale ends in
              </p>
              <CountdownTimer />
            </div>

            {/* Quantity */}
            <div>
              <p className="text-xs uppercase tracking-widest font-bold mb-3 text-neutral-800">Quantity</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-xl border border-neutral-300 flex items-center justify-center text-lg hover:bg-neutral-50 transition-colors">−</button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-xl border border-neutral-300 flex items-center justify-center text-lg hover:bg-neutral-50 transition-colors">+</button>
              </div>
            </div>

            {/* CTA */}
            <ProductPurchaseButton showBenefits
              onClick={handleAddToCart}
              className=" w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
            >
              ADD TO CART
            </ProductPurchaseButton>

            <p className="text-center text-[10px] text-neutral-500 uppercase tracking-wider">
              ⚡ 1,247 people viewing right now · 89 sold in the last hour
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, label: "Free Shipping" },
                { icon: ShieldCheck, label: "30-Day Guarantee" },
                { icon: RotateCcw, label: "Easy Returns" },
              ].map((badge, i) => (
                <div key={i} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-neutral-50 border border-neutral-100 text-center">
                  <badge.icon style={{ color: ACCENT }} className="w-5 h-5" />
                  <span className="text-[10px] uppercase tracking-wider font-semibold">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Target Stubborn Cellulite */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src="https://cdn.shopify.com/s/files/1/0948/9783/2302/files/togifcelulite-ezgif.com-video-to-webp-converter.webp?v=1766414476" alt="Target stubborn cellulite" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold">TARGETED ATTACK</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                STUBBORN CELLULITE<br />MEETS ITS MATCH.
              </h2>
              <div className="space-y-3">
                {[
                  { title: "Smoother, firmer-looking skin", desc: "Visible texture improvement in 2–4 weeks." },
                  { title: "Red & blue light for skin texture", desc: "Stimulates collagen and tightens fibers." },
                  { title: "Feel lighter legs instantly", desc: "Reduces water retention and puffiness." },
                  { title: "Boosts circulation & drainage", desc: "Flushes toxins, reveals tighter skin." },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div style={{ backgroundColor: ACCENT }} className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-xs text-neutral-600 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={scrollToBuy} style={{ backgroundColor: ACCENT }} className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity">
                Get Yours Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Standard features image */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold">PRO-GRADE TECHNOLOGY</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                BUILT TO PERFORM.<br />MADE TO LAST.
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Every CelluLift™ Pro packs 6 intensity levels, dual red & blue LED therapy, manual control and a long-lasting battery — engineered to deliver clinic-level results in your hands.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "6 Intensities", desc: "From gentle to intense" },
                  { label: "Red & Blue Light", desc: "Skin renewal therapy" },
                  { label: "Manual Control", desc: "One-touch adjustments" },
                  { label: "Standard Battery", desc: "USB-C, hours of use" },
                ].map((item, i) => (
                  <div key={i} className="bg-neutral-50 border border-neutral-100 rounded-xl p-4 space-y-1">
                    <p style={{ color: ACCENT }} className="text-xs font-bold uppercase tracking-wider">{item.label}</p>
                    <p className="text-[11px] text-neutral-600">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-lg order-1 md:order-2 bg-white">
              <img src={targetCellulite} alt="CelluLift Pro features" className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* 2 Steps */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src={twoSteps} alt="Just 2 steps to an effective massage" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold">SIMPLE ROUTINE</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                JUST 2 STEPS.<br />ZERO EFFORT.
              </h2>
              <div className="space-y-5">
                {[
                  { step: "1", title: "Prep with body oil", desc: "Apply oil generously so the device glides effortlessly." },
                  { step: "2", title: "Massage 5 minutes", desc: "Pick your intensity, glide in slow circles, feel the heat work." },
                ].map((s, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div style={{ backgroundColor: ACCENT, boxShadow: `0 10px 25px -8px ${ACCENT}66` }} className="w-12 h-12 rounded-full text-white flex items-center justify-center shrink-0">
                      <span className="font-display text-xl">{s.step}</span>
                    </div>
                    <div>
                      <p className="text-base font-bold">{s.title}</p>
                      <p className="text-sm text-neutral-600 mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs uppercase tracking-widest text-neutral-500 font-bold mt-4">Target areas: Legs · Abdomen · Glutes · Arms</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why It Works */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold">WHY THIS ACTUALLY WORKS</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                CREAMS DON'T WORK.<br />THIS DOES.
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Cellulite lives <em>under</em> the skin. Topical creams never reach it. CelluLift™ Pro penetrates deeper — combining heat, vibration and light to attack the source.
              </p>
              <div className="space-y-3">
                {[
                  "Reaches deeper than topical solutions",
                  "Supports natural circulation flow",
                  "Designed for real, visible change",
                ].map((point, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <div style={{ backgroundColor: ACCENT }} className="w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-sm font-semibold">{point}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-lg order-1 md:order-2 bg-white">
              <img src={whyItWorks} alt="Why CelluLift Pro works" className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Before & After */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold mb-3">REAL TRANSFORMATIONS</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">VISIBLE RESULTS.<br />JUST A FEW WEEKS.</h2>
          </div>
          <div className="max-w-2xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-white">
            <img src={beforeAfter} alt="Before and after results" className="w-full h-auto" />
          </div>
          <p className="text-center text-xs text-neutral-500 mt-6 max-w-md mx-auto uppercase tracking-wider">
            From cellulite-prone skin to firmer, smoother skin — without spa appointments.
          </p>
        </div>
      </section>

      {/* Target stubborn areas */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src={targetStubborn} alt="Target stubborn areas" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold">NO SPOT IS SAFE</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                TARGET STUBBORN AREAS<br />THAT WON'T GO AWAY.
              </h2>
              <p className="text-sm text-neutral-700 leading-relaxed">
                Lower belly. Inner thighs. Back of arms. The places diet and exercise never reach — CelluLift™ Pro hits them all, with surgical precision.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Belly", "Thighs", "Glutes", "Arms", "Hips", "Back"].map(area => (
                  <span key={area} style={{ backgroundColor: `${ACCENT}12`, borderColor: `${ACCENT}33`, color: ACCENT }} className="text-[10px] font-bold uppercase tracking-wider border px-3 py-1.5 rounded-full">{area}</span>
                ))}
              </div>
              <button onClick={scrollToBuy} style={{ backgroundColor: ACCENT }} className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity">
                Claim Yours <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold mb-3">PRO-GRADE TECHNOLOGY</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">WHY CELLULIFT<span style={{ color: ACCENT }}>™</span> PRO?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl border border-neutral-200 bg-white hover:shadow-lg transition-shadow space-y-3">
                <div style={{ backgroundColor: `${ACCENT}15` }} className="w-12 h-12 rounded-xl flex items-center justify-center">
                  <f.icon style={{ color: ACCENT }} className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wider">{f.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Banner */}
      <section style={{ backgroundColor: ACCENT }} className="text-white py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center space-y-6">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-80">PROVEN RESULTS</p>
          <h2 className="font-display text-3xl sm:text-5xl tracking-tight">JOINED BY 25,000+ WOMEN<br />WHO REFUSED TO HIDE.</h2>
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto pt-4">
            {[
              { value: "96%", label: "Saw visible firming" },
              { value: "4.9★", label: "Average rating" },
              { value: "25K+", label: "Happy customers" },
            ].map((stat, i) => (
              <div key={i} className="space-y-1">
                <p className="font-display text-3xl sm:text-5xl">{stat.value}</p>
                <p className="text-[10px] uppercase tracking-wider opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold mb-3">CUSTOMER REVIEWS</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">REAL WOMEN. REAL RESULTS.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {reviews.map((r, i) => (
              <div key={i} className="rounded-2xl border border-neutral-200 bg-white overflow-hidden flex flex-col">
                <div className="aspect-square bg-neutral-50 overflow-hidden">
                  <img src={r.image} alt={`Photo from ${r.name}`} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-5 space-y-3 flex-1 flex flex-col">
                  <div className="flex items-center gap-2">
                    <div className="flex">
                      {Array.from({ length: r.rating }).map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                      ))}
                    </div>
                    {r.verified && <span style={{ backgroundColor: `${ACCENT}15`, color: ACCENT }} className="text-[9px] px-2 py-0.5 rounded-full font-semibold uppercase">Verified</span>}
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed flex-1">"{r.text}"</p>
                  <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                    <span className="text-xs font-bold">{r.name}</span>
                    <span className="text-[10px] text-neutral-500">{r.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="bg-neutral-50 py-16 lg:py-24 border-y border-neutral-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold mb-3">COMPARE & SAVE</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">SPA VS. CELLULIFT<span style={{ color: ACCENT }}>™</span> PRO</h2>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="grid grid-cols-3 gap-4 text-center mb-4">
              <div />
              <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">Spa Treatment</p>
              <p style={{ color: ACCENT }} className="text-xs font-bold uppercase tracking-wider">CelluLift™ Pro</p>
            </div>
            {[
              { label: "Cost per session", spa: "$80–$200", ours: fp.price + " (one-time)" },
              { label: "Convenience", spa: "Appointments", ours: "Anytime, anywhere" },
              { label: "Results", spa: "Professional", ours: "Professional" },
              { label: "Privacy", spa: "Shared space", ours: "100% private" },
              { label: "Long-term cost", spa: "$2,000+/year", ours: fp.price + " total" },
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-3 gap-4 py-3 border-b border-neutral-200 text-sm">
                <p className="font-semibold text-xs uppercase tracking-wider">{row.label}</p>
                <p className="text-center text-neutral-500">{row.spa}</p>
                <p className="text-center font-bold text-neutral-900">{row.ours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <p style={{ color: ACCENT }} className="text-[10px] uppercase tracking-[0.3em] font-bold mb-3">QUESTIONS?</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">FREQUENTLY ASKED</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-neutral-200 bg-white rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-neutral-50 transition-colors"
                >
                  <span className="text-sm font-semibold pr-4">{faq.q}</span>
                  <ChevronDown style={{ color: ACCENT }} className={`w-5 h-5 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5">
                    <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section style={{ background: `linear-gradient(135deg, ${ACCENT}, #8a0d24)` }} className="text-white py-20">
        <div className="container mx-auto px-4 text-center space-y-6 max-w-2xl">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-80">LIMITED FLASH SALE</p>
          <h2 className="font-display text-4xl sm:text-6xl tracking-tight leading-[0.95]">
            STOP HIDING.<br />START SCULPTING.
          </h2>
          <div className="flex items-baseline gap-3 justify-center">
            <span className="font-display text-5xl">{fp.price}</span>
            <span className="line-through opacity-60 text-xl">{fp.compareAt}</span>
          </div>
          <button
            onClick={scrollToBuy}
            className="inline-block px-12 py-5 rounded-xl font-bold text-sm uppercase tracking-widest bg-white text-neutral-900 hover:bg-neutral-100 transition-colors"
          >
            CLAIM YOURS% OFF
          </button>
          <p className="text-[10px] uppercase tracking-wider opacity-80">
            Free local shipping · 30-day money-back guarantee
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 py-10 bg-white">
        <div className="container mx-auto px-4 text-center space-y-4">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-6 mx-auto invert" />
          </Link>
          <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            © {new Date().getFullYear()} Panthari · All rights reserved
          </p>
          <div className="flex justify-center gap-6">
            {["Privacy Policy", "Terms of Service", "Shipping"].map((link, i) => (
              <Link key={i} to={`/policies/${link.toLowerCase().replace(/\s/g, '-')}`} className="text-[10px] uppercase tracking-wider text-neutral-500 hover:text-neutral-900 transition-colors">
                {link}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CelluLiftPage;
