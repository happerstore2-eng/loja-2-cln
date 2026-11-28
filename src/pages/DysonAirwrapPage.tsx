import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect } from "react";
import { FreeLocalShipping, LocalShippingLabel, useFreeShippingLabel } from "@/components/LocalShippingLabel";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock } from "lucide-react";
import {
  buildConfiguredLuxuryCheckoutUrl,
  configuredVariantId,
  getActiveLuxuryConfig,
} from "@/lib/luxuryCheckout";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { navigateSameTab } from "@/lib/navigateSameTab";

import imgMain from "@/assets/dyson-airwrap/main.png";
import imgModelDiffuser from "@/assets/dyson-airwrap/model-diffuser.jpg";
import imgInHand from "@/assets/dyson-airwrap/in-hand.jpg";
import imgModelCurl from "@/assets/dyson-airwrap/model-curl.jpg";
import imgSixInOne from "@/assets/dyson-airwrap/six-in-one.jpg";
import imgApp from "@/assets/dyson-airwrap/app.jpg";
import imgAttachment from "@/assets/dyson-airwrap/attachment.jpg";

import review1 from "@/assets/dyson-airwrap/reviews/review-1.png.asset.json";
import review2 from "@/assets/dyson-airwrap/reviews/review-2.png.asset.json";
import review3 from "@/assets/dyson-airwrap/reviews/review-3.png.asset.json";
import review4 from "@/assets/dyson-airwrap/reviews/review-4.png.asset.json";
import review5 from "@/assets/dyson-airwrap/reviews/review-5.png.asset.json";
import review6 from "@/assets/dyson-airwrap/reviews/review-6.png.asset.json";
import review7 from "@/assets/dyson-airwrap/reviews/review-7.png.asset.json";
import review8 from "@/assets/dyson-airwrap/reviews/review-8.png.asset.json";
import review9 from "@/assets/dyson-airwrap/reviews/review-9.png.asset.json";
import review10 from "@/assets/dyson-airwrap/reviews/review-10.png.asset.json";

const PRODUCT_KEY = "dyson-airwrap-coanda2x";
const PRICE_LABEL = "£129";
const COMPARE_LABEL = "£679";
const REVIEW_COUNT = "11,869";

const REVIEWS = [
  { name: "Sophie H.", time: "2 days ago", image: review1.url, text: "My hair has never been this sleek. The Tension comb 2x stretched and smoothed it in minutes — zero heat damage and the shine is unreal." },
  { name: "Emma W.", time: "4 days ago", image: review2.url, text: "Salon blowout at home in 15 minutes. The curls hold all day and my hairdresser asked what I'd done differently." },
  { name: "Olivia R.", time: "1 week ago", image: review3.url, text: "I have thick coily hair and this dried and straightened it faster than anything I've owned. The brush attachment is my favourite." },
  { name: "Charlotte M.", time: "1 week ago", image: review4.url, text: "The volume is incredible. My waves look effortless and my hair feels healthier after two weeks of daily styling." },
  { name: "Amelia T.", time: "2 weeks ago", image: review5.url, text: "The diffuser defined my curls beautifully — no frizz, no crunch. It adapts the heat and airflow all by itself." },
  { name: "Isla P.", time: "2 weeks ago", image: review6.url, text: "The i.d. curl sequence wraps my hair perfectly every time. I just hold it there and it does the work. Genius." },
  { name: "Grace L.", time: "3 weeks ago", image: review7.url, text: "Everything fits in the presentation case — six attachments in one tool. My bathroom shelf finally has space again." },
  { name: "Lily B.", time: "3 weeks ago", image: review8.url, text: "Bouncy, glossy waves in under 20 minutes. I've had so many compliments and three friends have ordered one too." },
  { name: "Hannah K.", time: "1 month ago", image: review9.url, text: "My curls have never looked this defined. Soft, shiny, and they last until the next wash. Worth every penny." },
  { name: "Zoe D.", time: "1 month ago", image: review10.url, text: "Unboxing felt like opening jewellery — the case, the comb, the finish. And it styles even better than it looks." },
];

const TEXT_REVIEWS = [
  { name: "Mia S.", time: "1 day ago", text: "30% more powerful is not marketing — my hair dries noticeably faster than with my old styler. Curls last all day." },
  { name: "Ruby A.", time: "3 days ago", text: "I was nervous about the price but at £129 this was a no-brainer. Arrived fast, beautifully packaged, works flawlessly." },
  { name: "Eva N.", time: "5 days ago", text: "The intelligent attachments remember my heat and airflow preferences. It genuinely feels like the tool knows my hair." },
  { name: "Chloe F.", time: "1 week ago", text: "No heat damage was the promise and it delivered. My ends look healthier after two weeks of daily styling." },
  { name: "Freya J.", time: "1 week ago", text: "Bought one for me and one for my mum. We both have different hair types and the i.d. curl adapts to each of us." },
  { name: "Poppy C.", time: "2 weeks ago", text: "Bluetooth setup took two minutes. The personalised styling sequence makes consistent curls effortless, even on rushed mornings." },
  { name: "Aria W.", time: "2 weeks ago", text: "The detangling comb and presentation case included in this edition are gorgeous. Feels like unboxing jewellery." },
  { name: "Ella V.", time: "3 weeks ago", text: "Straighter styles using air, no plates, no scorching. My hair has never been this shiny after straightening." },
  { name: "Ivy T.", time: "3 weeks ago", text: "Customer service was brilliant when I had a delivery question. The product itself exceeded every expectation." },
  { name: "Nora Q.", time: "1 month ago", text: "I get asked about my hair constantly now. Best beauty purchase I've made in years — I recommend it to everyone." },
];

const faqs = [
  { q: "What is included in the box?", a: "The Dyson Airwrap Co-anda2x™ multi-styler and dryer (Curly+Coily, Amber silk), the Tension comb 2x attachment, a Presentation case and a Detangling comb — exclusive to this special edition." },
  { q: "Is it suitable for curly and coily hair?", a: "Yes — this edition is engineered for curly and coily hair. The Tension comb 2x dries hair fast while stretching and smoothing, and the i.d. curl™ sequence adapts heat, airflow and timings to your hair type." },
  { q: "Does it damage hair with heat?", a: "No. It styles with Coanda airflow — not extreme heat — with 2x the air pressure from the Dyson Hyperdymium™ 2 motor. Better curling, faster drying, straighter styles, no heat damage." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours with full tracking. Local delivery in 2–5 business days." },
  { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-3">
      <div className="flex justify-between items-center gap-4">
        <span className="text-xs sm:text-sm font-medium">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};

const DysonAirwrapPage = () => {
  const freeShipping = useFreeShippingLabel();
  const [qty, setQty] = useState(1);
  const [redirecting, setRedirecting] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [checkoutReady, setCheckoutReady] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    getActiveLuxuryConfig()
      .then((cfg) => { if (!cancelled) setCheckoutReady(!!configuredVariantId(cfg, PRODUCT_KEY)); })
      .catch(() => { if (!cancelled) setCheckoutReady(false); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      if (buySection) {
        const rect = buySection.getBoundingClientRect();
        setShowStickyCta(rect.bottom < 0);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleBuy = async () => {
    if (redirecting || !checkoutReady) return;
    setRedirecting(true);
    try {
      const url = await buildConfiguredLuxuryCheckoutUrl(PRODUCT_KEY, qty, "GBP", "GB");
      if (url) navigateSameTab(url);
    } finally {
      setRedirecting(false);
    }
  };

  const ctaLabel = redirecting
    ? "Redirecting to checkout"
    : checkoutReady === false
      ? "Checkout Unavailable"
      : "Secure Checkout";

  return (
    <div className="min-h-screen bg-background text-foreground">

      <MaisonHeader dark hideNav topBarMessage={`Special Edition · ${freeShipping}`} />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-10 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery — single fixed image */}
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={imgMain} alt="Dyson Airwrap Co-anda2x" className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">DYSON · SPECIAL EDITION</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Airwrap Co-anda2x™</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">Multi-styler and dryer · Curly+Coily · Amber silk, with Presentation case and Detangling comb.</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.8/5 · {REVIEW_COUNT} reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{COMPARE_LABEL}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{PRICE_LABEL}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          {/* Quantity */}
          <div className="mt-5 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          {/* CTA */}
          <ProductPurchaseButton showBenefits
            trustLine="who styled their hair with it and use theirs every day."
            onClick={handleBuy}
            disabled={redirecting || checkoutReady === false}
            className=" disabled:opacity-70 mt-4 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {ctaLabel}
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>
          <TrustpilotStrip />

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider"><LocalShippingLabel /></p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-Day Returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Secure Checkout</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stock notice + intro */}
      <section className="py-6 lg:py-10">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Limited Stock — Only 9 Units In Stock
            </div>
          </div>
          <p className="mt-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            The most powerful Airwrap™ yet — 2x the air pressure from the Hyperdymium™ 2 motor. Better curling, faster drying, straighter styles, no heat damage. Once the remaining stock is gone, the offer ends.
          </p>
        </div>
      </section>

      {/* Editorial — copy interleaved with images */}
      <section className="py-8 lg:py-14">
        <div className="container mx-auto px-4 lg:px-8 max-w-4xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
            <h3 className="font-serif text-2xl sm:text-4xl mt-2 leading-[1.1]">The Next-Level Multi-Styler</h3>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              30% more powerful Coanda airflow with 2x the pressure of the Hyperdymium™ 2 motor. The Advanced i.d. curl™ sequence senses movement, wraps hair automatically and adapts heat and airflow to your hair type.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 mt-6">
            <div className="rounded-2xl overflow-hidden bg-neutral-100"><img src={imgModelCurl} alt="Curling with the Airwrap Co-anda2x" className="w-full h-full object-cover" loading="lazy" /></div>
            <div className="rounded-2xl overflow-hidden bg-neutral-100"><img src={imgModelDiffuser} alt="Wave+Curl diffuser 2x" className="w-full h-full object-cover" loading="lazy" /></div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6 items-center mt-6">
            <div className="rounded-2xl overflow-hidden bg-neutral-100"><img src={imgSixInOne} alt="6-in-1 versatility" className="w-full max-h-56 sm:max-h-none object-cover" loading="lazy" /></div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Why You'll Love It</p>
              <ul className="mt-3 space-y-1.5 text-xs sm:text-sm text-muted-foreground">
                <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> 6-in-1: dry, curl, wave, stretch, diffuse, volumize</li>
                <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Intelligent attachments adapt heat and airflow — and remember them</li>
                <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Bluetooth® with the MyDyson™ app for personalised styling</li>
                <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Tension comb 2x dries fast while stretching and smoothing</li>
                <li className="flex items-start gap-2"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> No heat damage — styles with air, not extreme heat</li>
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-6">
            <div className="rounded-2xl overflow-hidden bg-neutral-100"><img src={imgApp} alt="MyDyson app" className="w-full h-full object-cover" loading="lazy" /></div>
            <div className="rounded-2xl overflow-hidden bg-neutral-100"><img src={imgAttachment} alt="Intelligent attachment" className="w-full h-full object-cover" loading="lazy" /></div>
            <div className="rounded-2xl overflow-hidden bg-neutral-100"><img src={imgInHand} alt="Airwrap Co-anda2x in hand" className="w-full h-full object-cover" loading="lazy" /></div>
          </div>

          {/* Specs */}
          <div className="text-center mt-8">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Specifications</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 mt-3">
            {[
              ["Air Flow", "14 l/s"],
              ["Weight", "2.14 lb"],
              ["Settings", "4 heat · 3 speed"],
              ["Cable Length", "6.56 ft"],
              ["Wattage", "1,700 W"],
              ["Height", "10.3 in"],
            ].map(([k, v]) => (
              <div key={k} className="bg-secondary/40 rounded-xl p-2.5">
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</p>
                <p className="text-xs sm:text-sm font-semibold mt-0.5">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Reviews */}
      <section className="bg-secondary/40 py-8 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Results</p>
            <h2 className="font-serif text-2xl sm:text-4xl mt-2 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.8/5 · {REVIEW_COUNT} reviews</span>
            </div>
          </div>

          <div className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-6" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[58%] sm:w-[46%] bg-background rounded-2xl border border-border overflow-hidden shadow-sm">
                <img
                  src={r.image}
                  alt={`${r.name} with Dyson Airwrap Co-anda2x`}
                  loading="lazy"
                  className="w-full aspect-square sm:aspect-[4/5] object-cover"
                />
                <div className="p-3 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-base font-bold">{r.name}</p>
                    <span className="text-[10px] sm:text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5">
                    <p className="text-amber-500 text-xs sm:text-sm tracking-tight">★★★★★</p>
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                  </div>
                  <p className="text-xs sm:text-sm text-foreground/80 leading-relaxed mt-1.5">
                    "{r.text}"
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Text-only reviews */}
          <div className="mt-8">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">More Reviews</p>
            <h3 className="font-serif text-xl sm:text-3xl text-center mt-1">Thousands more love it too</h3>
            <div className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-5" style={{ scrollbarWidth: "none" }}>
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className="snap-start shrink-0 w-[58%] sm:w-[40%] bg-background rounded-2xl border border-border p-3 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs sm:text-sm font-bold">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 mt-0.5">
                    <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                    <span className="text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified</span>
                  </div>
                  <p className="text-[11px] sm:text-sm text-muted-foreground leading-relaxed mt-1.5">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </section>

      {/* Shipping & guarantee */}
      <section className="container mx-auto px-4 lg:px-8 py-6 lg:py-12 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-2.5">
          {[
            { icon: Truck, t: <FreeLocalShipping />, d: "Ships in 24h with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every unit inspected before shipping." },
          ].map((b, i) => (
            <div key={i} className="bg-secondary/40 rounded-2xl p-3 sm:p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-1.5" />
              <p className="text-xs sm:text-sm font-semibold">{b.t}</p>
              <p className="text-[11px] sm:text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 pb-10 max-w-2xl">
        <h2 className="font-serif text-2xl sm:text-4xl text-center mb-4 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-10">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Panthari</p>
          <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl mt-2 leading-[1.05]">Make It Yours<br/>— {PRICE_LABEL}</h2>
          <p className="mt-2 text-sm sm:text-base opacity-80">Amber silk with Presentation case and Detangling comb, while supplies last.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            disabled={redirecting || checkoutReady === false}
            className=" disabled:opacity-70 mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {ctaLabel}
          </ProductPurchaseButton>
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
              <p className="text-xs font-semibold">Dyson Airwrap Co-anda2x™</p>
              <p className="text-xs text-muted-foreground">{PRICE_LABEL}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              disabled={redirecting || checkoutReady === false}
              className=" disabled:opacity-70 flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {redirecting ? "Redirecting" : checkoutReady === false ? "Checkout Unavailable" : "Secure Checkout"}
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      {showStickyCta && <div className="h-16" aria-hidden />}
      <MaisonFooter staticNav />
    </div>
  );
};

export default DysonAirwrapPage;
