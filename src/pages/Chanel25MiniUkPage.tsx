import { CHANEL_25_PRICE_USD, CHANEL_25_COMPARE_USD } from "@/lib/productMarketPrices";
import { usePublishedOffer } from "@/hooks/usePublishedCatalog";
import { convertPrice, ensureLiveRates } from "@/lib/currency";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { LocalShippingLabel } from "@/components/LocalShippingLabel";
import { useState, useEffect } from "react";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { useReviewOverrides } from "@/hooks/useReviewOverrides";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { CHANEL_25_IMAGES } from "@/components/ChanelColorSelector";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Gift, Lock } from "lucide-react";
import { buildLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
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
import { navigateSameTab } from "@/lib/navigateSameTab";
import { useLocaleStore } from "@/stores/localeStore";


const CHECKOUT_KEY = "chanel-25-mini-uk-gbp";

const formatEur = (amount: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", minimumFractionDigits: 0 }).format(amount);

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "I'm absolutely obsessed! The free earrings are gorgeous and match the bag perfectly. Everything arrived much faster than expected." },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "The bag is even prettier in person. The quality surprised me and the gift was a lovely bonus." },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "I didn't expect the earrings to be this pretty. The whole set feels premium. Definitely worth it." },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Delivery was incredibly quick. The bag arrived perfectly packaged and the earrings were stunning." },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "Such a beautiful bag for this price. I've already had so many compliments." },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "Everything arrived in under a week. The bag looks fantastic and the earrings make it extra special." },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "The craftsmanship is beautiful and the free earrings were the perfect finishing touch." },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "The presentation was superb. Lovely bag, lovely earrings and super fast delivery. I'll order again." },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Simply flawless. The stitching, the chain, the weight in your hand — it all feels premium." },
  { name: "Natalie B.", time: "3 days ago", text: "At this price I was sceptical, but I'm genuinely impressed. The leather is butter soft." },
  { name: "Grace M.", time: "4 days ago", text: "I got so many compliments at brunch. Worth every penny." },
  { name: "Lily F.", time: "6 days ago", text: "Customer service was excellent. And the bag? Even better than the photos." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase of the year. Highly recommend." },
  { name: "Zoe C.", time: "1 week ago", text: "The packaging felt very luxurious — like a boutique experience. The earrings were a lovely bonus." },
  { name: "Madison E.", time: "2 weeks ago", text: "I wear it every day. It goes with everything and holds more than you'd think." },
  { name: "Aria S.", time: "2 weeks ago", text: "The quality really surprised me. I can't find a single flaw." },
  { name: "Chloe N.", time: "3 weeks ago", text: "Five stars isn't enough. It's the most used bag in my wardrobe." },
  { name: "Stella K.", time: "3 weeks ago", text: "One for me, one for my sister. We both love it. Lightning fast shipping." },
  { name: "Ruby V.", time: "1 month ago", text: "People stop me in the street. Everyone wants to know where it's from." },
  { name: "Penelope J.", time: "1 month ago", text: "The mini size is perfect — phone, lipstick, cards, keys. It all fits." },
];

const faqs = [
  { q: "What material is the bag made of?", a: "Soft quilted lambskin with contrast white piping and polished gold-tone hardware. Fully lined interior." },
  { q: "What are the dimensions?", a: "Mini size: approx. 18 × 18 × 9 cm. Perfect for everyday essentials." },
  { q: "How long does delivery take?", a: "Dispatched within 24 hours. Standard delivery in 5–7 working days, fully tracked." },
  { q: "How do returns work?", a: "Free returns within 30 days. If you're not completely in love with it, you get a full refund." },
  { q: "Is the gift really included?", a: "Yes — every order today includes a free pair of CC crystal earrings, while stocks last." },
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

const Chanel25MiniUkPage = () => {
  const [active, setActive] = useState(0);
  const IMAGES = CHANEL_25_IMAGES["chanel-25-mini"];
  const [qty, setQty] = useState(1);
  const [redirecting, setRedirecting] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const reviewPhotos = useReviewOverrides("chanel-25-mini", REVIEWS.map((r) => r.image));

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      if (buySection) setShowStickyCta(buySection.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Follows the USD price, converted like every other market; re-renders when rates refresh.
  useLocaleStore((s) => s.ratesVersion);
  useEffect(() => { ensureLiveRates("GB"); }, []);
  const published = usePublishedOffer("chanel-25-mini", {
    title: "CHANEL 25 Mini Bag",
    vendor: "Chanel",
    description: "",
    price: CHANEL_25_PRICE_USD,
    compareAt: CHANEL_25_COMPARE_USD,
    images: [],
  });
  const PRICE_EUR = Math.round(convertPrice(published.price, "GBP") * 100) / 100;
  const COMPARE_EUR = published.compareAt == null ? 0 : Math.round(convertPrice(published.compareAt, "GBP"));
  const priceLabel = formatEur(PRICE_EUR);
  const totalLabel = formatEur(PRICE_EUR * qty);

  const handleBuy = async () => {
    setRedirecting(true);
    const url = await buildLuxuryCheckoutUrl(CHECKOUT_KEY, qty, "GBP", "GB");
    navigateSameTab(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground" lang="en" translate="no" data-no-translate>
      <MaisonHeader />

      {/* Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL 25 Mini Bag" className="w-full h-full object-contain p-1 sm:p-3" />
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
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">CHANEL</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">CHANEL 25 Mini Bag</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">The icon, reimagined. Lambskin leather, gold-tone hardware, timeless silhouette.</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{formatEur(COMPARE_EUR)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-600/10 text-green-700 border border-green-600/25 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]">
              <Truck className="w-3 h-3" /> <LocalShippingLabel />
            </span>
            <span className="text-[11px] text-muted-foreground">Ships from a UK warehouse — no customs, no import fees.</span>
          </div>


          {/* Quantity */}
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          {/* Free gift */}
          <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              <img src={earrings} alt="Free CHANEL CC earrings" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Free gift included</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">CHANEL CC Crystal Earrings</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Free with every bag · The gift edit.</p>
            </div>
          </div>

          <ProductPurchaseButton showBenefits
            onClick={handleBuy}
            disabled={redirecting}
            className=" disabled:opacity-70 mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Redirecting..." : `Secure checkout`}
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>
          <TrustpilotStrip />

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider"><LocalShippingLabel /></p>
            </div>

            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30-day returns</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Quality checked</p>
            </div>
          </div>
        </div>
      </section>

      {/* Promotion */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Panthari · The early edit</p>
          <div className="bg-campaign-soft border border-campaign-accent/20 rounded-lg p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-campaign-accent text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-campaign-accent/20"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-campaign-accent"></span>
              </span>
              Panthari · Shop ahead of the rush
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Start your gifting season early</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Discover your next everyday icon.
          </p>
        </div>
      </section>

      {/* Lifestyle */}
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {PRESS_PHOTOS.map((src, i) => (
            <div key={i} className="aspect-square bg-neutral-100 rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* Details */}
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Made for the everyday icon</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            For the woman who knows quiet luxury speaks louder. The CHANEL 25 Mini pairs a classic silhouette with everyday practicality — soft lambskin, fine white piping and that unmistakable chain. From morning coffee to evening cocktails.
          </p>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Every detail finished by hand. Every stitch placed with intention.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Why you'll love it</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Soft premium lambskin leather</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Elegant white piping accents</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Signature chain detailing</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Spacious, well-organised interior</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Timeless design for every day</li>
          </ul>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real customers · Real photos</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img src={reviewPhotos[i] || r.image} alt={`${r.name} with the CHANEL 25 Mini`} loading="lazy" className="w-full aspect-[4/5] object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                    <span className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verified purchase</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">More reviews</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-center mt-2">Thousands love it too</h3>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-6" style={{ scrollbarWidth: "none" }}>
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                    <span className="text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified</span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Shipping & guarantee */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: <LocalShippingLabel />, d: "Dispatched from the UK in 24h with full tracking." },
            { icon: RotateCcw, t: "30-day returns", d: "Not in love? Send it back for a full refund." },
            { icon: ShieldCheck, t: "Quality guarantee", d: "Every bag is inspected before dispatch." },
          ].map((b) => (
            <div key={b.t} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently asked questions</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited edition</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Today for<br/>{priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Free CC crystal earrings with every order, while stocks last.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            disabled={redirecting}
            className=" disabled:opacity-70 mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Redirecting..." : "Secure checkout"}
          </ProductPurchaseButton>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] opacity-70">
            <Lock className="w-3 h-3" /> Secure, encrypted checkout
          </div>
        </div>
      </section>

      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">CHANEL 25 Mini Bag</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              disabled={redirecting}
              className=" disabled:opacity-70 flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {redirecting ? "Redirecting..." : `Checkout`}
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      <YouMayAlsoLikeCarousel excludeKey={CHECKOUT_KEY} />
      <LuxuryInstagramSection />
      <MaisonFooter />
    </div>
  );
};

export default Chanel25MiniUkPage;
