import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Star, Clock, ChevronDown, Zap, Battery, Sparkles, Target, Waves, Heart, Check, ArrowRight } from "lucide-react";
import productPro from "@/assets/bodylift/product-pro.png";
import suctionControl from "@/assets/bodylift/suction-control.png";
import bellyMassage from "@/assets/bodylift/belly-massage.png";
import threeIn1Feature from "@/assets/bodylift/3in1-feature.png";
import spaResults from "@/assets/bodylift/spa-results.png";
import routineSteps from "@/assets/bodylift/routine-steps.png";
import logoWhite from "@/assets/logo-white.png";
import { useCartStore } from "@/stores/cartStore";
import { CartDrawer } from "@/components/CartDrawer";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";

const CELLULITE_GIF = "https://cdn.shopify.com/s/files/1/0948/9783/2302/files/togifcelulite-ezgif.com-video-to-webp-converter.webp?v=1766414476";

const productImages = [productPro, threeIn1Feature, bellyMassage, spaResults, suctionControl, routineSteps];

const PRODUCT_PRICE_USD = 49.99;
const COMPARE_PRICE_USD = 89.99;

const features = [
  { icon: Zap, title: "4-in-1 Therapy System", desc: "Red LED, EMS, vibration & suction work together for visible results." },
  { icon: Target, title: "9-Level Intensity", desc: "Fully customisable from gentle relaxation to deep tissue therapy." },
  { icon: Sparkles, title: "Smooths & Firms", desc: "Combats cellulite and skin sagging for a toned, glowing look." },
  { icon: Battery, title: "Rechargeable", desc: "Long-lasting USB-C battery. No cords, no hassle — use anywhere." },
  { icon: Waves, title: "Full-Body Use", desc: "Arms, thighs, belly, back — works on every area you want to tone." },
  { icon: Heart, title: "Spa-Grade Quality", desc: "Professional-level results from the comfort of your own home." },
];

const reviews = [
  { name: "Maria L.", rating: 5, text: "I've been using it for 3 weeks and I can already see a difference on my thighs. The suction mode is amazing! Love how portable it is.", date: "3 days ago", verified: true },
  { name: "Sophie K.", rating: 5, text: "Way better than I expected for the price. The LED therapy feels luxurious and the 9 intensity levels let me customize perfectly.", date: "1 week ago", verified: true },
  { name: "Ana R.", rating: 5, text: "Replaces my expensive spa sessions. My skin feels smoother and firmer after just 2 weeks of daily use. Highly recommend!", date: "1 week ago", verified: true },
  { name: "Jessica M.", rating: 5, text: "The packaging was beautiful, arrived fast, and the device itself is premium quality. My new favorite self-care tool!", date: "2 weeks ago", verified: true },
  { name: "Laura P.", rating: 4, text: "Great product! Takes a few days to get used to the suction but once you do, the results speak for themselves.", date: "2 weeks ago", verified: true },
];

const faqs = [
  { q: "How does the BodyLift Pro™ work?", a: "It combines 4 technologies — Red LED light therapy, EMS microcurrent, vibration massage, and vacuum suction — to stimulate circulation, break down fat deposits, and firm the skin." },
  { q: "How soon will I see results?", a: "Most users notice smoother, firmer skin within 2-4 weeks of consistent daily use (10-15 minutes per session)." },
  { q: "Is it painful to use?", a: "Not at all! With 9 intensity levels, you can start gentle and increase as you get comfortable. Most users find it relaxing." },
  { q: "Can I use it on my face?", a: "The BodyLift Pro™ is designed for body use — thighs, arms, belly, hips, and back. We recommend a dedicated facial device for the face." },
  { q: "How long does the battery last?", a: "A full charge lasts approximately 2-3 hours of continuous use, which is enough for 8-12 sessions." },
  { q: "What's your return policy?", a: "We offer a 30-day money-back guarantee. If you're not satisfied, return it for a full refund — no questions asked." },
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
          <span className="bg-foreground text-background font-display text-2xl sm:text-3xl px-3 py-1.5 rounded-lg min-w-[56px] text-center">
            {t.value}
          </span>
          <span className="text-[9px] uppercase tracking-widest text-muted-foreground mt-1">{t.label}</span>
        </div>
      ))}
    </div>
  );
};

const BodyLiftProPage = () => {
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
          id: "bodylift-pro-1",
          title: "Panthari BodyLift Pro™",
          description: "4-in-1 Cellulite Massager SculptGlow™",
          handle: "bodylift-pro",
          vendor: "Panthari",
          productType: "Beauty Device",
          tags: ["beauty", "massager", "bodylift"],
          images: { edges: [{ node: { url: productPro, altText: "Panthari BodyLift Pro" } }] },
          variants: { edges: [{ node: { id: "gid://shopify/ProductVariant/bodylift-pro-default", title: "Default", price: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" }, compareAtPrice: { amount: String(COMPARE_PRICE_USD), currencyCode: "USD" }, selectedOptions: [{ name: "Style", value: "Rose Gold" }] } }] },
          options: [{ name: "Style", values: ["Rose Gold"] }],
          priceRange: { minVariantPrice: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" } },
        }
      } as any,
      variantId: "gid://shopify/ProductVariant/bodylift-pro-default",
      checkoutVariantId: "gid://shopify/ProductVariant/bodylift-pro-default",
      variantTitle: "Rose Gold",
      price: { amount: String(PRODUCT_PRICE_USD), currencyCode: "USD" },
      quantity,
      selectedOptions: [{ name: "Style", value: "Rose Gold" }],
      isExternalProduct: true,
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sticky top bar */}
      <div className="sticky top-0 z-50">
      <div className="text-center py-2.5 text-xs font-bold tracking-widest uppercase bg-foreground text-background">
        🔥 LAUNCH SALE — 44% OFF · FREE LOCAL SHIPPING
      </div>

      {/* Header */}
      <header className="border-b border-border py-4 px-4">
        <div className="container mx-auto flex items-center justify-between">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-8 invert dark:invert-0" />
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-semibold hidden sm:block">Body Care Collection</span>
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
            <div className="aspect-square bg-secondary rounded-2xl overflow-hidden">
              <img src={productImages[selectedImage]} alt="Panthari BodyLift Pro™" className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-6 gap-2">
              {productImages.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${selectedImage === i ? "border-foreground" : "border-transparent hover:border-muted-foreground/30"}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2 font-semibold">PANTHARI BEAUTY</p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[0.95] mb-2">
                BODYLIFT PRO™
              </h1>
              <p className="text-muted-foreground text-base font-medium">3-in-1 Anti-Cellulite Smart Massager</p>
              <p className="text-muted-foreground text-sm mt-1">Red Light · Suction · Massage · 9 Intensities · Digital Display</p>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground font-medium">4.8 · 1,247 reviews</span>
              </div>
            </div>

            {/* Price */}
            <div className="rounded-2xl bg-secondary p-6 space-y-3">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl sm:text-5xl text-foreground">{fp.price}</span>
                <span className="text-muted-foreground line-through text-lg">{fp.compareAt}</span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-foreground text-background">44% OFF</span>
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider">You save {fp.savings} · Limited launch offer</p>
            </div>

            {/* Key selling points */}
            <div className="space-y-2.5">
              {[
                "Reduce cellulite and stretch marks",
                "Firm and tone the skin",
                "Boost collagen production for glowy skin",
                "Enhance lymphatic drainage and reduce swelling",
                "Portable & rechargeable — use anywhere",
              ].map((point, i) => (
                <p key={i} className="text-sm text-foreground/80 flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />
                  {point}
                </p>
              ))}
            </div>

            {/* Countdown */}
            <div className="text-center space-y-2">
              <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold flex items-center justify-center gap-2">
                <Clock className="w-3.5 h-3.5" /> Launch sale ends in
              </p>
              <CountdownTimer />
            </div>

            {/* Quantity */}
            <div>
              <p className="text-xs uppercase tracking-widest font-bold mb-3">Quantity</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 rounded-xl border border-border flex items-center justify-center text-lg hover:bg-secondary transition-colors">−</button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 rounded-xl border border-border flex items-center justify-center text-lg hover:bg-secondary transition-colors">+</button>
              </div>
            </div>

            {/* CTA */}
            <ProductPurchaseButton showBenefits
              onClick={handleAddToCart}
              className=" w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest hover:opacity-90 transition-opacity"
            >
              ADD TO CART
            </ProductPurchaseButton>

            <p className="text-center text-[10px] text-muted-foreground uppercase tracking-wider">
              ⚡ 847 people are viewing this right now · 63 sold in the last hour
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, label: "Free Shipping" },
                { icon: ShieldCheck, label: "30-Day Guarantee" },
                { icon: RotateCcw, label: "Easy Returns" },
              ].map((badge, i) => (
                <div key={i} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-secondary text-center">
                  <badge.icon className="w-5 h-5 text-muted-foreground" />
                  <span className="text-[10px] uppercase tracking-wider font-semibold">{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Cellulite Results GIF Section */}
      <section className="bg-[hsl(30,30%,95%)] py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-3">VISIBLE RESULTS</p>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">SEE THE DIFFERENCE</h2>
            <p className="text-muted-foreground text-sm mt-2 max-w-lg mx-auto">Watch how BodyLift Pro™ actively works to smooth and firm your skin with its advanced suction and massage technology.</p>
          </div>
          <div className="max-w-md mx-auto rounded-3xl overflow-hidden shadow-2xl">
            <img
              src={CELLULITE_GIF}
              alt="BodyLift Pro cellulite treatment results animation"
              className="w-full h-auto"
            />
          </div>
          <p className="text-center text-xs text-muted-foreground mt-6 max-w-md mx-auto">
            The negative pressure vacuum technology actively stimulates blood circulation and breaks down stubborn fat deposits for visibly smoother skin.
          </p>
        </div>
      </section>

      {/* Enjoy Spa Results at Home — Full-width image section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg">
              <img src={spaResults} alt="Enjoy spa results at home with BodyLift Pro" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">SPA-QUALITY AT HOME</p>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight leading-tight">
                ENJOY SPA RESULTS<br />AT HOME
              </h2>
              <div className="space-y-4">
                {[
                  { title: "Reduce cellulite and stretch marks", desc: "Advanced suction technology targets problem areas effectively." },
                  { title: "Firm and tone the skin", desc: "EMS microcurrent stimulates muscle fibers for a toned look." },
                  { title: "Boost collagen production", desc: "Red light therapy promotes collagen for glowy, youthful skin." },
                  { title: "Enhance lymphatic drainage", desc: "Reduces swelling and improves overall skin texture." },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-6 h-6 rounded-full bg-foreground text-background flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-sm font-semibold text-foreground/70 italic">
                No more expensive and painful treatments.
              </p>
              <button onClick={scrollToBuy} className="inline-flex items-center gap-2 bg-foreground text-background px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity">
                Shop Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Suction & Temperature Control Section */}
      <section className="bg-secondary py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">ADVANCED TECHNOLOGY</p>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight leading-tight">
                SUCTION & TEMPERATURE<br />ONE-KEY CONTROL
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Negative Pressure Vacuum Technology with 9-gear strength adjustable for different endurance needs. Easily control heat and suction with intuitive one-touch buttons.
              </p>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Heat Adjustment", desc: "Warm compress for deep relaxation" },
                  { label: "Suction Adjustment", desc: "From gentle to intense therapy" },
                  { label: "9-Gear Strength", desc: "Customizable intensity levels" },
                  { label: "Digital Display", desc: "See your settings in real-time" },
                ].map((item, i) => (
                  <div key={i} className="bg-background rounded-xl p-4 space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider">{item.label}</p>
                    <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-lg order-1 md:order-2">
              <img src={suctionControl} alt="Suction and temperature one-key control" className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Massage & Hot Compress Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="rounded-3xl overflow-hidden shadow-lg">
              <img src={bellyMassage} alt="Massage and hot compress to warm the belly" className="w-full h-auto" />
            </div>
            <div className="space-y-6">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">DEEP THERAPY</p>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight leading-tight">
                MASSAGE & HOT COMPRESS
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                More even heating provides a warm and comfortable feeling. The combination of massage and hot compress helps relax muscles, improve blood circulation, and relieve tension — perfect for belly, thighs, arms, and back.
              </p>
              <div className="flex flex-wrap gap-2">
                {["Belly", "Thighs", "Arms", "Hips", "Back"].map(area => (
                  <span key={area} className="text-[10px] font-bold uppercase tracking-wider bg-secondary px-3 py-1.5 rounded-full">{area}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Your Routine in 3 Steps */}
      <section className="bg-secondary py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div className="space-y-6 order-2 md:order-1">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold">SIMPLE & EFFECTIVE</p>
              <h2 className="font-display text-3xl sm:text-4xl tracking-tight leading-tight">
                YOUR ROUTINE<br />IN 3 STEPS
              </h2>
              <div className="space-y-6">
                {[
                  { step: "1", title: "Prep the Skin", desc: "Clean the area and apply oil or cream." },
                  { step: "2", title: "Activate BodyLift Pro™", desc: "Turn it on and adjust the intensity." },
                  { step: "3", title: "Relaxing Massage", desc: "Massage the desired area for 5-10 minutes." },
                ].map((s, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="w-10 h-10 rounded-full bg-foreground text-background flex items-center justify-center shrink-0">
                      <span className="font-display text-lg">{s.step}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold">{s.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={scrollToBuy} className="inline-flex items-center gap-2 bg-foreground text-background px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity">
                Get Yours Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-3xl overflow-hidden shadow-lg order-1 md:order-2">
              <img src={routineSteps} alt="Your BodyLift Pro routine in 3 steps" className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-3">PROFESSIONAL-GRADE TECHNOLOGY</p>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">WHY BODYLIFT PRO™?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {features.map((f, i) => (
              <div key={i} className="p-6 rounded-2xl border border-border hover:shadow-lg transition-shadow space-y-3">
                <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center">
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-sm uppercase tracking-wider">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Results / Social Proof Banner */}
      <section className="bg-foreground text-background py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center space-y-6">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-60">REAL RESULTS</p>
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight">TRUSTED BY 10,000+ WOMEN WORLDWIDE</h2>
          <div className="grid grid-cols-3 gap-8 max-w-lg mx-auto pt-4">
            {[
              { value: "94%", label: "Saw visible improvement" },
              { value: "4.8★", label: "Average rating" },
              { value: "10K+", label: "Happy customers" },
            ].map((stat, i) => (
              <div key={i} className="space-y-1">
                <p className="font-display text-3xl sm:text-4xl">{stat.value}</p>
                <p className="text-[10px] uppercase tracking-wider opacity-60">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-3">CUSTOMER REVIEWS</p>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">WHAT THEY'RE SAYING</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {reviews.map((r, i) => (
              <div key={i} className="p-6 rounded-2xl border border-border space-y-3">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {Array.from({ length: r.rating }).map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    ))}
                  </div>
                  {r.verified && <span className="text-[9px] bg-secondary text-muted-foreground px-2 py-0.5 rounded-full font-semibold uppercase">Verified</span>}
                </div>
                <p className="text-sm text-foreground/80 leading-relaxed">"{r.text}"</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{r.name}</span>
                  <span className="text-[10px] text-muted-foreground">{r.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Section */}
      <section className="bg-secondary py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-3">COMPARE & SAVE</p>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">SPA VS. BODYLIFT PRO™</h2>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="grid grid-cols-3 gap-4 text-center mb-4">
              <div />
              <p className="text-xs font-bold uppercase tracking-wider">Spa Treatment</p>
              <p className="text-xs font-bold uppercase tracking-wider">BodyLift Pro™</p>
            </div>
            {[
              { label: "Cost per session", spa: "$80–$200", ours: fp.price + " (one-time)" },
              { label: "Convenience", spa: "Appointments needed", ours: "Anytime, anywhere" },
              { label: "Results", spa: "Professional grade", ours: "Professional grade" },
              { label: "Privacy", spa: "Shared space", ours: "100% private" },
              { label: "Long-term cost", spa: "$1,000+/year", ours: fp.price + " total" },
            ].map((row, i) => (
              <div key={i} className="grid grid-cols-3 gap-4 py-3 border-b border-border text-sm">
                <p className="font-semibold text-xs uppercase tracking-wider">{row.label}</p>
                <p className="text-center text-muted-foreground">{row.spa}</p>
                <p className="text-center font-semibold">{row.ours}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground font-bold mb-3">HAVE QUESTIONS?</p>
            <h2 className="font-display text-3xl sm:text-4xl tracking-tight">FREQUENTLY ASKED</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="border border-border rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left hover:bg-secondary/50 transition-colors"
                >
                  <span className="text-sm font-semibold pr-4">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 shrink-0 transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5">
                    <p className="text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center space-y-6 max-w-2xl">
          <p className="text-[10px] uppercase tracking-[0.3em] font-bold opacity-60">LIMITED LAUNCH OFFER</p>
          <h2 className="font-display text-3xl sm:text-4xl tracking-tight">
            GET YOUR BODYLIFT PRO™ TODAY
          </h2>
          <div className="flex items-baseline gap-3 justify-center">
            <span className="font-display text-4xl">{fp.price}</span>
            <span className="line-through opacity-50 text-lg">{fp.compareAt}</span>
          </div>
          <button
            onClick={scrollToBuy}
            className="inline-block px-10 py-4 rounded-xl font-bold text-sm uppercase tracking-widest bg-background text-foreground hover:opacity-90 transition-opacity"
          >
            SHOP NOW — 44% OFF
          </button>
          <p className="text-[10px] uppercase tracking-wider opacity-50">
            Free local shipping · 30-day money-back guarantee
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 bg-background">
        <div className="container mx-auto px-4 text-center space-y-4">
          <Link to="/">
            <img src={logoWhite} alt="Panthari" className="h-6 mx-auto invert dark:invert-0" />
          </Link>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            © {new Date().getFullYear()} Panthari · All rights reserved
          </p>
          <div className="flex justify-center gap-6">
            {["Privacy Policy", "Terms of Service", "Shipping"].map((link, i) => (
              <Link key={i} to={`/policies/${link.toLowerCase().replace(/\s/g, '-')}`} className="text-[10px] uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors">
                {link}
              </Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BodyLiftProPage;
