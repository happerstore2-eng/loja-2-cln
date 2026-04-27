import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Star, Clock, ChevronDown, Zap, Battery, Sparkles, Target, Waves, Heart, Check, ArrowRight, Flame } from "lucide-react";
import productMain from "@/assets/cellulift/product-main.png";
import heroFeatures from "@/assets/cellulift/hero-features.png";
import standardFeatures from "@/assets/cellulift/standard-features.png";
import targetCellulite from "@/assets/cellulift/target-cellulite.png";
import twoSteps from "@/assets/cellulift/two-steps.png";
import whyItWorks from "@/assets/cellulift/why-it-works.png";
import beforeAfter from "@/assets/cellulift/before-after.png";
import targetStubborn from "@/assets/cellulift/target-stubborn.png";
import logoWhite from "@/assets/logo-white.png";
import { useCartStore } from "@/stores/cartStore";
import { CartDrawer } from "@/components/CartDrawer";
import { useLocaleStore } from "@/stores/localeStore";
import { formatPrice } from "@/lib/currency";
import { HlsVideo } from "@/components/HlsVideo";

const VIDEO_1 = "https://www.mastira.com/cdn/shop/videos/c/vp/eb90c371f1a247af966bfb8d7fda7a46/eb90c371f1a247af966bfb8d7fda7a46.m3u8?v=0";
const VIDEO_2 = "https://www.mastira.com/cdn/shop/videos/c/vp/09b4f7f545214aefb47b31f743b277f3/09b4f7f545214aefb47b31f743b277f3.m3u8?v=0";
const VIDEO_3 = "https://www.mastira.com/cdn/shop/videos/c/vp/499f11589a1f457099ff2e7b97ec7b84/499f11589a1f457099ff2e7b97ec7b84.m3u8?v=0";

const productImages = [productMain, heroFeatures, standardFeatures, targetCellulite, whyItWorks, beforeAfter];

const PRODUCT_PRICE_USD = 89;
const COMPARE_PRICE_USD = 159;
const SAVINGS_PCT = Math.round(((COMPARE_PRICE_USD - PRODUCT_PRICE_USD) / COMPARE_PRICE_USD) * 100);

const features = [
  { icon: Flame, title: "Red & Blue LED Therapy", desc: "Clinically inspired light targets stubborn cellulite at the source." },
  { icon: Zap, title: "6 Power Intensities", desc: "From subtle warmth to deep, sculpting pressure — you stay in control." },
  { icon: Sparkles, title: "Visibly Firmer Skin", desc: "Smooths dimples, tightens texture, restores tone in weeks." },
  { icon: Battery, title: "Cordless USB-C", desc: "Long-lasting battery. No wires, no waiting — just results." },
  { icon: Target, title: "Full-Body Sculpt", desc: "Thighs, glutes, belly, arms — wherever cellulite hides." },
  { icon: Waves, title: "Boosts Circulation", desc: "Activates lymphatic drainage to flush toxins and reduce puffiness." },
];

const reviews = [
  { name: "Jessica M.", rating: 5, text: "I've tried everything — creams, gym, brushing. Nothing came close to this. After 3 weeks my thighs are visibly smoother. I'm obsessed.", date: "2 days ago", verified: true },
  { name: "Sophie K.", rating: 5, text: "Finally something that actually works on cellulite. The red light + heat combo feels incredible and the results show fast.", date: "5 days ago", verified: true },
  { name: "Ana R.", rating: 5, text: "Cancelled my $200/month spa appointments. CelluLift Pro does the same thing in my own bathroom. Worth every penny.", date: "1 week ago", verified: true },
  { name: "Maria L.", rating: 5, text: "My back-of-thigh dimples are practically gone. I cried the first time I noticed. Wish I bought it sooner.", date: "1 week ago", verified: true },
  { name: "Laura P.", rating: 5, text: "Powerful but not painful. The 6 levels mean anyone can use it. My skin feels firmer after every single session.", date: "2 weeks ago", verified: true },
  { name: "Emma T.", rating: 5, text: "Game changer. I use it 10 minutes a day with body oil and the difference in 4 weeks is shocking. Pure magic.", date: "3 weeks ago", verified: true },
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
          <span className="bg-[#ff2e4d] text-white font-display text-2xl sm:text-3xl px-3 py-1.5 rounded-lg min-w-[56px] text-center shadow-[0_0_20px_rgba(255,46,77,0.4)]">
            {t.value}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-white/50 mt-1">{t.label}</span>
        </div>
      ))}
    </div>
  );
};

const CelluLiftPage = () => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);

  const currency = useLocaleStore((s) => s.currency);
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
          images: { edges: [{ node: { url: productMain, altText: "CelluLift Pro" } }] },
          variants: { edges: [{ node: { id: "gid://shopify/ProductVariant/cellulift-pro-default", title: "Default", price: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" }, compareAtPrice: { amount: String(COMPARE_PRICE_USD), currencyCode: "USD" }, selectedOptions: [{ name: "Style", value: "Pearl White" }] } }] },
          options: [{ name: "Style", values: ["Pearl White"] }],
          priceRange: { minVariantPrice: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" } },
        }
      } as any,
      variantId: "gid://shopify/ProductVariant/cellulift-pro-default",
      checkoutVariantId: "gid://shopify/ProductVariant/cellulift-pro-default",
      variantTitle: "Pearl White",
      price: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" },
      quantity,
      selectedOptions: [{ name: "Style", value: "Pearl White" }],
      isExternalProduct: true,
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Sticky top bar */}
      <div className="text-center py-2.5 text-xs font-bold tracking-widest uppercase sticky top-0 z-50 bg-[#ff2e4d] text-white">
        🔥 FLASH SALE — {SAVINGS_PCT}% OFF · FREE WORLDWIDE SHIPPING
      </div>

      {/* Header */}
      <header className="border-b border-white/10 py-4 px-4 bg-black">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-8" />
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/60 font-semibold hidden sm:block">Body Sculpt Series</span>
            <CartDrawer />
          </div>
        </div>
      </header>

      {/* Hero Product Section */}
      <section id="buy-section" className="container mx-auto px-4 py-8 lg:py-16">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-start">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-2xl overflow-hidden">
              <img src={productImages[selectedImage]} alt="CelluLift™ Pro" className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-6 gap-2">
              {productImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all bg-white ${selectedImage === i ? "border-[#ff2e4d]" : "border-transparent hover:border-white/30"}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] mb-2 font-bold">PANTHARI BEAUTY · BEST SELLER</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[0.95] mb-2">
                CELLULIFT<span className="text-[#ff2e4d]">™</span> PRO
              </h1>
              <p className="text-white/70 text-base font-medium">Smooth & Firm Skin — Anti-Cellulite Sculpt Device</p>
              <p className="text-white/50 text-sm mt-1">Red & Blue LED · Deep Massage · Heat Therapy · 6 Intensities</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-xs text-white/60 font-medium">4.9 · 3,184 verified reviews</span>
              </div>
            </div>

            {/* Price */}
            <div className="rounded-2xl bg-gradient-to-br from-[#ff2e4d]/20 to-[#ff2e4d]/5 border border-[#ff2e4d]/30 p-6 space-y-3">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-display text-4xl sm:text-5xl text-white">{fp.price}</span>
                <span className="text-white/40 line-through text-lg">{fp.compareAt}</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#ff2e4d] text-white">{SAVINGS_PCT}% OFF</span>
              </div>
              <p className="text-[10px] text-white/60 uppercase tracking-wider">You save {fp.savings} · Limited stock — selling fast</p>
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
                <p key={i} className="text-sm text-white/85 flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#ff2e4d] shrink-0" />
                  {point}
                </p>
              ))}
            </div>

            {/* Countdown */}
            <div className="text-center space-y-2 py-2">
              <p className="text-xs uppercase tracking-widest text-white/70 font-bold flex items-center justify-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Flash sale ends in
              </p>
              <CountdownTimer />
            </div>

            {/* Quantity */}
            <div>
              <p className="text-xs uppercase tracking-widest font-bold mb-3 text-white/80">Quantity</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-xl border border-white/20 flex items-center justify-center text-lg hover:bg-white/5 transition-colors">−</button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-xl border border-white/20 flex items-center justify-center text-lg hover:bg-white/5 transition-colors">+</button>
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={handleAddToCart}
              className="w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest bg-[#ff2e4d] text-white hover:bg-[#ff1a3d] transition-colors shadow-[0_0_30px_rgba(255,46,77,0.4)]"
            >
              ADD TO CART — {fp.price}
            </button>

            <p className="text-center text-[10px] text-white/50 uppercase tracking-wider">
              ⚡ 1,247 people viewing right now · 89 sold in the last hour
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, label: "Free Shipping" },
                { icon: ShieldCheck, label: "30-Day Guarantee" },
                { icon: RotateCcw, label: "Easy Returns" },
              ].map((badge, i) => (
                <div key={i} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                  <badge.icon className="w-5 h-5 text-[#ff2e4d]" />
                  <span className="text-[10px] uppercase tracking-wider font-semibold">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Video showcase 1 */}
      <section className="bg-zinc-950 py-16 lg:py-24 border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">SEE IT IN ACTION</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">DESTROY CELLULITE.<br />REVEAL THE BODY YOU WANT.</h2>
            <p className="text-white/60 text-sm mt-3 max-w-lg mx-auto">Watch CelluLift™ Pro work on real skin. Real circulation. Real results.</p>
          </div>
          <div className="max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-black">
            <HlsVideo src={VIDEO_1} className="w-full h-auto block" />
          </div>
        </div>
      </section>

      {/* Target Stubborn Cellulite */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src={targetCellulite} alt="Target stubborn cellulite" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold">TARGETED ATTACK</p>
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
                    <div className="w-6 h-6 rounded-full bg-[#ff2e4d] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-xs text-white/60 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={scrollToBuy} className="inline-flex items-center gap-2 bg-[#ff2e4d] text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#ff1a3d] transition-colors shadow-[0_0_20px_rgba(255,46,77,0.3)]">
                Get Yours Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Standard features image */}
      <section className="bg-zinc-950 py-16 lg:py-24 border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold">PRO-GRADE TECHNOLOGY</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                BUILT TO PERFORM.<br />MADE TO LAST.
              </h2>
              <p className="text-sm text-white/70 leading-relaxed">
                Every CelluLift™ Pro packs 6 intensity levels, dual red & blue LED therapy, manual control and a long-lasting battery — engineered to deliver clinic-level results in your hands.
              </p>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "6 Intensities", desc: "From gentle to intense" },
                  { label: "Red & Blue Light", desc: "Skin renewal therapy" },
                  { label: "Manual Control", desc: "One-touch adjustments" },
                  { label: "Standard Battery", desc: "USB-C, hours of use" },
                ].map((item, i) => (
                  <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-4 space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#ff2e4d]">{item.label}</p>
                    <p className="text-[11px] text-white/60">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-lg order-1 md:order-2 bg-white">
              <img src={standardFeatures} alt="CelluLift Pro features" className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Video showcase 2 */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">REAL APPLICATION</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">5 MINUTES.<br />THAT'S ALL IT TAKES.</h2>
          </div>
          <div className="max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-black">
            <HlsVideo src={VIDEO_2} className="w-full h-auto block" />
          </div>
        </div>
      </section>

      {/* 2 Steps */}
      <section className="bg-zinc-950 py-16 lg:py-24 border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src={twoSteps} alt="Just 2 steps to an effective massage" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold">SIMPLE ROUTINE</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                JUST 2 STEPS.<br />ZERO EFFORT.
              </h2>
              <div className="space-y-5">
                {[
                  { step: "1", title: "Prep with body oil", desc: "Apply oil generously so the device glides effortlessly." },
                  { step: "2", title: "Massage 5 minutes", desc: "Pick your intensity, glide in slow circles, feel the heat work." },
                ].map((s, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="w-12 h-12 rounded-full bg-[#ff2e4d] text-white flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(255,46,77,0.4)]">
                      <span className="font-display text-xl">{s.step}</span>
                    </div>
                    <div>
                      <p className="text-base font-bold">{s.title}</p>
                      <p className="text-sm text-white/60 mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs uppercase tracking-widest text-white/50 font-bold mt-4">Target areas: Legs · Abdomen · Glutes · Arms</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why It Works */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold">WHY THIS ACTUALLY WORKS</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                CREAMS DON'T WORK.<br />THIS DOES.
              </h2>
              <p className="text-sm text-white/70 leading-relaxed">
                Cellulite lives <em>under</em> the skin. Topical creams never reach it. CelluLift™ Pro penetrates deeper — combining heat, vibration and light to attack the source.
              </p>
              <div className="space-y-3">
                {[
                  "Reaches deeper than topical solutions",
                  "Supports natural circulation flow",
                  "Designed for real, visible change",
                ].map((point, i) => (
                  <div key={i} className="flex gap-3 items-center">
                    <div className="w-6 h-6 rounded-full bg-[#ff2e4d] text-white flex items-center justify-center shrink-0">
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
      <section className="bg-zinc-950 py-16 lg:py-24 border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">REAL TRANSFORMATIONS</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">VISIBLE RESULTS.<br />JUST A FEW WEEKS.</h2>
          </div>
          <div className="max-w-2xl mx-auto rounded-3xl overflow-hidden shadow-2xl bg-white">
            <img src={beforeAfter} alt="Before and after results" className="w-full h-auto" />
          </div>
          <p className="text-center text-xs text-white/50 mt-6 max-w-md mx-auto uppercase tracking-wider">
            From cellulite-prone skin to firmer, smoother skin — without spa appointments.
          </p>
        </div>
      </section>

      {/* Video showcase 3 */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">EVERY CURVE. EVERY ANGLE.</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">DESIGNED FOR<br />THE WHOLE BODY.</h2>
          </div>
          <div className="max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/10 bg-black">
            <HlsVideo src={VIDEO_3} className="w-full h-auto block" />
          </div>
        </div>
      </section>

      {/* Target stubborn areas */}
      <section className="bg-zinc-950 py-16 lg:py-24 border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg bg-white">
              <img src={targetStubborn} alt="Target stubborn areas" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold">NO SPOT IS SAFE</p>
              <h2 className="font-display text-3xl sm:text-5xl tracking-tight leading-tight">
                TARGET STUBBORN AREAS<br />THAT WON'T GO AWAY.
              </h2>
              <p className="text-sm text-white/70 leading-relaxed">
                Lower belly. Inner thighs. Back of arms. The places diet and exercise never reach — CelluLift™ Pro hits them all, with surgical precision.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Belly", "Thighs", "Glutes", "Arms", "Hips", "Back"].map(area => (
                  <span key={area} className="text-[10px] font-bold uppercase tracking-wider bg-[#ff2e4d]/15 border border-[#ff2e4d]/30 text-[#ff2e4d] px-3 py-1.5 rounded-full">{area}</span>
                ))}
              </div>
              <button onClick={scrollToBuy} className="inline-flex items-center gap-2 bg-[#ff2e4d] text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#ff1a3d] transition-colors shadow-[0_0_20px_rgba(255,46,77,0.3)]">
                Claim Yours <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">PRO-GRADE TECHNOLOGY</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">WHY CELLULIFT<span className="text-[#ff2e4d]">™</span> PRO?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#ff2e4d]/40 transition-colors space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#ff2e4d]/15 flex items-center justify-center">
                  <f.icon className="w-6 h-6 text-[#ff2e4d]" />
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wider">{f.title}</h3>
                <p className="text-sm text-white/65 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Banner */}
      <section className="bg-[#ff2e4d] text-white py-16 lg:py-20">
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
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">CUSTOMER REVIEWS</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">REAL WOMEN. REAL RESULTS.</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {reviews.map((r, i) => (
              <div key={i} className="p-6 rounded-2xl border border-white/10 bg-white/5 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {Array.from({ length: r.rating }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  {r.verified && <span className="text-[9px] bg-[#ff2e4d]/15 text-[#ff2e4d] px-2 py-0.5 rounded-full font-semibold uppercase">Verified</span>}
                </div>
                <p className="text-sm text-white/85 leading-relaxed">"{r.text}"</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{r.name}</span>
                  <span className="text-[10px] text-white/50">{r.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="bg-zinc-950 py-16 lg:py-24 border-y border-white/10">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">COMPARE & SAVE</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">SPA VS. CELLULIFT<span className="text-[#ff2e4d]">™</span> PRO</h2>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="grid grid-cols-3 gap-4 text-center mb-4">
              <div />
              <p className="text-xs font-bold uppercase tracking-wider text-white/60">Spa Treatment</p>
              <p className="text-xs font-bold uppercase tracking-wider text-[#ff2e4d]">CelluLift™ Pro</p>
            </div>
            {[
              { label: "Cost per session", spa: "$80–$200", ours: fp.price + " (one-time)" },
              { label: "Convenience", spa: "Appointments", ours: "Anytime, anywhere" },
              { label: "Results", spa: "Professional", ours: "Professional" },
              { label: "Privacy", spa: "Shared space", ours: "100% private" },
              { label: "Long-term cost", spa: "$2,000+/year", ours: fp.price + " total" },
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-3 gap-4 py-3 border-b border-white/10 text-sm">
                <p className="font-semibold text-xs uppercase tracking-wider">{row.label}</p>
                <p className="text-center text-white/50">{row.spa}</p>
                <p className="text-center font-bold text-white">{row.ours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#ff2e4d] font-bold mb-3">QUESTIONS?</p>
            <h2 className="font-display text-3xl sm:text-5xl tracking-tight">FREQUENTLY ASKED</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-white/10 bg-white/5 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-white/5 transition-colors"
                >
                  <span className="text-sm font-semibold pr-4">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 transition-transform text-[#ff2e4d] ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5">
                    <p className="text-sm text-white/70 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-gradient-to-br from-[#ff2e4d] to-[#c01030] text-white py-20">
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
            className="inline-block px-12 py-5 rounded-xl font-bold text-sm uppercase tracking-widest bg-black text-white hover:bg-zinc-900 transition-colors"
          >
            CLAIM YOURS — {SAVINGS_PCT}% OFF
          </button>
          <p className="text-[10px] uppercase tracking-wider opacity-80">
            Free worldwide shipping · 30-day money-back guarantee
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-10 bg-black">
        <div className="container mx-auto px-4 text-center space-y-4">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-6 mx-auto" />
          </Link>
          <p className="text-[10px] uppercase tracking-[0.2em] text-white/40">
            © {new Date().getFullYear()} Panthari · All rights reserved
          </p>
          <div className="flex justify-center gap-6">
            {["Privacy Policy", "Terms of Service", "Shipping"].map((link, i) => (
              <Link key={i} to={`/policies/${link.toLowerCase().replace(/\s/g, '-')}`} className="text-[10px] uppercase tracking-wider text-white/40 hover:text-white transition-colors">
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
