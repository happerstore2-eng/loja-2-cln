import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { usePublishedOffer } from "@/hooks/usePublishedCatalog";
import { useState, useEffect } from "react";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { FreeLocalShipping, LocalShippingLabel } from "@/components/LocalShippingLabel";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Gift, Lock } from "lucide-react";
import { useLocaleStore, currencyCountry } from "@/stores/localeStore";
import { buildLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { currencies, type CurrencyCode, convertPrice } from "@/lib/currency";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import heroAsset from "@/assets/ysl-heels-bag/hero.png.asset.json";
import review1 from "@/assets/ysl-heels-bag/reviews/review-1.png.asset.json";
import review2 from "@/assets/ysl-heels-bag/reviews/review-2.png.asset.json";
import review3 from "@/assets/ysl-heels-bag/reviews/review-3.png.asset.json";
import review4 from "@/assets/ysl-heels-bag/reviews/review-4.png.asset.json";
import { navigateSameTab } from "@/lib/navigateSameTab";

const PRICE_USD = 409;
const COMPARE_USD = 4900;

const IMAGES = [heroAsset.url];

const FEATURED_REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1.url, text: "Unboxing this was a moment. The packaging felt like a boutique experience — the heels, the bag and the thank-you card were flawless.", highlight: "The gold monogram heel is even more stunning in person." },
  { name: "Emma R.", time: "5 days ago", image: review2.url, text: "I ordered as a birthday gift to myself and I'm obsessed. Both pieces feel elegant and expensive.", highlight: "Two icons in one box — worth every cent." },
  { name: "Olivia K.", time: "1 week ago", image: review3.url, text: "The patent finish is glossy and clean, the bag is the perfect size for daily wear. Delivery took 6 days and arrived perfect.", highlight: "You genuinely cannot tell it's not from the flagship store." },
  { name: "Isabella T.", time: "2 weeks ago", image: review4.url, text: "Wore the full set on my first night out and got stopped THREE times. The heels are comfortable enough for a full evening.", highlight: "Instant compliment magnet — 10/10." },
];

const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", text: "The heels are stunning and the bag came exactly as pictured. The gold detailing feels premium and the fit is perfect." },
  { name: "Emma R.", time: "5 days ago", text: "I was worried about the quality at this price but honestly they look identical to the boutique version. The free bag is gorgeous." },
  { name: "Olivia K.", time: "1 week ago", text: "Got so many compliments the first night I wore them. The bag is my new everyday piece — you can't beat this bundle." },
  { name: "Isabella T.", time: "1 week ago", text: "Fast shipping, beautiful packaging. Both pieces feel elegant and well made. Absolutely worth it." },
  { name: "Charlotte W.", time: "2 weeks ago", text: "Heel height is very comfortable and the bag matches perfectly. Feels like a real designer set for a fraction of the price." },
  { name: "Ava P.", time: "3 weeks ago", text: "Everything about this bundle screams luxury. The monogram detail is flawless — I keep getting stopped in the street." },
  { name: "Mia L.", time: "3 weeks ago", text: "Bought this for my wedding after-party and I couldn't be happier. Both pieces photograph beautifully and match every dress in my closet." },
  { name: "Amelia G.", time: "4 weeks ago", text: "The packaging alone made me emotional — black box, tissue paper, thank-you card. Feels genuinely luxury from the moment it arrives." },
  { name: "Harper S.", time: "1 month ago", text: "I'm 5'4 and the heel gives me the perfect boost without killing my feet. The bag is roomier than I expected — phone, keys, lipstick, cards, all fit." },
  { name: "Evelyn D.", time: "1 month ago", text: "Ordered from the UK, arrived in 5 days. Zero customs surprises. Both pieces look designer without the designer price tag." },
  { name: "Chloe B.", time: "1 month ago", text: "Was skeptical about the free bag being a downgrade — it's not. Same quality as the heels, same finish. I use it every single day now." },
  { name: "Zoe H.", time: "1 month ago", text: "My best friend saw mine and ordered the same day. The set has become our little signature — feels expensive without trying too hard." },
];

const REGIONAL_PRICES: Partial<Record<CurrencyCode, number>> = {
  CAD: 249, EUR: 169, AUD: 279, NZD: 279,
};

const formatLocalized = (amountUsd: number, code: CurrencyCode) => {
  const info = currencies[code];
  const converted = REGIONAL_PRICES[code] ? REGIONAL_PRICES[code]! * (amountUsd / PRICE_USD) : convertPrice(amountUsd, code);
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
};

const faqs = [
  { q: "What comes in the bundle?", a: "You receive the signature monogram heels PLUS a complimentary YSL Handbag 5 à 7 Black — both delivered in premium gift packaging." },
  { q: "What sizes are available?", a: "Heels are available in US 5–11. The handbag is a one-size shoulder silhouette that fits daily essentials." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days with full tracking." },
  { q: "What's your return policy?", a: "Free 30-day returns on the full bundle. If you're not in love, send it back for a full refund." },
  { q: "Is the handbag really free?", a: "Yes — the YSL Handbag 5 à 7 Black is included at no extra cost with every heel order today, while supplies last." },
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

const SIZES = ["US 5", "US 6", "US 7", "US 8", "US 9", "US 10", "US 11"];

const YslHeelsBagPage = () => {
  const [active, setActive] = useState(0);
  const [size, setSize] = useState("US 7");
  const [qty, setQty] = useState(1);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const localeCountry = useLocaleStore((s) => s.country);
  const displayCurrency: CurrencyCode = localeCurrency;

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

  const published = usePublishedOffer("ysl-heels-bag", {
    title: "Signature Heels + Luxury Handbag",
    vendor: "Yves Saint Laurent",
    description: "",
    price: PRICE_USD,
    compareAt: COMPARE_USD,
    images: [],
  });
  const priceLabel = formatLocalized(published.price, displayCurrency);
  const compareLabel = published.compareAt ? formatLocalized(published.compareAt, displayCurrency) : "";
  const totalLabel = formatLocalized(published.price * qty, displayCurrency);

  const handleBuy = async () => {
    const countryCode = localeCountry || currencyCountry[displayCurrency] || "US";
    const sizeKey = size.replace(/\s+/g, ""); // "EU 37" -> "EU37"
    const url = await buildLuxuryCheckoutUrl("ysl-heels-bag", qty, displayCurrency, countryCode, sizeKey);
    navigateSameTab(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaisonHeader />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery */}
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="Signature Heels + Luxury Handbag" className="w-full h-full object-cover" />
          </div>
          {IMAGES.length > 1 && (
            <div className="grid grid-cols-4 gap-2 mt-2">
              {IMAGES.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${active === i ? "border-foreground" : "border-transparent"}`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Exclusive Bundle</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">{published.title}</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            Elegant design. Timeless impact. Complete the look — the matching handbag is on us.
          </p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 1,942 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{compareLabel}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          {/* Size */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase tracking-wider font-semibold">Size</span>
              <span className="text-[10px] text-muted-foreground">{size}</span>
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {SIZES.map((s) => (
                <button key={s} onClick={() => setSize(s)}
                  className={`py-2.5 rounded-lg text-xs font-semibold border transition ${size === s ? "bg-foreground text-background border-foreground" : "bg-background border-border hover:border-foreground"}`}>
                  {s.replace("EU ", "")}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="mt-5 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          {/* Free gift block */}
          <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              <img src={heroAsset.url} alt="Free Luxury Handbag" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Free Gift Included</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">YSL Handbag 5 à 7 Black</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                Complimentary with every pair · The gift edit.
              </p>
            </div>
          </div>

          {/* CTA */}
          <ProductPurchaseButton showBenefits
            onClick={handleBuy}
            className=" mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> Secure Checkout
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>
          <TrustpilotStrip />

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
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
              <p className="text-[10px] uppercase tracking-wider">Quality Guarantee</p>
            </div>
          </div>
        </div>
      </section>

      {/* Limited stock banner */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Collection Change Sale · Stock Clearance Price</p>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Limited Stock — Selling Fast
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Elegant design. Timeless impact.</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            A sculpted heel finished in polished patent, paired with the YSL Handbag 5 à 7 Black. Two icons — one unforgettable set. Wear it to dinner, wear it to work, wear it to be seen.
          </p>

          <ul className="mt-6 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Sculpted monogram heel with polished gold hardware</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Adjustable ankle strap for a secure, elegant fit</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Luxury shoulder handbag — smooth patent finish</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Delivered in premium gift-ready packaging</li>
          </ul>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 1,942 reviews</span>
            </div>
          </div>

          {/* Featured photo reviews */}
          <div className="grid sm:grid-cols-2 gap-4 mt-8">
            {FEATURED_REVIEWS.map((r, i) => (
              <div key={i} className="bg-background rounded-2xl border border-border overflow-hidden flex flex-col">
                <div className="aspect-square overflow-hidden bg-neutral-100">
                  <img src={r.image} alt={`${r.name} verified review`} className="w-full h-full object-cover" loading="lazy" />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-foreground text-background flex items-center justify-center text-xs font-bold">
                        {r.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold leading-tight">{r.name}</p>
                        <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <span className="inline-block text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    "{r.text} <strong className="text-foreground">{r.highlight}</strong>"
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>

            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold">{r.name}</p>
                  <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                  <span className="text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Shipping & guarantee */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: <FreeLocalShipping />, d: "Ships in 24h with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every bundle inspected before shipping." },
          ].map((b, i) => (
            <div key={i} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Bundle</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Step up in style<br />— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">YSL Handbag 5 à 7 Black included with every pair, while supplies last.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            className=" mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> Secure Checkout
          </ProductPurchaseButton>
        </div>
      </section>

      {/* Sticky bottom CTA */}
      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">Signature Heels + Handbag</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              className=" flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Secure Checkout
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      <YouMayAlsoLikeCarousel excludeKey="ysl-heels-bag" />
      <LuxuryInstagramSection />
      <MaisonFooter />
    </div>
  );
};

export default YslHeelsBagPage;
