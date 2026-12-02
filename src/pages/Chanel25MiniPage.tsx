import { formatProductMarketPrice } from "@/lib/productMarketPrices";
import { usePublishedOffer } from "@/hooks/usePublishedCatalog";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { FreeLocalShipping, LocalShippingLabel, useFreeShippingLabel } from "@/components/LocalShippingLabel";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { useReviewOverrides } from "@/hooks/useReviewOverrides";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { ChanelUnitColors } from "@/components/ChanelUnitColors";
import { ChanelColorSelector, CHANEL_25_IMAGES, CHANEL_25_NAMES, CHANEL_25_MAIN_GALLERY, CHANEL_25_KIT_KEYS } from "@/components/ChanelColorSelector";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Gift, Lock } from "lucide-react";
import { useLocaleStore, currencyCountry } from "@/stores/localeStore";
import { buildLuxuryMultiCheckoutUrl } from "@/lib/luxuryCheckout";
import { currencies, type CurrencyCode, convertPrice } from "@/lib/currency";
import { stockWarningFor } from "@/lib/bagStats";
import { TopBar, MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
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
import { ProductImageCarousel } from "@/components/ProductImageCarousel";
import blackMain from "@/assets/chanel25black/bag-main.png.asset.json";
import blackHero from "@/assets/chanel25black/bag-hero-new.png.asset.json";




const REVIEWS = [
  { name: "Sophia M.", time: "2 days ago", image: review1, text: "I absolutely loved it! The free earrings were gorgeous and matched the bag perfectly. Everything arrived so much faster than I expected.", highlight: "" },
  { name: "Emma R.", time: "5 days ago", image: review2, text: "The bag is even more beautiful in person. The quality surprised me, and the free gift was such a nice bonus. I'm obsessed!", highlight: "" },
  { name: "Olivia K.", time: "1 week ago", image: review3, text: "I wasn't expecting the earrings to be this beautiful. The whole package felt premium from start to finish. Definitely worth it.", highlight: "" },
  { name: "Isabella T.", time: "1 week ago", image: review4, text: "Shipping was incredibly fast. The bag arrived perfectly packaged and the complimentary earrings were stunning.", highlight: "" },
  { name: "Charlotte W.", time: "2 weeks ago", image: review5, text: "Such a beautiful bag for the price. The earrings were a lovely surprise and I've already received so many compliments.", highlight: "" },
  { name: "Ava P.", time: "2 weeks ago", image: review6, text: "Everything arrived in less than a week. The bag looks amazing and the free earrings made the purchase feel even more special.", highlight: "" },
  { name: "Mia D.", time: "3 weeks ago", image: review7, text: "I honestly didn't expect it to look this good. The craftsmanship is beautiful and the free earrings were the perfect finishing touch.", highlight: "" },
  { name: "Harper L.", time: "1 month ago", image: review9, text: "The presentation was amazing. Beautiful bag, beautiful earrings, and super fast delivery. I'll definitely order again.", highlight: "" },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];


const PRICE_USD = 349;


const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Absolutely flawless. The stitching, the chain, the weight in your hand — it feels like the real thing. I've owned designer bags and this holds up beautifully." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at this price point, but I'm genuinely stunned. The lambskin is buttery soft and the gold hardware doesn't look cheap at all." },
  { name: "Grace M.", time: "4 days ago", text: "Got so many compliments at brunch. Three people asked where I got it. I just smiled. Worth every penny and then some." },
  { name: "Lily F.", time: "6 days ago", text: "Customer service was amazing when I had a shipping question. The bag itself? Even better than the photos. Obsessed." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase I've made all year. Looks identical to the one my friend paid thousands for. Highly recommend." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was so luxurious — felt like a real boutique experience. The earrings were a beautiful unexpected bonus." },
  { name: "Madison E.", time: "2 weeks ago", text: "I carry this every single day. It goes with everything and holds more than you'd expect for a mini." },
  { name: "Aria S.", time: "2 weeks ago", text: "The quality genuinely shocked me. I keep checking it for flaws and finding none. Such a treasure." },
  { name: "Chloe N.", time: "3 weeks ago", text: "Five stars isn't enough. Five stars and a standing ovation. The most-used bag in my closet now." },
  { name: "Stella K.", time: "3 weeks ago", text: "Bought one for me and one for my sister. We're both completely in love. Shipping was lightning fast." },
  { name: "Ruby V.", time: "1 month ago", text: "I get stopped on the street. Strangers want to know where it's from. Best-kept secret in fashion right now." },
  { name: "Penelope J.", time: "1 month ago", text: "The mini size is perfect — fits my phone, lipstick, cards, keys. Looks tiny, carries the world." },
];


// Currencies routed to the localized checkout (Canada, Europe, Oceania).
// All other regions stay on the default USD checkout.
const CHECKOUT_CURRENCIES: CurrencyCode[] = [
  'GBP', // United Kingdom
  'CAD', // Canada
  'EUR', // Europe
  'AUD', 'NZD', // Oceania
];

const formatLocalized = (amountUsd: number, code: CurrencyCode) => {
  const info = currencies[code];
  const converted = convertPrice(amountUsd, code);
  return `${info.symbol}${converted.toFixed(info.decimals)}`;
};

const faqs = [
  { q: "What materials is the bag made of?", a: "Soft quilted lambskin leather with contrast white piping and polished gold-tone hardware. Fully lined interior." },
  { q: "What are the dimensions?", a: "Mini size: approximately 18 × 18 × 9 cm (7\" × 7\" × 3.5\"). Perfect for everyday essentials." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days, with full tracking." },
  { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
  { q: "Is the free gift really included?", a: "Yes — every order today ships with a complimentary pair of CC Crystal Earrings, while supplies last." },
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

type Chanel25MiniPresentation = {
  gallery?: string[];
  headerLogo?: string;
  footerLogo?: string;
  brandName?: string;
  simplified?: boolean;
  priceUsd?: number;
  hideColors?: boolean;
  hideGift?: boolean;
  /** Fixed regional price labels that bypass currency conversion. Omit compareAtLabel to hide it. */
  fixedPrice?: { label: string; compareAtLabel?: string };
  /** Class for the first gallery photo; defaults to the close-up crop. */
  heroImageClass?: string;
  /** Overrides the shared stock count shown in the warning. */
  stockUnits?: number;
  ctaLabel?: string;
  /** Dedicated checkout resolver; null means the variant is not configured. */
  buildCheckoutUrl?: (qty: number) => Promise<string | null>;
  checkoutReady?: boolean;
};

const Chanel25MiniPage = ({ gallery, headerLogo, footerLogo, brandName, simplified = false, priceUsd, hideColors = false, hideGift = false, fixedPrice, heroImageClass, stockUnits, ctaLabel, buildCheckoutUrl, checkoutReady = true }: Chanel25MiniPresentation = {}) => {
  const freeShipping = useFreeShippingLabel();
  const [color, setColor] = useState("chanel-25-mini");
  // productColor drives checkout variant — follows color selector even when priceUsd is set
  // (price/name stay fixed at $349 / "Chanel 25 Mini Bag" via fallbackPrice + CHANEL_25_NAMES lock)
  const productColor = color;
  const fallbackPrice = priceUsd ?? PRICE_USD;
  const followCatalog = fixedPrice == null && priceUsd == null;
  // When priceUsd is set, bypass Supabase entirely (handle=null) — price/name stay fixed
  const catalogHandle = followCatalog ? color : null;
  const published = usePublishedOffer(catalogHandle, {
    title: priceUsd != null ? "Chanel 25 Mini Bag" : (CHANEL_25_NAMES[color] ?? "Chanel 25 Mini Bag"),
    vendor: "CHANEL",
    description: "A compact, structured shoulder bag in supple quilted lambskin with signature gold-tone hardware and a double chain strap.",
    price: fallbackPrice,
    compareAt: 6900,
    images: color === "chanel-25-mini" ? (gallery ?? CHANEL_25_MAIN_GALLERY) : (CHANEL_25_IMAGES[color] ?? []),
  });
  // Gallery follows color selector
  const galleryForDisplay = color === "chanel-25-mini"
    ? (gallery ?? CHANEL_25_MAIN_GALLERY)
    : (CHANEL_25_IMAGES[color] ?? published.images);
  // When priceUsd is passed, force blackHero (timeless elegance) as first for black colorway
  const IMAGES = priceUsd != null
    ? (color === "chanel-25-mini" && galleryForDisplay[0] !== blackHero.url
        ? [blackHero.url, ...galleryForDisplay.filter(src => src !== blackHero.url)]
        : galleryForDisplay)
    : published.images;
  const selectColor = (key: string) => { setColor(key); };
  const [qty, setQty] = useState(1);
  const [extraColors, setExtraColors] = useState<string[]>([]);
  const [redirecting, setRedirecting] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const reviewPhotos = useReviewOverrides("chanel-25-mini", REVIEWS.map((r) => r.image));
  const localeCurrency = useLocaleStore((s) => s.currency);
  const localeCountry = useLocaleStore((s) => s.country);
  const useLocalized = CHECKOUT_CURRENCIES.includes(localeCurrency);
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

  const priceLabel = fixedPrice?.label ?? formatProductMarketPrice(color, published.price, displayCurrency);
  const compareAtLabel = fixedPrice
    ? fixedPrice.compareAtLabel
    : published.compareAt && published.compareAt > published.price
      ? formatLocalized(published.compareAt, displayCurrency)
      : null;
  const buyLabel = ctaLabel ?? (simplified ? "Finalizar compra" : "Secure Checkout");
  const buyDisabled = redirecting || !checkoutReady;

  // This page always ships with the free CC earrings → use the KIT variant ids.
  const productKey = (k: string) => CHANEL_25_KIT_KEYS[k] ?? k;

  const handleBuy = async () => {
    if (redirecting) return;
    setRedirecting(true);
    if (buildCheckoutUrl) {
      try {
        const url = await buildCheckoutUrl(qty);
        if (!url) throw new Error("Checkout is not configured for this offer yet.");
        navigateSameTab(url);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Unable to open checkout. Please try again.");
      } finally {
        setRedirecting(false);
      }
      return;
    }
    try {
      // Always check out with the KIT variant (bag + free CC earrings), for every colorway.
      const keys = [productColor, ...extraColors.slice(0, Math.max(0, qty - 1))];
      const items = keys.map((k) => ({ key: productKey(k), qty: 1 }));
      const url = await buildLuxuryMultiCheckoutUrl(
        items,
        useLocalized ? localeCurrency : undefined,
        localeCountry ?? undefined,
      );
      navigateSameTab(url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to open checkout. Please try again.');
    } finally {
      setRedirecting(false);
    }
  };

  return (
    <div className={`min-h-screen bg-background text-foreground ${simplified ? "chanel-studio-page" : ""}`}>

      <MaisonHeader hideTopBar={simplified} hideNav={simplified} dark={!headerLogo} logoSrc={headerLogo} brandName={brandName} topBarMessage={`Stock Change · ${freeShipping}`} />

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery */}
        <ProductImageCarousel
          photos={IMAGES.map((src, i) => ({ src, alt: `CHANEL 25 Mini Bag – photo ${i + 1}` }))}
          className="w-full"
          imageClassName="h-full w-full object-contain p-2 sm:p-4"
        />

        {/* Info */}
        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">CHANEL</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">{CHANEL_25_NAMES[color] ?? published.title}</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">{published.description}</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 6,341 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            {compareAtLabel && <span className="text-xl sm:text-2xl text-muted-foreground line-through">{compareAtLabel}</span>}
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          {!simplified && <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>}

          {!hideColors && <ChanelColorSelector active={color} onSelect={selectColor} />}


          {/* Quantity */}
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          {!hideColors && <ChanelUnitColors qty={qty} mainColor={color} extras={extraColors} setExtras={setExtraColors} setMainColor={selectColor} />}

          {/* Free gift block */}
          {!hideGift && <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              <img src={earrings} alt="Free CHANEL CC Earrings" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Free Gift Included</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">CHANEL CC Crystal Earrings</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                Complimentary with every bag · The gift edit.
              </p>
            </div>
          </div>}

          {/* CTA */}
          <ProductPurchaseButton showBenefits={!simplified}
            onClick={handleBuy}
            disabled={buyDisabled}
            className=" disabled:opacity-70 mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            <span data-no-translate={simplified || undefined}>{redirecting ? "Redirecting to checkout" : buyLabel}</span>
          </ProductPurchaseButton>

          {!simplified && <><div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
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
              <p className="text-[10px] uppercase tracking-wider">Secure Checkout</p>
            </div>
          </div></>}
        </div>
      </section>


      {/* Detail */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Collection Change Sale · Stock Clearance Price</p>
          <div className={simplified ? "mt-2" : "bg-red-50 border border-red-200 rounded-2xl p-4 mt-2"}>
            <div className={`flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider ${simplified ? "text-destructive" : "text-red-600"}`}>
              <span className="relative flex h-2.5 w-2.5">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${simplified ? "bg-destructive" : "bg-red-400"}`}></span>
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${simplified ? "bg-destructive" : "bg-red-500"}`}></span>
              </span>
              {stockUnits != null ? `Limited Stock — Only ${stockUnits} Units In Stock` : stockWarningFor("chanel-25-mini") ?? "Limited Stock — Selling Fast"}
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Collection Change Promotion</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            To make room for our upcoming collection, the final units of this model are being offered at a special promotional price. Availability is limited and this offer ends once the remaining inventory is sold out.
          </p>
        </div>
      </section>

      {/* Lifestyle gallery */}
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {(gallery ?? PRESS_PHOTOS).map((src, i) => (
            <div key={i} className="aspect-square bg-neutral-100 rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* Luxury brands marquee */}

      {/* Detail */}
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Crafted for the Everyday Icon</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            For the woman who knows quiet luxury speaks louder. The CHANEL 25 Mini fuses heritage silhouette with everyday wearability — soft lambskin, refined white piping, and that unmistakable chain. From morning coffee to evening cocktails, it moves with you.
          </p>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Every detail, hand-finished. Every stitch, intentional. Carry the statement.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Why You'll Love It</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Soft premium lambskin construction</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Elegant white piping accents</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Signature chain detailing</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Spacious and organized interior</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Timeless design for everyday wear</li>
          </ul>
        </div>
      </section>

      {/* Photo Reviews — big image style */}
      <section className={`bg-secondary/40 lg:py-20 ${simplified ? "studio-reviews py-8" : "py-12"}`}>
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Photos</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 6,341 reviews</span>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className={`snap-start shrink-0 sm:w-[46%] bg-background border border-border overflow-hidden shadow-sm ${simplified ? "w-[62%] rounded-lg" : "w-[78%] rounded-3xl"}`}>
                <img
                  src={reviewPhotos[i] || r.image}
                  alt={`${r.name} with CHANEL 25 Mini`}
                  loading="lazy"
                  className={`w-full object-cover ${simplified ? "aspect-square sm:aspect-[4/5]" : "aspect-[4/5]"}`}
                />
                <div className={simplified ? "p-3" : "p-5"}>
                  <div className="flex items-center justify-between gap-2">
                    <p className={simplified ? "text-xs sm:text-base font-bold" : "text-base font-bold"}>{r.name}</p>
                    <span className={`${simplified ? "text-[9px] sm:text-[11px]" : "text-[11px]"} text-muted-foreground shrink-0`}>{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                    <span className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                  </div>
                  <p className={`${simplified ? "text-xs" : "text-sm"} sm:text-base text-foreground/80 leading-relaxed mt-2`}>
                    "{r.text}{r.highlight ? ` ${r.highlight}` : ''}"
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Text-only reviews */}
          <div className={simplified ? "mt-6" : "mt-12"}>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">More Reviews</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-center mt-2">Thousands more love it too</h3>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-6" style={{ scrollbarWidth: "none" }}>
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className={`snap-start shrink-0 sm:w-[40%] bg-background border border-border ${simplified ? "w-[62%] rounded-lg p-3" : "w-[75%] rounded-2xl p-4"}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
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
      {!simplified && <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: <FreeLocalShipping />, d: "Ships in 24h with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every bag inspected before shipping." },
          ].map((b, i) => (
            <div key={i} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>}

      {/* FAQ */}
      <section className={`container mx-auto px-4 lg:px-8 pb-12 max-w-2xl ${simplified ? "pt-8" : ""}`}>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.filter((f) => !hideGift || f.q !== "Is the free gift really included?").map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      {!simplified && <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">{brandName ?? "Panthari"}</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Make It Yours<br/>— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Free CC Crystal Earrings with every order, while supplies last.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            disabled={buyDisabled}
            className=" disabled:opacity-70 mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Redirecting to checkout" : "Secure Checkout"}
          </ProductPurchaseButton>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] opacity-70">
            <Lock className="w-3 h-3" /> Secure encrypted checkout
          </div>
        </div>
      </section>}

      {/* Sticky bottom CTA */}
      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">CHANEL 25 Mini Bag</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              disabled={buyDisabled}
              className=" disabled:opacity-70 flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              <span data-no-translate={simplified || undefined}>{redirecting ? "Redirecting" : buyLabel}</span>
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      {!simplified && <><YouMayAlsoLikeCarousel excludeKey="chanel-25-mini-kit" />
      <LuxuryInstagramSection /></>}
      <MaisonFooter simplified={simplified} logoSrc={footerLogo} brandName={brandName} />
    </div>
  );
};

export default Chanel25MiniPage;
