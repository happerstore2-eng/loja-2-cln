import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect, useMemo } from "react";
import { useParams, Navigate } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, Gift } from "lucide-react";
import lvEarrings from "@/assets/lv-alma-bb/lv-earrings.png";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { WhopBagsCarousel } from "@/components/WhopBagsCarousel";
import { trackViewContent, trackAddToCart, trackInitiateCheckout } from "@/lib/fbPixel";
import { getWhopBag, bagDisplayName, bagBrand, bagCheckoutKey, whiteLabelName } from "@/lib/whopBags";
import { useGeoCountry } from "@/hooks/useGeoCountry";
import { useExactPrices } from "@/hooks/useExactPrice";
import { withCheckoutLocale } from "@/lib/geoPriceTiers";
import { almaBbMarket, formatProductMarketPrice } from "@/lib/productMarketPrices";
import { Button } from "@/components/ui/button";
import { buildConfiguredLuxuryCheckoutUrl, configuredVariantId, getActiveLuxuryConfig } from "@/lib/luxuryCheckout";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { LocalShippingLabel } from "@/components/LocalShippingLabel";
import { bagStatFor, formatCount } from "@/lib/bagStats";
import { ALMA_BB_REVIEW_KEY } from "@/lib/almaBbReviews";
import { AlmaBbTestimonials } from "@/components/AlmaBbTestimonials";
import { usePublishedCatalog } from "@/hooks/usePublishedCatalog";
import { findPublishedProduct, galleryFromAdmin } from "@/lib/publishedProduct";

const TEXT_REVIEWS: { name: string; text: string; time?: string }[] = [
  { name: "Victoria H.", time: "1 day ago", text: "Absolutely flawless. The stitching, the hardware, the weight in your hand — it feels far more expensive than it is." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at this price point, but I'm genuinely stunned. The leather is soft and the finish doesn't look cheap at all." },
  { name: "Grace M.", time: "4 days ago", text: "Got so many compliments at brunch. Three people asked where I got it. Worth every penny." },
  { name: "Lily F.", time: "6 days ago", text: "Customer service was great when I had a shipping question. The bag itself? Even better than the photos." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase I've made all year. It looks like a bag that costs ten times more." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was so luxurious — it felt like a real boutique experience." },
  { name: "Madison E.", time: "2 weeks ago", text: "I carry this every single day. It goes with everything and holds more than you'd expect." },
  { name: "Aria S.", time: "2 weeks ago", text: "The quality genuinely shocked me. I keep checking it for flaws and finding none." },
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

const WhopBagPage = () => {
  const { slug } = useParams();
  const catalogBag = getWhopBag(slug);
  const published = findPublishedProduct(usePublishedCatalog(), catalogBag?.catalogKey);
  const bag = useMemo(() => (
    catalogBag && published
      ? {
          ...catalogBag,
          price: published.price,
          compare: published.compare_at ?? catalogBag.compare,
          description: published.description?.trim() || catalogBag.description,
          tagline: published.description?.trim() || catalogBag.tagline,
          images: galleryFromAdmin(published.images, catalogBag.images),
          name: published.title?.trim() || catalogBag.name,
        }
      : catalogBag
  ), [catalogBag, published]);
  const stats = bagStatFor(bag?.catalogKey);
  const isAlmaBb = bag?.catalogKey === ALMA_BB_REVIEW_KEY;
  const reviews = TEXT_REVIEWS;

  const [active, setActive] = useState(0);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkoutAvailable, setCheckoutAvailable] = useState(false);
  const currency = useLiveCurrency();
  const visitorCountry = useGeoCountry();
  const detectLocale = useLocaleStore((state) => state.detectLocale);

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
    if (!bag) return;
    const title = bagDisplayName(bag);
    document.title = `${title} — Panthari`;
    trackViewContent({ value: bag.price, currency: "USD", contentName: title, contentId: bagCheckoutKey(bag) });
  }, [bag]);

  useEffect(() => {
    if (!bag) return;
    let cancelled = false;
    getActiveLuxuryConfig().then((cfg) => {
      if (cancelled) return;
      setCheckoutAvailable(Boolean(configuredVariantId(cfg, bagCheckoutKey(bag))));
    }).catch(() => setCheckoutAvailable(false));
    return () => { cancelled = true; };
  }, [bag]);

  // Exact amounts the live Shopify checkout charges in the buyer's market, so
  // the page can never show a different number than the checkout.
  const exact = useExactPrices(
    bag ? bagCheckoutKey(bag) : null,
    bag?.price ?? 0,
    bag?.compare,
  );
  const market = almaBbMarket(bag?.catalogKey, visitorCountry);

  if (!bag) return <Navigate to="/" replace />;

  const priceLabel = market
    ? formatProductMarketPrice(bag.catalogKey, bag.price, market.currency)
    : exact.price;
  const compareLabel = market
    ? formatPrice(bag.compare, market.currency)
    : exact.compare ?? priceLabel;

  const { price, compare, tagline, description, highlights } = bag;
  const images = bag.images;
  const name = published?.title?.trim()
    ? whiteLabelName(bag.catalogKey, published.title.trim())
    : bagDisplayName(bag);
  const brand = bagBrand(bag);

  const faqs = [
    { q: "What materials is it made of?", a: description },
    { q: "How long does shipping take?", a: "Orders ship within 72 business hours. Standard delivery in 5–7 business days, with full tracking." },
    { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
    { q: "Is my payment secure?", a: "Yes. Payment is processed on an encrypted, PCI-compliant checkout. We never see your card details." },
  ];

  const checkout = async () => {
    setError(null);
    {
      const storeKey = bagCheckoutKey(bag);
      setLoading(true);
      trackAddToCart({ value: price, currency, contentName: name, contentId: storeKey, quantity: 1 });
      trackInitiateCheckout({ value: price, currency, numItems: 1, contentIds: [storeKey] });
      try {
        // Wait for country detection before building the checkout URL so a
        // fast tap can never fall back to the US market.
        await detectLocale();
        const locale = market ?? useLocaleStore.getState();
        const checkoutUrl = await buildConfiguredLuxuryCheckoutUrl(storeKey, 1, locale.currency, locale.country);
        if (!checkoutUrl) throw new Error("Product variant is not configured in the active checkout");
        navigateSameTab(market ? withCheckoutLocale(checkoutUrl, market.country, market.currency) : checkoutUrl);
      } catch (checkoutError) {
        console.error(checkoutError);
        setError("We couldn't open checkout. Please try again.");
        setLoading(false);
      }
      return;
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaisonHeader />

      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={images[active]} alt={name} className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div
            className={
              images.length > 4
                ? "flex gap-2 mt-2 overflow-x-auto snap-x snap-mandatory scrollbar-hide"
                : "grid grid-cols-4 gap-2 mt-2"
            }
            style={images.length > 4 ? { scrollbarWidth: "none" } : undefined}
          >
            {images.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${images.length > 4 ? "shrink-0 snap-start basis-[calc(25%-0.375rem)]" : ""} ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          {brand && <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-1.5">{brand}</p>}
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl leading-[1.05]">{name}</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">{tagline}</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · {stats ? formatCount(stats.reviews) : "2,847"} reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{compareLabel}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          {isAlmaBb && bag.gift ? (
            <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3" data-no-translate>
              <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
                <img src={lvEarrings} alt="LV Monogram Earrings" className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-1.5">
                  <Gift className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Free Gift Included</p>
                    <p className="font-serif text-base mt-0.5 leading-tight">LV Monogram Earrings</p>
                  </div>
                </div>
              </div>
            </div>
          ) : bag.gift ? (
            <p className="mt-3 rounded-lg border border-[#CFB178]/50 bg-[#CFB178]/10 px-3 py-2 text-xs font-medium text-foreground">
              + {bag.gift}
            </p>
          ) : null}

          {stats && (
            <div className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold uppercase tracking-wider text-red-600">
              Limited Stock — Only {stats.units} Units In Stock
            </div>
          )}

          <ProductPurchaseButton showBenefits
            onClick={checkout}
            disabled={!checkoutAvailable || loading}
            className="mt-3 h-auto w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Opening Checkout…" : checkoutAvailable ? "Secure Checkout" : "Unavailable"}
          </ProductPurchaseButton>
          {error && <p className="mt-2 text-center text-xs text-destructive">{error}</p>}

          {checkoutAvailable && <div className="flex items-center justify-center gap-2 mt-3">
            <img src="https://js.stripe.com/v3/fingerprinted/img/visa-729c05c240c4bdb47b03ac81d9945bfe.svg" alt="Visa" className="h-6 w-auto rounded" />
            <img src="https://js.stripe.com/v3/fingerprinted/img/mastercard-4d8844094130711885b5e41b28c9848f.svg" alt="Mastercard" className="h-6 w-auto rounded" />
            <span className="text-[11px] text-muted-foreground">We accept Visa &amp; Mastercard</span>
          </div>}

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
              <p className="text-[10px] uppercase tracking-wider">Quality Checked</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Crafted for the Everyday</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">{description}</p>
          <ul className="mt-6 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            {highlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {isAlmaBb ? <AlmaBbTestimonials /> : <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {reviews.map((r) => (
              <div key={r.name} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold" data-no-translate>{r.name}</p>
                  {r.time && <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>}
                </div>
                <p className="text-amber-500 text-xs tracking-tight mt-1">★★★★★</p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      }

      <section className="container mx-auto px-4 lg:px-8 pb-12 pt-10 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => (
          <FAQItem key={f.q} {...f} />
        ))}
      </section>

      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Panthari</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">
            Make It Yours
            <br />— {priceLabel}
          </h2>
          <ProductPurchaseButton
            onClick={checkout}
            disabled={!checkoutAvailable || loading}
            className="mt-6 h-auto w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {loading ? "Opening Checkout…" : checkoutAvailable ? "Secure Checkout" : "Unavailable"}
          </ProductPurchaseButton>
        </div>
      </section>

      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">{name}</p>
              <p className="text-xs text-muted-foreground">
                <span className="line-through mr-1.5">{compareLabel}</span>{priceLabel}
              </p>
            </div>
            <ProductPurchaseButton
              onClick={checkout}
              disabled={!checkoutAvailable || loading}
              className="h-auto flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {loading ? "Opening Checkout…" : checkoutAvailable ? "Secure Checkout" : "Unavailable"}
            </ProductPurchaseButton>
          </div>
        </div>
      )}

      <WhopBagsCarousel excludeSlug={bag.slug} />

      <MaisonFooter />
    </div>
  );
};

export default WhopBagPage;
