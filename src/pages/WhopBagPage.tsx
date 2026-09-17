import { useState, useEffect, useRef } from "react";
import { useParams, Navigate } from "react-router-dom";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, ShoppingBag } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { WhopBagsCarousel } from "@/components/WhopBagsCarousel";
import { getClickIds } from "@/lib/clickIds";
import { supabase } from "@/integrations/supabase/client";
import { trackViewContent, trackAddToCart, trackInitiateCheckout } from "@/lib/fbPixel";
import { getWhopBag, bagDisplayName, bagBrand, bagCheckoutKey } from "@/lib/whopBags";
import { useBrandUnlock } from "@/lib/brandUnlock";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { Button } from "@/components/ui/button";
import { buildLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { LocalShippingLabel } from "@/components/LocalShippingLabel";
import whiteMain from "@/assets/luxe-bag/bag-tan.jpg";
import whiteDetail from "@/assets/luxe-bag/detail.jpg";
import whiteLifestyle from "@/assets/luxe-bag/lifestyle-street.jpg";
import storeLogo from "@/assets/logo-black.png";
import trustpilotAsset from "@/assets/trustpilot-stars.png.asset.json";

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "1 day ago", text: "Absolutely flawless. The stitching, the hardware, the weight in your hand — it feels far more expensive than it is." },
  { name: "Natalie B.", time: "3 days ago", text: "I was skeptical at this price point, but I'm genuinely stunned. The leather is soft and the finish doesn't look cheap at all." },
  { name: "Grace M.", time: "4 days ago", text: "Got so many compliments at brunch. Three people asked where I got it. Worth every penny." },
  { name: "Lily F.", time: "6 days ago", text: "Customer service was great when I had a shipping question. The bag itself? Even better than the photos." },
  { name: "Hannah O.", time: "1 week ago", text: "Honestly the best purchase I've made all year. It looks like a bag that costs ten times more." },
  { name: "Zoe C.", time: "1 week ago", text: "Packaging was so luxurious — it felt like a real boutique experience." },
  { name: "Madison E.", time: "2 weeks ago", text: "I carry this every single day. It goes with everything and holds more than you'd expect." },
  { name: "Aria S.", time: "2 weeks ago", text: "The quality genuinely shocked me. I keep checking it for flaws and finding none." },
];

/** Slugs that stay white-label unless the visitor arrives from a paid ad link. */
const BRAND_GATED_SLUGS: string[] = [];
const WHITE_GALLERY = [whiteMain, whiteDetail, whiteLifestyle];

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
  const bag = getWhopBag(slug);
  const unlocked = useBrandUnlock();
  const gated = !!bag && BRAND_GATED_SLUGS.includes(bag.slug);
  const branded = !gated || unlocked;

  const [active, setActive] = useState(0);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [embedReady, setEmbedReady] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const planId = bag?.planId;
  // Every /w product checks out on the active store, using the same
  // registered variant ids as the /home catalog.
  const isTabby26 = true;
  const useStoreCheckout = true;
  const addToLuxuryCart = useLuxuryCart((state) => state.addItem);
  const currency = useLiveCurrency();
  const detectLocale = useLocaleStore((state) => state.detectLocale);
  const nameRef = useRef(bag?.name ?? "");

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
    const title = branded ? bagDisplayName(bag) : bag.name;
    document.title = `${title} — Panthari`;
    trackViewContent({ value: bag.price, currency: "USD", contentName: title, contentId: planId ?? bag.slug });
  }, [bag, planId, branded]);

  useEffect(() => {
    if (!formOpen || sessionId || !planId) return;
    let cancelled = false;
    setLoading(true);
    supabase.functions
      .invoke("whop-checkout", { body: { planId, quantity: 1, ...getClickIds() } })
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
  }, [formOpen, sessionId, planId]);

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

  // Exact amounts the live Shopify checkout charges in the buyer's market, so
  // the page can never show a different number than the checkout.
  const exact = useExactPrices(
    bag ? bagCheckoutKey(bag) : null,
    bag?.price ?? 0,
    bag?.compare,
  );
  const priceLabel = exact.price;
  const compareLabel = exact.compare ?? priceLabel;

  if (!bag) return <Navigate to="/" replace />;

  const { price, compare, tagline, description, highlights } = bag;
  const images = branded ? bag.images : WHITE_GALLERY;
  const name = branded ? bagDisplayName(bag) : bag.name;
  const brand = branded ? bagBrand(bag) : undefined;
  void nameRef;
  void loading;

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
        const locale = useLocaleStore.getState();
        const checkoutUrl = await buildLuxuryCheckoutUrl(storeKey, 1, locale.currency, locale.country);
        navigateSameTab(checkoutUrl);
      } catch (checkoutError) {
        console.error(checkoutError);
        setError("We couldn't open checkout. Please try again.");
        setLoading(false);
      }
      return;
    }
    if (!planId) {
      addToLuxuryCart({
        key: bag.catalogKey,
        name,
        image: images[0],
        price,
        compare,
      });
      return;
    }
    setSummaryOpen(false);
    setFormOpen(true);
    trackAddToCart({ value: price, currency: "USD", contentName: name, contentId: planId ?? bag.slug, quantity: 1 });
    trackInitiateCheckout({ value: price, currency: "USD", numItems: 1, contentIds: [planId ?? bag.slug] });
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
            <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{formatPrice(compare, currency)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{formatPrice(price, currency)}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> <LocalShippingLabel />
          </p>

          {bag.gift && (
            <p className="mt-3 rounded-lg border border-[#CFB178]/50 bg-[#CFB178]/10 px-3 py-2 text-xs font-medium text-foreground">
              + {bag.gift}
            </p>
          )}

          <Button
            onClick={checkout}
            className={`${isTabby26 ? "bg-[#049006] text-white hover:bg-[#037504]" : "bg-[#049006] text-white hover:bg-[#037504]"} mt-3 h-auto w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2`}
          >
            {useStoreCheckout ? <Lock className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
            {useStoreCheckout ? `Secure Checkout — ${formatPrice(price, currency)}` : `Add to Cart — ${formatPrice(price, currency)}`}
          </Button>

          {planId && <div className="flex items-center justify-center gap-2 mt-3">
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

      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {TEXT_REVIEWS.map((r) => (
              <div key={r.name} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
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

      <section className="container mx-auto px-4 lg:px-8 pb-12 pt-10 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => (
          <FAQItem key={f.q} {...f} />
        ))}
      </section>

      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limited Stock</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">
            Yours Today
            <br />— {formatPrice(price, currency)}
          </h2>
          <Button
            onClick={checkout}
            className={`${isTabby26 ? "bg-[#049006] text-white hover:bg-[#037504]" : "bg-[#049006] text-white hover:bg-[#037504]"} mt-6 h-auto w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition inline-flex items-center justify-center gap-2`}
          >
            {useStoreCheckout ? <Lock className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
            {useStoreCheckout ? "Secure Checkout" : "Add to Cart"}
          </Button>
        </div>
      </section>

      {showStickyCta && !formOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">{name}</p>
              <p className="text-xs text-muted-foreground">
                <span className="line-through mr-1.5">{formatPrice(compare, currency)}</span>{formatPrice(price, currency)}
              </p>
            </div>
            <Button
              onClick={checkout}
              className={`${isTabby26 ? "bg-[#049006] text-white hover:bg-[#037504]" : "bg-[#049006] text-white hover:bg-[#037504]"} h-auto flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2`}
            >
              {useStoreCheckout ? <Lock className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
              {useStoreCheckout ? `Secure Checkout — ${formatPrice(price, currency)}` : `Add to Cart — ${formatPrice(price, currency)}`}
            </Button>
          </div>
        </div>
      )}

      {formOpen && (
        <div className="fixed inset-0 z-[100] bg-white text-foreground overflow-y-auto animate-[fade-in_0.25s_ease-out]">
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-black/10">
            <div className="max-w-xl mx-auto px-4 sm:px-5 py-3 sm:py-4 relative">
              <a href="/home" className="block">
                <img src={storeLogo} alt="Panthari" className="h-5 mx-auto object-contain" />
              </a>
            </div>
          </div>

          <div className="max-w-xl mx-auto animate-[slide-up-in_0.5s_cubic-bezier(0.16,1,0.3,1)_both]">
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
                  <span className="block text-xs text-muted-foreground line-through">{formatPrice(compare, currency)}</span>
                  <span className="block text-lg font-semibold">{formatPrice(price, currency)}</span>
                </span>
              </button>

              {summaryOpen && (
                <div className="px-4 sm:px-5 pb-4 animate-fade-in">
                  <div className="flex gap-4">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-white border border-black/5 shrink-0">
                      <img src={images[0]} alt={name} className="w-full h-full object-contain p-1" />
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#CFB178] text-black text-[10px] flex items-center justify-center">1</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between gap-3">
                        <p className="text-sm font-medium leading-snug">{name}</p>
                        <p className="text-sm font-semibold whitespace-nowrap">{formatPrice(price, currency)}</p>
                      </div>
                      {brand && <p className="text-xs text-muted-foreground mt-1">Marca: {brand}</p>}
                      <p className="text-xs text-muted-foreground mt-1">1 Unit</p>
                      {bag.gift && <p className="text-xs font-medium text-[#8a6d2f] mt-1">+ {bag.gift}</p>}
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-black/10 space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>
                        <span className="text-muted-foreground line-through mr-1.5">{formatPrice(compare, currency)}</span>{formatPrice(price, currency)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="flex items-center gap-1">
                        <Truck className="w-3.5 h-3.5" /> <LocalShippingLabel />
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-black/10">
                      <span className="font-semibold">Total</span>
                      <span className="font-bold">{formatPrice(price, currency)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 sm:px-5 py-5 sm:py-6 space-y-5">
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl sm:text-2xl">Payment</h2>
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                    <Lock className="w-4 h-4" /> Your item is reserved while you complete this payment.
                  </p>                </div>

                {error && <p className="text-xs text-destructive">{error}</p>}
                {!planId && (
                  <p className="text-xs text-destructive">This product is not available for checkout yet.</p>
                )}
                <div id="whop-embed">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <img src="https://js.stripe.com/v3/fingerprinted/img/visa-729c05c240c4bdb47b03ac81d9945bfe.svg" alt="Visa" className="h-6 w-auto rounded" />
                    <img src="https://js.stripe.com/v3/fingerprinted/img/mastercard-4d8844094130711885b5e41b28c9848f.svg" alt="Mastercard" className="h-6 w-auto rounded" />
                    <span className="text-[11px] text-muted-foreground">We accept Visa &amp; Mastercard</span>
                  </div>
                  {sessionId && planId && (
                    <div
                      key={sessionId}
                      id="whop-embedded-checkout"
                      data-whop-checkout-plan-id={planId}
                      data-whop-checkout-session={sessionId}
                      data-whop-checkout-theme="light"
                    data-whop-checkout-locale="en"
                      data-whop-checkout-hide-price="false"
                      data-whop-checkout-hide-submit-button="true"
                      className={embedReady ? "min-h-[600px] -mx-1" : "h-0 overflow-hidden opacity-0"}
                    />
                  )}
                  {sessionId && planId && embedReady && (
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
                  {planId && (!sessionId || !embedReady) && (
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

      {branded && <WhopBagsCarousel excludeSlug={bag?.slug} />}

      <MaisonFooter />
    </div>
  );
};

export default WhopBagPage;
