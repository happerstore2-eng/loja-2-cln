import { ProductImageCarousel } from "@/components/ProductImageCarousel";
import { almaBbMarket } from "@/lib/productMarketPrices";
import { storefrontUnitPriceLabel } from "@/lib/publishedProduct";
import { useGeoCountry } from "@/hooks/useGeoCountry";
import { formatTierDisplay, tierBaseForAmount, tierQuote, withCheckoutLocale } from "@/lib/geoPriceTiers";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useState } from "react";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { useParams, Link, Navigate } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, Loader2, ArrowLeft, Gift } from "lucide-react";
import lvEarrings from "@/assets/lv-alma-bb/lv-earrings.png";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { LocalShippingLabel } from "@/components/LocalShippingLabel";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { fetchAdminProductByHandle, type AdminProduct } from "@/lib/adminProducts";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { whopHrefForKey } from "@/lib/whopBags";
import { useReviewOverrides } from "@/hooks/useReviewOverrides";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { bagStatFor, formatCount, stockWarningFor } from "@/lib/bagStats";
import { trackAddToCart, trackInitiateCheckout } from "@/lib/fbPixel";
import { buildConfiguredLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { useLocaleStore } from "@/stores/localeStore";
import { ALMA_BB_TTK_HANDLES } from "@/lib/productMarketPrices";
import { isDirectCheckoutHandle } from "@/lib/directCheckoutProducts";
import { ALMA_BB_REVIEW_KEY } from "@/lib/almaBbReviews";
import { AlmaBbShopCopy } from "@/components/AlmaBbShopCopy";
import { AlmaBbTestimonials } from "@/components/AlmaBbTestimonials";

const REVIEW_TEXTS = [
  "Impeccable quality — exceeded my expectations.",
  "Feels premium and elegant, just as described.",
  "Beautifully made. I'd buy again.",
  "Fast shipping and gorgeous packaging.",
  "Fits perfectly with everything in my wardrobe.",
  "Absolutely obsessed. Compliments everywhere I go.",
];
const REVIEW_NAMES = ["Emily R.", "Sophia M.", "Isabella G.", "Chloe D.", "Ava L.", "Mia P."];
const REVIEW_TIMES = ["2 days ago", "5 days ago", "1 week ago", "1 week ago", "2 weeks ago", "3 weeks ago"];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Absolutely flawless. It feels like the real thing." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at this price point, but I'm genuinely stunned by the quality." },
  { name: "Grace M.", time: "4 days ago", text: "Got so many compliments at brunch. Worth every penny." },
  { name: "Lily F.", time: "6 days ago", text: "Even better than the photos. Obsessed." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase I've made all year." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was so luxurious — felt like a real boutique experience." },
];

const faqs = [
  { q: "What materials is it made of?", a: "Premium materials with refined hardware — crafted for daily elegance." },
  { q: "How long does shipping take?", a: "Orders ship within 24 hours. Standard delivery in 5–7 business days." },
  { q: "What is your return policy?", a: "Free 30-day returns. Full refund if you're not in love." },
  { q: "Is the checkout secure?", a: "Yes — encrypted payment and buyer protection on every order." },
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

export default function ShopProductPage({ handle: fixedHandle }: { handle?: string } = {}) {
  const params = useParams<{ handle: string }>();
  const handle = fixedHandle ?? params.handle;
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const visitorCountry = useGeoCountry();
  const [showStickyCta, setShowStickyCta] = useState(false);

  const addItem = useLuxuryCart((s) => s.addItem);
  const detectLocale = useLocaleStore((s) => s.detectLocale);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const currency = useLiveCurrency();

  const reviewSlotKey = product?.review_slot_key || product?.handle || "__none";
  const stats = bagStatFor(product?.handle);
  const stockWarning = stockWarningFor(product?.handle);
  const reviewImages = useReviewOverrides(reviewSlotKey, []);
  const hasReviewPhotos = reviewSlotKey !== "__none" && reviewImages.some((x) => x);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const p = await fetchAdminProductByHandle(handle || "");
      if (!cancelled) {
        setProduct(p);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [handle]);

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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }




  if (!product) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <MaisonHeader />
        <div className="container mx-auto px-6 py-32 text-center">
          <h1 className="font-serif text-2xl mb-3">Product not found</h1>
          <Link to="/" className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.25em] hover:opacity-60">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to home
          </Link>
        </div>
        <MaisonFooter />
      </div>
    );
  }

  const images = product.images.length ? product.images : [""];
  const publishedDescription = product.description?.trim() ?? "";
  const market = almaBbMarket(product.handle, visitorCountry);
  const displayCurrency = market?.currency ?? currency;
  const tierBase = tierBaseForAmount(product.price);
  const tier = tierBase == null ? null : tierQuote(tierBase, visitorCountry);
  const priceLabel = storefrontUnitPriceLabel({
    handle: product.handle,
    usd: product.price,
    currency: displayCurrency,
    country: visitorCountry,
  });
  const totalLabel = storefrontUnitPriceLabel({
    handle: product.handle,
    usd: product.price,
    currency: displayCurrency,
    country: visitorCountry,
    quantity: qty,
  });
  const compareLabel = product.compare_at && product.compare_at > product.price
    ? (tier && tierBase != null ? formatTierDisplay(product.compare_at, visitorCountry, tierBase, 2) : formatPrice(product.compare_at, displayCurrency))
    : null;

  const directCheckout = isDirectCheckoutHandle(product.handle);
  const buyLabel = (fallback: string) =>
    directCheckout ? (checkingOut ? "Opening Checkout…" : "Secure Checkout") : fallback;

  const handleBuy = async () => {
    if (directCheckout) {
      if (checkingOut) return;
      setCheckoutError(null);
      setCheckingOut(true);
      trackAddToCart({ value: product.price * qty, currency, contentName: product.title, contentId: product.handle, quantity: qty });
      trackInitiateCheckout({ value: product.price * qty, currency, numItems: qty, contentIds: [product.handle] });
      try {
        // Wait for country detection so the checkout opens in the visitor's market.
        const locale = tier
          ? { currency: tier.currency, country: tier.country }
          : market
            ? market
            : await detectLocale().then(() => useLocaleStore.getState());
        const url = await buildConfiguredLuxuryCheckoutUrl(product.handle, qty, locale.currency, locale.country ?? undefined);
        if (!url) throw new Error("Product variant is not configured in the active checkout");
        navigateSameTab(tier || market ? withCheckoutLocale(url, locale.country, locale.currency) : url);
      } catch (err) {
        console.error(err);
        setCheckoutError("We couldn't open checkout. Please try again.");
        setCheckingOut(false);
      }
      return;
    }
    for (let i = 0; i < qty; i++) {
      addItem({
        key: `admin:${product.handle}`,
        name: product.title,
        image: images[0] || "",
        price: product.price,
        compare: product.compare_at ?? product.price,
      });
    }
  };

  const photoReviews = reviewImages.filter((x): x is string => Boolean(x));

  const isAlmaShop = product.handle === ALMA_BB_REVIEW_KEY;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaisonHeader />

      <div className="overflow-x-hidden">
      <section
        id="buy-section"
        className="container mx-auto grid min-w-0 gap-6 px-4 py-5 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-12"
      >
        <div className="min-w-0 w-full max-w-full overflow-hidden">
          <ProductImageCarousel
            photos={images.filter(Boolean).map((src) => ({ src, alt: product.title }))}
            className="w-full max-w-full"
            imageClassName="h-full w-full max-w-full object-contain p-1 mix-blend-multiply sm:p-3"
          />
        </div>

        <div className="flex min-w-0 flex-col">
          {product.vendor && (
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{product.vendor}</p>
          )}
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">{product.title}</h1>
          {publishedDescription ? (
            <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed whitespace-pre-line">
              {publishedDescription}
            </p>
          ) : isAlmaShop ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              A structured dome with a firm base, a double zip, and a strap that comes off when you want the handles.
            </p>
          ) : null}

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · {stats ? formatCount(stats.reviews) : "2,847"} reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            {compareLabel && (
              <span className="text-xl sm:text-2xl text-muted-foreground line-through">{compareLabel}</span>
            )}
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          {/* Free gift — LV Monogram Earrings (Alma BB only) */}
          {product.handle === ALMA_BB_REVIEW_KEY && (
            <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
              <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
                <img src={lvEarrings} alt="Free LV Monogram Earrings" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5" />
                  <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Free Gift Included</p>
                </div>
                <p className="font-serif text-base mt-0.5 leading-tight">LV Monogram Earrings</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                  Included with this bag.
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Quantity</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          <ProductPurchaseButton showBenefits
            onClick={handleBuy}
            className=" mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> {buyLabel("ADD TO CART")}
          </ProductPurchaseButton>
          {checkoutError && <p className="mt-2 text-center text-xs text-destructive">{checkoutError}</p>}

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Secure checkout · Encrypted payment
          </div>
          <TrustpilotStrip />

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
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            Collection Change Sale · Stock Clearance Price
          </p>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              {stockWarning ?? "Limited Stock — Selling Fast"}
            </div>
          </div>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            To make room for our upcoming collection, the final units of this model are being offered at a special
            promotional price.
          </p>
        </div>
      </section>

      {isAlmaShop && <AlmaBbShopCopy />}

      {(product.handle === ALMA_BB_REVIEW_KEY || ALMA_BB_TTK_HANDLES.includes(product.handle)) ? <AlmaBbTestimonials layout={isAlmaShop ? "paired" : "stack"} /> : hasReviewPhotos && (
        <section className="bg-secondary/40 py-12 lg:py-20">
          <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
                Real Customers · Real Photos
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            </div>
            <div
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8"
              style={{ scrollbarWidth: "none" }}
            >
              {photoReviews.map((img, i) => (
                <div
                  key={i}
                  className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-3xl border border-border overflow-hidden shadow-sm"
                >
                  <img src={img} alt="" loading="lazy" className="w-full aspect-[4/5] object-cover" />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-base font-bold">{REVIEW_NAMES[i % REVIEW_NAMES.length]}</p>
                      <span className="text-[11px] text-muted-foreground shrink-0">
                        {REVIEW_TIMES[i % REVIEW_TIMES.length]}
                      </span>
                    </div>
                    <p className="text-amber-500 text-sm tracking-tight mt-1">★★★★★</p>
                    <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">
                      "{REVIEW_TEXTS[i % REVIEW_TEXTS.length]}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div
              className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-10"
              style={{ scrollbarWidth: "none" }}
            >
              {TEXT_REVIEWS.map((r, i) => (
                <div
                  key={i}
                  className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4"
                >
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
      )}

      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl pt-12">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Panthari</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">
            Make It Yours<br />— {priceLabel}
          </h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Make it yours.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            className=" mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" /> {buyLabel("SECURE CHECKOUT")}
          </ProductPurchaseButton>
        </div>
      </section>

      <YouMayAlsoLikeCarousel excludeKey={`admin:${product.handle}`} />
      <LuxuryInstagramSection />
      </div>
      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">{product.title}</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              className=" flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> {buyLabel("Add to Cart")}
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      <MaisonFooter />
    </div>
  );
}
