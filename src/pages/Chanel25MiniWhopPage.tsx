import { useState, useEffect, useRef } from "react";
import { useReviewOverrides } from "@/hooks/useReviewOverrides";
import { CHANEL_25_IMAGES } from "@/components/ChanelColorSelector";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Gift, Lock } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { WhopBagsCarousel } from "@/components/WhopBagsCarousel";
import { getClickIds } from "@/lib/clickIds";
import { useBrandUnlock } from "@/lib/brandUnlock";
import { supabase } from "@/integrations/supabase/client";
import {
  trackViewContent,
  trackAddToCart,
  trackInitiateCheckout,
} from "@/lib/fbPixel";
import storeLogo from "@/assets/logo-black.png";
import trustpilotAsset from "@/assets/trustpilot-stars.png.asset.json";
import earrings from "@/assets/chanel25black/earrings.png";
import review1 from "@/assets/chanel25black/review-1.png";
import review2 from "@/assets/chanel25black/review-2.png";
import review3 from "@/assets/chanel25black/review-3.png";
import review4 from "@/assets/chanel25black/review-4.png";
import review5 from "@/assets/chanel25black/review-5.png";
import review6 from "@/assets/chanel25black/review-6.png";
import review7 from "@/assets/chanel25black/review-7.png";
import review8 from "@/assets/chanel25black/review-8.png";
import review9 from "@/assets/chanel25black/review-9.png";
import review10 from "@/assets/chanel25black/review-10.png";
import whiteMain from "@/assets/luxe-bag/main.jpg";
import whiteDetail from "@/assets/luxe-bag/detail.jpg";
import whiteLifestyle from "@/assets/luxe-bag/lifestyle.jpg";

/** White-label gallery + reviews (no brand), shown to non-unlocked visitors. */
const WHITE_GALLERY = [whiteMain, whiteDetail, whiteLifestyle];
const WHITE_REVIEWS = [
  { name: "Emily R.", time: "Verified Buyer", text: "Beautiful bag. Fits my laptop, wallet, and everyday essentials. Better than I expected for the price." },
  { name: "Sophia M.", time: "Verified Buyer", text: "The finish looks premium and the strap is very comfortable. Got compliments the first day I wore it." },
  { name: "Isabella G.", time: "Verified Buyer", text: "Arrived in a week, perfectly packaged. Exactly like the pictures — clean and minimalist." },
  { name: "Chloe D.", time: "Verified Buyer", text: "I love the neutral color. Goes with every outfit, and the inside pockets are super practical." },
  { name: "Ava L.", time: "Verified Buyer", text: "Great quality for the money. Feels sturdy but light. Would buy again in another color." },
  { name: "Mia P.", time: "Verified Buyer", text: "Really elegant. The gold hardware is a nice touch. 100% recommend it." },
];

const PRICE = 249;
const COMPARE = 6900;
const PRODUCT_NAME_BRANDED = "CHANEL 25 Mini Bag";
const PRODUCT_NAME_WHITE = "Mini Bag 25 - Black";
const GIFT_BRANDED = "CC Crystal Earrings";
const GIFT_WHITE = "Crystal Earrings";

/** Whop plan for this product. */
const WHOP_PLAN_ID = "plan_srylKCRrb1OuP";

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "I absolutely loved it! The free earrings were gorgeous and matched the bag perfectly. Everything arrived so much faster than I expected." },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "The bag is even more beautiful in person. The quality surprised me, and the free gift was such a nice bonus. I'm obsessed!" },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "I wasn't expecting the earrings to be this beautiful. The whole package felt premium from start to finish. Definitely worth it." },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Shipping was incredibly fast. The bag arrived perfectly packaged and the complimentary earrings were stunning." },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "Such a beautiful bag for the price. The earrings were a lovely surprise and I've already received so many compliments." },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "Everything arrived in less than a week. The bag looks amazing and the free earrings made the purchase feel even more special." },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "I honestly didn't expect it to look this good. The craftsmanship is beautiful and the free earrings were the perfect finishing touch." },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "The presentation was amazing. Beautiful bag, beautiful earrings, and super fast delivery. I'll definitely order again." },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Absolutely flawless. The stitching, the chain, the weight in your hand — it feels like the real thing." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at this price point, but I'm genuinely stunned. The lambskin is buttery soft and the gold hardware doesn't look cheap at all." },
  { name: "Grace M.", time: "4 days ago", text: "Got so many compliments at brunch. Three people asked where I got it. Worth every penny and then some." },
  { name: "Lily F.", time: "6 days ago", text: "Customer service was amazing when I had a shipping question. The bag itself? Even better than the photos." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase I've made all year. Looks identical to the one my friend paid thousands for." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was so luxurious — felt like a real boutique experience. The earrings were a beautiful bonus." },
  { name: "Madison E.", time: "2 weeks ago", text: "I carry this every single day. It goes with everything and holds more than you'd expect for a mini." },
  { name: "Aria S.", time: "2 weeks ago", text: "The quality genuinely shocked me. I keep checking it for flaws and finding none." },
];

const faqs = [
  { q: "What materials is the bag made of?", a: "Soft quilted lambskin leather with contrast white piping and polished gold-tone hardware. Fully lined interior." },
  { q: "What are the dimensions?", a: "Mini size: approximately 18 × 18 × 9 cm (7\" × 7\" × 3.5\"). Perfect for everyday essentials." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days, with full tracking." },
  { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
  { q: "Is the free gift really included?", a: "Yes — every order today ships with a complimentary pair of Crystal Earrings, while supplies last." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-4">
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-medium">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};

const Chanel25MiniWhopPage = () => {
  const [active, setActive] = useState(0);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [embedReady, setEmbedReady] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reviewPhotos = useReviewOverrides("chanel-25-mini", REVIEWS.map((r) => r.image));
  const branded = useBrandUnlock();
  const IMAGES = branded ? CHANEL_25_IMAGES["chanel-25-mini"] : WHITE_GALLERY;
  const PRODUCT_NAME = branded ? PRODUCT_NAME_BRANDED : PRODUCT_NAME_WHITE;
  const GIFT_NAME = branded ? GIFT_BRANDED : GIFT_WHITE;
  const orderRef = useRef(`CH-${Math.floor(1000 + Math.random() * 9000)}`).current;

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      if (buySection) setShowStickyCta(buySection.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    trackViewContent({ value: PRICE, currency: "USD", contentName: PRODUCT_NAME, contentId: WHOP_PLAN_ID });
  }, []);

  const checkout = () => {
    setError(null);
    setFormOpen(true);
    trackAddToCart({ value: PRICE, currency: "USD", contentName: PRODUCT_NAME, contentId: WHOP_PLAN_ID, quantity: 1 });
    trackInitiateCheckout({ value: PRICE, currency: "USD", numItems: 1, contentIds: [WHOP_PLAN_ID] });
  };

  // Create the Whop session as soon as the checkout opens
  useEffect(() => {
    if (!formOpen || sessionId) return;
    let cancelled = false;
    setLoading(true);
    supabase.functions
      .invoke("whop-checkout", { body: { planId: WHOP_PLAN_ID, quantity: 1, ...getClickIds() } })
      .then(({ data, error: fnError }) => {
        if (fnError) throw fnError;
        if (!data?.sessionId) throw new Error("No checkout session returned");
        if (!cancelled) setSessionId(data.sessionId as string);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled) setError("We couldn't load the payment form. Please refresh and try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [formOpen, sessionId]);

  // Show a loading skeleton for 2s while the Whop embed renders
  useEffect(() => {
    if (!sessionId) return;
    setEmbedReady(false);
    const t = setTimeout(() => setEmbedReady(true), 500);
    return () => clearTimeout(t);
  }, [sessionId]);

  useEffect(() => {
    if (!formOpen) return;
    const id = "whop-checkout-loader";
    if (document.getElementById(id)) {
      (window as unknown as { wco?: { loadCheckouts?: () => void } }).wco?.loadCheckouts?.();
      return;
    }
    const s = document.createElement("script");
    s.id = id;
    s.async = true;
    s.referrerPolicy = "no-referrer";
    s.src = "https://js.whop.com/static/checkout/loader.js";
    document.body.appendChild(s);
  }, [sessionId]);

  // Strip the store URL from anything the Whop embed loads
  useEffect(() => {
    const strip = () => {
      document.querySelectorAll<HTMLIFrameElement>('iframe[src*="whop.com"]').forEach((f) => {
        if (f.referrerPolicy !== "no-referrer") f.referrerPolicy = "no-referrer";
      });
    };
    strip();
    const obs = new MutationObserver(strip);
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, []);



  // Purchase is tracked server-side from the Whop webhook (whop-webhook edge function).

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaisonHeader staticNav hideTopBar />

      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt={PRODUCT_NAME} className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{branded ? "CHANEL" : "PANTHARI"}</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">{PRODUCT_NAME}</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">The icon, reimagined. Lambskin, gold hardware, timeless silhouette.</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">${COMPARE}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">${PRICE}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> Local Shipping · US
          </p>

          <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              {branded ? (
                <img src={earrings} alt={`Free ${GIFT_NAME}`} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-neutral-100">
                  <Gift className="w-6 h-6 text-foreground/70" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Free Gift Included</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">{GIFT_NAME}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Complimentary with every bag — today only.</p>
            </div>
          </div>

          <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-center">
            Limited to 1 unit per customer at this price
          </p>

          <button
            onClick={checkout}
            className="bg-[#049006] text-white hover:bg-[#037504] mt-3 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> Secure Checkout — ${PRICE}
          </button>

          <div className="flex items-center justify-center gap-2 mt-3">
            <img src="https://js.stripe.com/v3/fingerprinted/img/visa-729c05c240c4bdb47b03ac81d9945bfe.svg" alt="Visa" className="h-6 w-auto rounded" />
            <img src="https://js.stripe.com/v3/fingerprinted/img/mastercard-4d8844094130711885b5e41b28c9848f.svg" alt="Mastercard" className="h-6 w-auto rounded" />
            <span className="text-[11px] text-muted-foreground">We accept Visa &amp; Mastercard</span>
          </div>

          <div className="flex items-center justify-center gap-1.5 mt-2 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>


          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Local Shipping · US</p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-Day Returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Authentic Look</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Collection Change Sale · Stock Clearance Price</p>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Only 13 Units In Stock — Selling Fast
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            To make room for our upcoming collection, the final units of this model are being offered at a special promotional price.
          </p>
        </div>
      </section>

      {branded && (
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {PRESS_PHOTOS.map((src, i) => (
            <div key={i} className="aspect-square bg-neutral-100 rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>
      )}

      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Crafted for the Everyday Icon</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            For the woman who knows quiet luxury speaks louder. Soft lambskin, refined white piping, and that unmistakable chain. From morning coffee to evening cocktails, it moves with you.
          </p>
          <ul className="mt-6 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Soft premium lambskin construction</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Elegant white piping accents</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Signature chain detailing</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Spacious and organized interior</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Timeless design for everyday wear</li>
          </ul>
        </div>
      </section>

      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{branded ? "Real Customers · Real Photos" : "Verified Buyers"}</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
          </div>
          {branded && (
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img src={reviewPhotos[i] || r.image} alt={r.name} loading="lazy" className="w-full aspect-[4/5] object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <p className="text-amber-500 text-sm tracking-tight mt-1">★★★★★</p>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
                </div>
              </div>
            ))}
          </div>
          )}
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-10" style={{ scrollbarWidth: "none" }}>
            {(branded ? TEXT_REVIEWS : WHITE_REVIEWS).map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold">{r.name}</p>
                  <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                </div>
                <p className="text-amber-500 text-xs tracking-tight mt-1">★★★★★</p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: "Free Worldwide Shipping", d: "Ships in 24h with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every bag inspected before shipping." },
          ].map((b) => (
            <div key={b.t} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Edition</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Yours Today<br/>— ${PRICE}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">{`Free ${GIFT_NAME} with every order, while supplies last.`}</p>
          <button
            onClick={checkout}
            className="bg-[#049006] text-white hover:bg-[#037504] mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> Secure Checkout
          </button>
        </div>
      </section>

      {showStickyCta && !formOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">{PRODUCT_NAME}</p>
              <p className="text-xs text-muted-foreground">
                <span className="line-through mr-1.5">${COMPARE}</span>${PRICE}
              </p>
            </div>
            <button
              onClick={checkout}
              className="bg-[#049006] text-white hover:bg-[#037504] flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Checkout — ${PRICE}
            </button>
          </div>
        </div>
      )}

      {/* Full-screen Whop checkout */}
      {formOpen && (
        <div className="fixed inset-0 z-[100] bg-white text-foreground overflow-y-auto animate-[fade-in_0.25s_ease-out]">
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-black/10">
            <div className="max-w-xl mx-auto px-4 sm:px-5 py-3 sm:py-4 relative">
              <a href="/home" className="block w-fit mx-auto" aria-label="Panthari home">
                <img src={storeLogo} alt="Panthari" className="h-5 object-contain" />
              </a>
              
            </div>
          </div>


          <div className="max-w-xl mx-auto animate-[slide-up-in_0.5s_cubic-bezier(0.16,1,0.3,1)_both]">
            {/* Collapsed order summary bar */}
            <div className="bg-[#f5f5f5] border-b border-black/10">
              <button
                type="button"
                onClick={() => setSummaryOpen((v) => !v)}
                className="w-full max-w-xl mx-auto px-4 sm:px-5 py-3 flex items-center justify-between gap-3"
              >
                <span className="flex items-center gap-1.5 text-sm">
                  Order summary
                  <ChevronDown className={`w-4 h-4 transition-transform ${summaryOpen ? "rotate-180" : ""}`} />
                </span>
                <span className="text-right leading-tight">
                  <span className="block text-xs text-muted-foreground line-through">${COMPARE}.00</span>
                  <span className="block text-lg font-semibold">${PRICE}.00</span>
                </span>
              </button>

              {summaryOpen && (
                <div className="px-4 sm:px-5 pb-4 animate-fade-in">
                  <div className="flex gap-4">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-black/5 shrink-0">
                      <img src={IMAGES[1]} alt={PRODUCT_NAME} className="w-full h-full object-contain p-1" />
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#CFB178] text-black text-[10px] flex items-center justify-center">1</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between gap-3">
                        <p className="text-sm font-medium leading-snug">{PRODUCT_NAME}</p>
                        <p className="text-sm font-semibold whitespace-nowrap">${PRICE}.00</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">1 Unit</p>
                      <p className="text-xs font-medium text-[#CFB178] mt-0.5">{`+ Free Gift: ${GIFT_NAME}`}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-black/10 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>
                        <span className="text-muted-foreground line-through mr-1.5">${COMPARE}.00</span>${PRICE}.00
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Local Shipping · US</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-black/10">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold">${PRICE}.00</span>
                    </div>
                  </div>
                  <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="w-4 h-4" /> Tracked express delivery · 30-day returns
                  </p>
                </div>
              )}
            </div>

            <div className="px-4 sm:px-5 py-5 sm:py-6 space-y-5">



            <div className="space-y-4">
              <div>
                <h2 className="text-xl sm:text-2xl">Payment</h2>
                <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Your item is reserved while you complete this payment.
                </p>
              </div>

              {error && <p className="text-xs text-destructive">{error}</p>}
              <div id="whop-embed">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <img src="https://js.stripe.com/v3/fingerprinted/img/visa-729c05c240c4bdb47b03ac81d9945bfe.svg" alt="Visa" className="h-6 w-auto rounded" />
                  <img src="https://js.stripe.com/v3/fingerprinted/img/mastercard-4d8844094130711885b5e41b28c9848f.svg" alt="Mastercard" className="h-6 w-auto rounded" />
                  <span className="text-[11px] text-muted-foreground">We accept Visa &amp; Mastercard</span>
                </div>
                {sessionId && (
                  <div
                    key={sessionId}
                    id="whop-embedded-checkout"
                    data-whop-checkout-plan-id={WHOP_PLAN_ID}
                    data-whop-checkout-session={sessionId}
                    data-whop-checkout-theme="light"
                    data-whop-checkout-locale="en"
                    data-whop-checkout-hide-price="false"
                    data-whop-checkout-hide-submit-button="true"
                    className={embedReady ? "min-h-[600px] -mx-1" : "h-0 overflow-hidden opacity-0"}
                  />
                )}
                {sessionId && embedReady && (
                  <button
                    type="button"
                    onClick={() =>
                      (window as unknown as { wco?: { submit?: (id: string) => void } }).wco?.submit?.(
                        "whop-embedded-checkout",
                      )
                    }
                    className="mt-3 w-full rounded-lg bg-[#049006] py-3.5 text-sm font-semibold uppercase tracking-wide text-white transition-colors hover:bg-[#037504]"
                  >
                    Shop Now
                  </button>
                )}
                {(!sessionId || !embedReady) && (
                  <div className="animate-fade-in space-y-3 py-2">
                    <p className="text-xs text-muted-foreground text-center pb-1">Loading secure payment form...</p>
                    <div className="h-11 rounded-lg bg-black/[0.06] animate-pulse" />
                    <div className="h-11 rounded-lg bg-black/[0.06] animate-pulse" />
                    <div className="grid grid-cols-2 gap-3">
                      <div className="h-11 rounded-lg bg-black/[0.06] animate-pulse" />
                      <div className="h-11 rounded-lg bg-black/[0.06] animate-pulse" />
                    </div>
                    <div className="h-11 rounded-lg bg-black/[0.06] animate-pulse" />
                    <div className="h-12 rounded-lg bg-black/[0.09] animate-pulse" />
                  </div>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground text-center flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
              </p>
            </div>
            <img src={trustpilotAsset.url} alt="Trustpilot 4.5 star rating" className="h-10 mx-auto mt-2 mb-8 object-contain" />

            </div>
          </div>

        </div>
      )}

      {branded && <WhopBagsCarousel excludeSlug="b25-blk" />}

      <MaisonFooter staticNav />
    </div>
  );
};

export default Chanel25MiniWhopPage;
