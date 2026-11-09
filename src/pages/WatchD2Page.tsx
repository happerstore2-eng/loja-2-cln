import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Lock, HeartPulse, BatteryFull, Moon, Activity, Mail, CreditCard, ArrowUp, Circle, CircleCheck } from "lucide-react";
import logoWhite from "@/assets/logo-white.png";
import { Button } from "@/components/ui/button";
import { useLocaleStore, currencyCountry } from "@/stores/localeStore";
import { buildConfiguredLuxuryCheckoutUrl, getActiveLuxuryConfig, configuredVariantId } from "@/lib/luxuryCheckout";
import { watchD2Offer, type WatchD2Quantity } from "@/lib/watchD2Offers";
import oximeter from "@/assets/watch-d2/oximeter.png.asset.json";
import glucoseMeter from "@/assets/watch-d2/glucose-meter.png.asset.json";
import { currencies, convertPrice, type CurrencyCode } from "@/lib/currency";
import { useShippingCountryCode } from "@/components/LocalShippingLabel";
import { navigateSameTab } from "@/lib/navigateSameTab";
import beWarned from "@/assets/watch-d2/be-warned.png.asset.json";
import black1 from "@/assets/watch-d2/black-front.jpg";
import black2 from "@/assets/watch-d2/black-side.jpg";
import black3 from "@/assets/watch-d2/black-straps.jpg";
import white1 from "@/assets/watch-d2/gold-front.jpg";
import white2 from "@/assets/watch-d2/gold-side.jpg";
import white3 from "@/assets/watch-d2/gold-straps.jpg";
import heartAttackManAsset from "@/assets/watch-d2/heart-attack-man.png.asset.json";
const storyHeartAttack = heartAttackManAsset.url;
import storyExercise from "@/assets/watch-d2/exercise.jpg";
import storySleep from "@/assets/watch-d2/sleep.jpg";
import saveYourLife from "@/assets/watch-d2/save-your-life.png.asset.json";
import reviewPhoto1 from "@/assets/watchd2-review-1.png.asset.json";
import reviewPhoto2 from "@/assets/watchd2-review-2.png.asset.json";
import reviewPhoto3 from "@/assets/watchd2-review-3.png.asset.json";
import reviewPhoto4 from "@/assets/watchd2-review-4.png.asset.json";

type ColorKey = "black" | "white";
const COLORS: { key: ColorKey; label: string; swatch: string; images: string[] }[] = [
  { key: "black", label: "Black", swatch: "#1c1c1e", images: [beWarned.url, black1, black2, black3] },
  { key: "white", label: "White", swatch: "#f2f0ec", images: [white1, white2, white3] },
];

const REVIEWS: { name: string; time: string; text: string; photo?: string }[] = [
  { name: "Robert L.", time: "2 days ago", text: "I check my blood pressure right from my wrist every morning now. The readings match the cuff at my doctor's office. Game changer.", photo: reviewPhoto3.url },
  { name: "Linda M.", time: "3 days ago", text: "Elegant enough to wear to dinner, and it tracks my sleep and heart rate all night. The white one looks gorgeous.", photo: reviewPhoto1.url },
  { name: "James P.", time: "1 week ago", text: "Battery lasts about a week for me. The ambulatory blood pressure monitoring gave me peace of mind I didn't have before.", photo: reviewPhoto2.url },
  { name: "Carol S.", time: "1 week ago", text: "Bought the black one for my husband and he never takes it off. The screen is super bright and sharp.", photo: reviewPhoto4.url },
  { name: "Daniel K.", time: "2 weeks ago", text: "Workout tracking is excellent and the airbag strap is surprisingly comfortable. Fast local delivery too." },
  { name: "Grace H.", time: "3 weeks ago", text: "Worth every cent at this price. Feels premium, light on the wrist and the health reports are really detailed." },
];

const SPECS = [
  { icon: HeartPulse, t: "Blood Pressure on Your Wrist", d: "Built-in micro pump and airbag strap for accurate measurements anytime." },
  { icon: Activity, t: "24h Health Monitoring", d: "Heart rate, SpO2, ECG analysis and ambulatory blood pressure tracking." },
  { icon: Moon, t: "Sleep & Stress Insights", d: "Understand your rest and recovery with detailed daily reports." },
  { icon: BatteryFull, t: "Up to 6 Days Battery", d: "Bright 1.82\" AMOLED display with long-lasting battery life." },
];

const faqs = [
  { q: "How does the blood pressure measurement work?", a: "A micro pump inflates an airbag inside the strap, the same principle as a traditional cuff — just on your wrist." },
  { q: "Which phones is it compatible with?", a: "It works with both iPhone and Android phones through the companion health app." },
  { q: "How long does the battery last?", a: "Up to 6 days of typical use on a single charge." },
  { q: "How is my order delivered?", a: "Your order is sent with local express shipping and full tracking. Delivery details are confirmed at checkout." },
  { q: "What is your return policy?", a: "Free 30-day returns. If you're not in love with it, send it back for a full refund." },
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

const GIFTS = [{ image: oximeter.url, name: 'Fingertip Pulse Oximeter' }, { image: glucoseMeter.url, name: 'Blood Glucose Meter' }];

const WatchD2Page = () => {
  const [color, setColor] = useState<ColorKey>("black");
  const [active, setActive] = useState(0);
  const activeColor = COLORS.find((c) => c.key === color) ?? COLORS[0];
  const IMAGES = activeColor.images;
  const [qty, setQty] = useState<WatchD2Quantity>(1);
  const offer = watchD2Offer(color, qty);
  const [availableKeys, setAvailableKeys] = useState<string[]>([]);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const localeCurrency = useLocaleStore((s) => s.currency);
  const localeCountry = useLocaleStore((s) => s.country);
  const displayCurrency: CurrencyCode = localeCurrency;

  useEffect(() => {
    let mounted = true;
    getActiveLuxuryConfig().then((config) => {
      if (mounted) setAvailableKeys(['black', 'white'].flatMap((c) => [1, 2].map((q) => watchD2Offer(c as ColorKey, q as WatchD2Quantity).productKey)).filter((key) => Boolean(configuredVariantId(config, key))));
    });
    return () => { mounted = false; };
  }, []);
  const checkoutAvailable = availableKeys.includes(offer.productKey);

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      const footer = document.getElementById("page-footer");
      if (buySection) {
        const pastBuy = buySection.getBoundingClientRect().bottom < 0;
        const footerVisible = footer ? footer.getBoundingClientRect().top < window.innerHeight : false;
        setShowStickyCta(pastBuy && !footerVisible);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const fmt = (usd: number) => {
    const info = currencies[displayCurrency];
    return `${info.symbol}${convertPrice(usd, displayCurrency).toFixed(info.decimals)}`;
  };
  const priceLabel = fmt(offer.totalUsd);
  const shippingCode = useShippingCountryCode();
  const shippingLabel = shippingCode ? `Local Express Shipping · ${shippingCode}` : "Local Express Shipping";

  const handleBuy = async () => {
    if (redirecting || !checkoutAvailable) return;
    setRedirecting(true);
    setError(null);
    try {
      const url = await buildConfiguredLuxuryCheckoutUrl(
        offer.productKey,
        offer.checkoutQuantity,
        localeCurrency,
        localeCountry ?? currencyCountry[localeCurrency],
      );
      if (!url) {
        setError("Checkout unavailable right now. Please try again later.");
        return;
      }
      navigateSameTab(url);
    } finally {
      setRedirecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="relative z-40">
      <div className="bg-campaign text-campaign-foreground border-b border-campaign-foreground/20 py-2.5 overflow-hidden">
        <div className="campaign-marquee flex text-xs font-semibold uppercase whitespace-nowrap">
          {[0, 1].map((half) => (
            <div key={half} aria-hidden={half === 1} className="flex shrink-0 items-center">
              {[0, 1, 2].map((i) => (
                <span key={i} className="flex items-center gap-6 px-3">
                  <span>Limited Stock</span>
                  <span className="opacity-40">•</span>
                  <span className="inline-flex items-center gap-1.5"><Truck className="w-3.5 h-3.5 shrink-0" />{shippingLabel}</span>
                  <span className="opacity-40">•</span>
                  <span>Get alerted before it happens</span>
                  <span className="opacity-40">•</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <header className="bg-header text-header-foreground">
        <div className="container mx-auto px-4 py-4 flex items-center justify-center">
          <a href="/" aria-label="Panthari home">
            <img src={logoWhite} alt="Panthari" className="h-8 w-auto object-contain max-w-[200px]" />
          </a>
        </div>
      </header>
      </div>

      {/* Hero / Product */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        {/* Gallery */}
        <div className="min-w-0">
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="Smartwatch D2" className="w-full h-full object-contain" fetchPriority="high" width={1024} height={1024} />
          </div>
          <div className="flex gap-2 mt-2 overflow-x-auto">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`w-20 shrink-0 aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" loading="lazy" width={1024} height={1024} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col min-w-0">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Huawei · Smartwatch</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">Smartwatch D2 · {activeColor.label}</h1>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4.9/5 · 1,284 reviews</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{fmt(offer.compareUsd)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> {shippingLabel}
          </p>

          {/* Color */}
          <div className="mt-6">
            <span className="text-xs uppercase tracking-wider">Color · {activeColor.label}</span>
            <div className="flex gap-2 mt-2">
              {COLORS.map((c) => (
                <button
                  key={c.key}
                  onClick={() => { setColor(c.key); setActive(0); }}
                  aria-label={c.label}
                  className={`w-10 h-10 rounded-full border-2 flex items-center justify-center ${color === c.key ? "border-foreground" : "border-border"}`}
                >
                  <span className="w-7 h-7 rounded-full border border-black/10" style={{ backgroundColor: c.swatch }} />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <p className="text-xs uppercase tracking-wider">Choose your offer</p>
            <div className="flex flex-col gap-3 mt-2">
              {([1, 2] as const).map((quantity) => (
                <Button key={quantity} variant="outline" aria-pressed={qty === quantity} onClick={() => { setQty(quantity); setError(null); }} className={`w-full h-auto p-4 rounded-lg flex-col items-start gap-1 whitespace-normal text-left border-2 hover:bg-offer-soft hover:text-offer-foreground ${qty === quantity ? 'border-offer bg-offer-soft text-offer-foreground' : 'border-border bg-background text-foreground'}`}>
                  <span className="w-full flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">{quantity === 2 ? '2 Smartwatches + Gifts' : '1 Smartwatch'}</span>
                    {qty === quantity ? <CircleCheck className="w-5 h-5 text-offer shrink-0" /> : <Circle className="w-5 h-5 text-muted-foreground shrink-0" />}
                  </span>
                  {quantity === 2 ? (
                    <>
                      <span className="text-xl font-semibold text-offer">{fmt(watchD2Offer(color, quantity).perUnitUsd)} each</span>
                      <span className="text-[11px] text-muted-foreground">{fmt(169)} total · 2 free gifts included</span>
                      <span className="mt-2 pt-3 border-t border-offer/20 w-full grid grid-cols-2 gap-3">
                        {GIFTS.map((gift) => (
                          <span key={gift.name} className="flex flex-col items-center gap-1 text-center min-w-0">
                            <img src={gift.image} alt={gift.name} className="w-16 h-16 object-contain shrink-0" />
                            <span className="text-xs font-medium text-foreground leading-snug">{gift.name}</span>
                            <span className="text-xs font-bold text-offer">FREE</span>
                          </span>
                        ))}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xl font-semibold">{fmt(99)}</span>
                      <span className="text-[11px] text-muted-foreground">Single smartwatch</span>
                    </>
                  )}
                </Button>
              ))}
            </div>
          </div>

          {/* CTA */}
          <ProductPurchaseButton showBenefits
            onClick={handleBuy}
            disabled={redirecting || !checkoutAvailable}
            className="bg-checkout text-checkout-foreground hover:bg-checkout/90 disabled:opacity-70 mt-3 w-full h-auto py-4 rounded-full uppercase text-xs sm:text-sm font-semibold"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Redirecting to checkout" : "Secure Checkout"}
          </ProductPurchaseButton>
          {(!checkoutAvailable || error) && <p className="text-xs text-destructive mt-2 text-center">{error ?? 'This offer is currently unavailable.'}</p>}

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Encrypted payment · SSL protected
          </div>

          {/* Trust */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase">{shippingLabel}</p>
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

      {/* Stock trigger */}
      <section className="py-6">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <div className="flex items-center justify-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Only 15 units in stock
            </div>
          </div>
        </div>
      </section>

      {/* Editorial story: copy, photo, copy, photo */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-4xl">
        {[
          { eyebrow: "Your health, on your wrist", title: "This smartwatch could save your life", text: "Heart rate, blood oxygen, glucose and blood pressure — monitored around the clock, with instant alerts the moment something is out of range.", image: saveYourLife.url, alt: "This smartwatch could save your life" },
          { eyebrow: "A watch that can save your life", title: "Yours and your loved ones'", text: "High blood pressure is a silent risk behind most heart attacks. A built-in micro pump and airbag strap measure it just like a cuff, and alert you the moment your numbers go out of range — before it becomes an emergency.", image: storyHeartAttack, alt: "A watch that can save your life and your loved ones'" },
          { eyebrow: "Your heart, watched 24/7", title: "Every beat, every day", text: "Continuous heart rate and SpO2 tracking spots irregular rhythms and unusual readings early, so you and your family get peace of mind instead of a hospital call.", image: storyExercise, alt: "Smartwatch D2 during exercise" },
          { eyebrow: "Protection that never sleeps", title: "Even while you rest", text: "Night-time heart, stress and sleep analysis keeps watching while you sleep — the hours when warning signs are most often missed.", image: storySleep, alt: "Smartwatch D2 sleep tracking" },
        ].map((story) => (
          <div key={story.title} className="mb-10 last:mb-0">
            <div className="max-w-2xl mx-auto text-center py-6 sm:py-8">
              <p className="text-[10px] uppercase text-muted-foreground">{story.eyebrow}</p>
              <h2 className="font-serif text-3xl sm:text-4xl mt-3 leading-tight">{story.title}</h2>
              <p className="text-sm sm:text-base text-muted-foreground mt-4 leading-relaxed">{story.text}</p>
            </div>
            <img src={story.image} alt={story.alt} loading="lazy" width={1024} height={768} className="w-full h-auto rounded-lg" />
          </div>
        ))}
      </section>

      {/* Reviews */}
      <section className="container mx-auto px-4 lg:px-8 py-8 max-w-3xl border-t border-border">
        <div className="text-center"><p className="text-xs uppercase text-muted-foreground">The two-smartwatch offer</p><h2 className="font-serif text-3xl mt-2">Two smartwatches. Two gifts.</h2><p className="text-sm text-muted-foreground mt-3">Get 2 Smartwatch D2 for {fmt(169)} with a complimentary fingertip pulse oximeter and blood glucose meter.</p></div>
        <div className="grid grid-cols-2 gap-4 mt-5">
          {GIFTS.map((gift) => <div key={gift.name} className="text-center"><img src={gift.image} alt={gift.name} loading="lazy" className="w-full h-36 object-contain" /><p className="text-sm font-semibold mt-2">{gift.name}</p><p className="text-xs text-checkout font-bold">FREE with the 2-smartwatch offer</p></div>)}
        </div>
      </section>
      <section id="customer-reviews" className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Reviews</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9/5 · 1,284 reviews</span>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-2xl border border-border p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-bold">{r.name}</p>
                  <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                  <span className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                </div>
                <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
                {r.photo && (
                  <div className="mt-3 rounded-xl overflow-hidden border border-border bg-secondary/40">
                    <img src={r.photo} alt={`Photo from ${r.name}`} loading="lazy" className="w-full aspect-square object-cover" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Specs */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-4xl">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">Why Smartwatch D2</p>
        <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1] text-center">Elegant outside. Smart inside.</h3>
        <div className="grid sm:grid-cols-2 gap-3 mt-8">
          {SPECS.map((s) => (
            <div key={s.t} className="bg-secondary/40 rounded-2xl p-5">
              <s.icon className="w-5 h-5 mb-2" />
              <p className="text-sm font-semibold">{s.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shipping & guarantee */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: shippingLabel, d: "Local express delivery with full tracking." },
            { icon: RotateCcw, t: "30-Day Free Returns", d: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, t: "Quality Guarantee", d: "Every unit inspected before shipping." },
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
      <section id="product-faq" className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Frequently Asked</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Final CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Panthari</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Smartwatch D2<br />— {priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Don't wait for an emergency. Get alerted before it happens — limited stock available.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            disabled={redirecting || !checkoutAvailable}
            className="bg-checkout text-checkout-foreground hover:bg-checkout/90 disabled:opacity-70 mt-6 w-full sm:w-auto h-auto px-8 py-4 rounded-full uppercase text-xs sm:text-sm font-semibold"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Redirecting to checkout" : "Secure Checkout"}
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
              <p className="text-xs font-semibold">Smartwatch D2 · {activeColor.label}</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              disabled={redirecting || !checkoutAvailable}
              className="bg-checkout text-checkout-foreground hover:bg-checkout/90 disabled:opacity-70 flex-1 sm:flex-none h-auto py-3 px-6 rounded-full uppercase text-xs font-semibold"
            >
              <Lock className="w-4 h-4" />
              {redirecting ? "Redirecting" : "Secure Checkout"}
            </ProductPurchaseButton>
          </div>
        </div>
      )}

      {/* Offer-focused ecommerce footer */}
      <footer id="page-footer" className="bg-header text-header-foreground">
        <div className="border-b border-header-foreground/15">
          <div className="container mx-auto px-5 lg:px-8 py-6 grid sm:grid-cols-3 gap-5">
            {[
              { icon: Truck, title: "Local Express Shipping", text: shippingCode ?? "" },
              { icon: RotateCcw, title: "30-Day Returns", text: "Shop with confidence" },
              { icon: Lock, title: "Secure Checkout", text: "Encrypted payment protection" },
            ].map((item) => (
              <div key={item.title} className="flex items-center gap-3">
                <item.icon className="w-5 h-5 shrink-0" />
                <div><p className="text-xs font-semibold">{item.title}</p><p className="text-[11px] text-header-foreground/60 mt-1">{item.text}</p></div>
              </div>
            ))}
          </div>
        </div>
        <div className="container mx-auto px-5 lg:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
          <div className="col-span-2 lg:col-span-1">
            <a href="#buy-section" aria-label="Back to Smartwatch D2"><img src={logoWhite} alt="Panthari" className="h-8 w-auto max-w-[200px] object-contain" /></a>
            <p className="text-sm text-header-foreground/65 leading-relaxed mt-4 max-w-xs">Smart health. Timeless style.<br />Your Smartwatch D2 offer.</p>
          </div>
          <nav aria-label="Watch product information">
            <h3 className="text-xs font-semibold uppercase mb-4">The Smartwatch Edit</h3>
            <ul className="space-y-3 text-xs text-header-foreground/65">
              <li><a href="#buy-section" className="hover:text-header-foreground">Smartwatch D2 · Shop the offer</a></li>
              <li><a href="#customer-reviews" className="hover:text-header-foreground">Customer Reviews</a></li>
              <li><a href="#product-faq" className="hover:text-header-foreground">Frequently Asked Questions</a></li>
            </ul>
          </nav>
          <nav aria-label="Customer care policies">
            <h3 className="text-xs font-semibold uppercase mb-4">Customer Care</h3>
            <ul className="space-y-3 text-xs text-header-foreground/65">
              <li><a href="/track" className="hover:text-header-foreground">Track Your Order</a></li>
              <li><a href="/policies/shipping" className="hover:text-header-foreground">Shipping & Delivery</a></li>
              <li><a href="/policies/returns" className="hover:text-header-foreground">Returns & Refunds</a></li>
              <li><a href="/policies/privacy" className="hover:text-header-foreground">Privacy Policy</a></li>
              <li><a href="/policies/terms" className="hover:text-header-foreground">Terms of Service</a></li>
            </ul>
          </nav>
          <div className="col-span-2 lg:col-span-1 min-w-0">
            <h3 className="text-xs font-semibold uppercase mb-4">We're Here to Help</h3>
            <a href="mailto:support@pantharisports.com" className="inline-flex items-start gap-2 text-xs text-header-foreground/65 hover:text-header-foreground break-all"><Mail className="w-4 h-4 shrink-0" />support@pantharisports.com</a>
            <p className="text-xs text-header-foreground/65 mt-3 leading-relaxed">Monday–Friday<br />9:00 AM–5:00 PM (ET)</p>
          </div>
        </div>
        <div className="border-t border-header-foreground/15">
          <div className="container mx-auto px-5 lg:px-8 py-5 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-xs text-header-foreground/65"><CreditCard className="w-4 h-4" /><span>Visa · Mastercard</span></div>
            <div className="flex items-center gap-1.5 text-[11px] text-header-foreground/65"><Lock className="w-3.5 h-3.5" />SSL encrypted checkout</div>
            <a href="#buy-section" className="inline-flex items-center gap-1.5 text-xs hover:underline">Back to top <ArrowUp className="w-3.5 h-3.5" /></a>
          </div>
        </div>
        <div className="border-t border-header-foreground/15">
          <div className="container mx-auto px-5 lg:px-8 py-5 space-y-2 text-[10px] leading-relaxed text-header-foreground/50">
            <p>© {new Date().getFullYear()} Panthari. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default WatchD2Page;
