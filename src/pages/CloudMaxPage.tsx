import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight as ChevronR, Flame, Gift, Package, ShoppingBag, Star, Timer, Zap } from "lucide-react";
import { LowStockBadge } from "@/components/LowStockBadge";
import logoBlack from "@/assets/logo-black.png";
import rev1 from "@/assets/cloudmax-uk/reviews/rev-1.png.asset.json";
import rev2 from "@/assets/cloudmax-uk/reviews/rev-2.png.asset.json";
import rev3 from "@/assets/cloudmax-uk/reviews/rev-3.png.asset.json";
import rev4 from "@/assets/cloudmax-uk/reviews/rev-4.png.asset.json";
import offerBanner from "@/assets/cloudmax-uk/two-pairs-offer.jpg.asset.json";
import { CLOUDMAX_BOGO_PRICE, CLOUDMAX_BOGO_VALUE, CLOUDMAX_UK_SIZES } from "@/lib/cloudMaxOffer";
import { CLOUDMAX_COLOR_MEDIA, CLOUDMAX_STORY_IMAGES, type CloudMaxColorMedia } from "@/lib/cloudMaxColors";
import { CloudMaxCartDrawer, fmtGbp as fmt } from "@/components/cloudmax/CloudMaxCartDrawer";
import { useCloudMaxCart } from "@/stores/cloudMaxCartStore";

const DISCOUNT = Math.round(((CLOUDMAX_BOGO_VALUE - CLOUDMAX_BOGO_PRICE) / CLOUDMAX_BOGO_VALUE) * 100);

/* Minimal landing header — logo plus the Cloud-only cart */
const LandingHeader = () => {
  const count = useCloudMaxCart((s) => s.lines.reduce((n, l) => n + l.quantity, 0));
  const setOpen = useCloudMaxCart((s) => s.setOpen);
  return (
    <header className="relative z-40 border-b border-border bg-background text-foreground">
      <div className="container relative mx-auto flex h-16 items-center justify-center px-4 lg:px-8">
        <img src={logoBlack} alt="Panthari" className="h-8 w-auto max-w-[200px] object-contain lg:h-10" />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open cart" className="absolute right-4 flex h-10 w-10 items-center justify-center rounded-full hover:bg-secondary lg:right-8">
          <ShoppingBag className="h-5 w-5" />
          {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-checkout-soft px-1 text-[10px] font-extrabold text-checkout-soft-foreground">{count}</span>}
        </button>
      </div>
    </header>
  );
};

const LandingFooter = () => (
  <footer className="mt-10 bg-neutral-950 text-neutral-300">
    {/* Trust strip */}
    <div className="border-b border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-y-5 py-6">
        {[
          { t: "UK Express Shipping", d: "Dispatched locally from London." },
          { t: "30-Day Returns", d: "Free exchange or refund." },
          { t: "2-Year Warranty", d: "Quality guaranteed." },
          { t: "Secure Checkout", d: "256-bit SSL encryption." },
        ].map((i) => (
          <div key={i.t} className="px-2 md:px-4">
            <p className="text-[11px] uppercase tracking-[0.15em] font-semibold text-white">{i.t}</p>
            <p className="text-[10px] text-neutral-400 mt-0.5">{i.d}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Newsletter */}
    <div className="border-b border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-8 grid md:grid-cols-2 gap-5 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-500 mb-2">Newsletter</p>
          <h3 className="text-xl text-white font-bold">Get early access to drops & offers.</h3>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="flex border-b border-white/30 pb-2">
          <input type="email" placeholder="Your email address" className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 outline-none py-2" />
          <button className="text-[11px] uppercase tracking-[0.25em] text-white hover:opacity-70">Subscribe →</button>
        </form>
      </div>
    </div>

    {/* Columns */}
    <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
      <div className="col-span-2 md:col-span-1">
        <img src={logoBlack} alt="Panthari" className="h-8 w-auto object-contain invert brightness-0" style={{ filter: "brightness(0) invert(1)" }} />
        <p className="text-xs text-neutral-400 mt-4 leading-relaxed">
          Everyday performance trainers, engineered for all-day comfort. Shipped locally across the UK.
        </p>
      </div>
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-3">Customer Care</h4>
        <ul className="space-y-2 text-xs text-neutral-400">
          <li><a href="mailto:support@panthari-oficial.com" className="hover:text-white">support@panthari-oficial.com</a></li>
          <li>Mon–Fri · 9am–6pm GMT</li>
          <li>Reply within 24 hours</li>
        </ul>
      </div>
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-3">Shopping</h4>
        <ul className="space-y-2 text-xs text-neutral-400">
          <li>Shipping &amp; Delivery</li>
          <li>Returns &amp; Exchanges</li>
          <li>Size Guide (UK)</li>
          <li>Payment Methods</li>
        </ul>
      </div>
      <div>
        <h4 className="text-[10px] uppercase tracking-[0.3em] text-white mb-3">We Accept</h4>
        <div className="flex flex-wrap gap-1.5">
          {[
            { l: "VISA", bg: "#1a1f71", fg: "#fff" },
            { l: "MC", bg: "#ffffff", fg: "#000" },
            { l: "AMEX", bg: "#006fcf", fg: "#fff" },
            { l: "PayPal", bg: "#003087", fg: "#fff" },
            { l: " Pay", bg: "#000000", fg: "#fff" },
            { l: "G Pay", bg: "#ffffff", fg: "#5f6368" },
          ].map((p) => (
            <div key={p.l} className="h-7 min-w-[44px] px-2 rounded-md flex items-center justify-center text-[10px] font-bold tracking-wider" style={{ background: p.bg, color: p.fg }}>
              {p.l}
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="border-t border-white/10">
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-5 text-center">
        <p className="text-[10px] tracking-[0.2em] uppercase text-neutral-500">© {new Date().getFullYear()} Panthari. All rights reserved.</p>
      </div>
    </div>
  </footer>
);




const useCountdown = () => {
  const [time, setTime] = useState({ h: 3, m: 14, s: 52 });
  useEffect(() => {
    const timer = setInterval(() => {
      setTime((prev) => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) return { h: 3, m: 14, s: 52 };
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

/* Card photo slider — arrows, dots and swipe, like the Nike Mind collection */
const CardCarousel = ({ images, title }: { images: readonly string[]; title: string }) => {
  const [current, setCurrent] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const go = (step: number) => setCurrent((c) => (c + step + images.length) % images.length);
  return (
    <div
      className="relative h-full w-full"
      onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX === null) return;
        const dx = e.changedTouches[0].clientX - touchX;
        setTouchX(null);
        if (Math.abs(dx) > 35) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="h-full w-full overflow-hidden">
        <div className="flex h-full transition-transform duration-300 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={img} src={img} alt={`${title} - ${i + 1}`} className="h-full w-full flex-shrink-0 object-contain p-2 sm:p-4" loading={i === 0 ? "eager" : "lazy"} draggable={false} />
          ))}
        </div>
      </div>
      <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-1.5 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow sm:h-9 sm:w-9">
        <ChevronLeft className="h-4 w-4" />
      </button>
      <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-1.5 top-1/2 z-10 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 shadow sm:h-9 sm:w-9">
        <ChevronR className="h-4 w-4" />
      </button>
      <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1 rounded-full bg-background/80 px-2 py-1 backdrop-blur-sm">
        {images.map((img, i) => (
          <button key={img} type="button" aria-label={`Photo ${i + 1}`} onClick={() => setCurrent(i)} className={`h-1.5 w-1.5 rounded-full transition-all ${current === i ? "scale-110 bg-foreground" : "bg-foreground/25"}`} />
        ))}
      </div>
    </div>
  );
};

const CollectionCard = ({ color }: { color: CloudMaxColorMedia }) => {
  const add = useCloudMaxCart((s) => s.add);
  const [size, setSize] = useState("");
  const [error, setError] = useState(false);
  const title = `${color.model} · ${color.name}`;
  const addToCart = () => {
    if (!size) { setError(true); return; }
    add(color.id, size);
  };
  return (
    <div id={`cloudmax-${color.id}`} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_50px_rgba(0,0,0,0.05)] sm:rounded-3xl">
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <CardCarousel images={color.images} title={title} />
        <span className="absolute left-2 top-2 z-20 rounded-full bg-foreground px-2 py-1 text-[10px] font-bold text-background shadow-lg sm:left-4 sm:top-4 sm:px-3 sm:text-[12px]" data-no-translate>{DISCOUNT}% OFF</span>
        <span className="absolute right-2 top-2 z-20 animate-pulse rounded-full bg-destructive px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-destructive-foreground shadow-lg sm:right-4 sm:top-4 sm:px-3 sm:py-1 sm:text-[11px]">{color.badge}</span>
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:gap-2.5 sm:p-5">
        <a href="#reviews" className="flex w-fit items-center gap-1 text-[10px] font-medium text-muted-foreground hover:text-foreground sm:text-sm">
          <Star className="h-3 w-3 fill-amber-500 text-amber-500 sm:h-3.5 sm:w-3.5" /> <span>4.9 · Reviews</span>
        </a>
        <h3 className="text-[13px] font-extrabold leading-tight sm:text-[20px]" data-no-translate>{title}</h3>
        <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5" data-no-translate>
          <span className="text-[17px] font-extrabold leading-none sm:text-[26px]">{fmt(CLOUDMAX_BOGO_PRICE)}</span>
          <span className="text-[11px] font-medium text-muted-foreground line-through sm:text-[16px]">{fmt(CLOUDMAX_BOGO_VALUE)}</span>
        </div>
        <div className="flex w-fit items-center gap-1 rounded-full bg-checkout-soft/10 px-2 py-1 text-[9px] font-bold text-checkout-soft sm:px-3 sm:text-[11px]">
          <Gift className="h-3 w-3" /> 2nd pair FREE
        </div>
        <div className="mt-auto space-y-2 pt-1.5">
          <div>
            <label htmlFor={`size-${color.id}`} className="mb-1 block text-[11px] font-bold tracking-wide sm:text-[13px]">Choose your size</label>
            <div className="relative">
              <select
                id={`size-${color.id}`}
                value={size}
                onChange={(e) => { setSize(e.target.value); setError(false); }}
                className={`h-[40px] w-full cursor-pointer appearance-none rounded-xl border bg-background px-3 pr-8 text-[12px] font-bold focus:border-foreground focus:outline-none sm:h-[50px] sm:rounded-2xl sm:px-4 sm:text-[15px] ${error ? "border-destructive" : "border-border"}`}
              >
                <option value="" disabled>Select size</option>
                {CLOUDMAX_UK_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            {error && <p role="status" className="mt-1 text-[10px] font-semibold text-destructive sm:text-xs">Please choose a size</p>}
          </div>
          <ProductPurchaseButton
            onClick={addToCart}
            className="flex h-[40px] w-full items-center justify-center gap-1.5 rounded-xl text-[12px] font-bold tracking-wide transition-all hover:-translate-y-0.5 sm:h-[52px] sm:rounded-2xl sm:text-[15px]"
          >
            <Zap className="h-3.5 w-3.5" /> Add To Cart
          </ProductPurchaseButton>
          <LowStockBadge productKey={`cloudmax-uk-${color.id}`} />
        </div>
      </div>
    </div>
  );
};

const REVIEWS = [
  { img: rev1.url, name: "James W.", location: "Manchester, UK", text: "Only found this price here — everywhere else they're way more. Ordered on Monday, arrived in Manchester on Wednesday. Fit is true to size." },
  { img: rev2.url, name: "Emily R.", location: "Leeds, UK", text: "This promo is a one-off, I couldn't find the same deal anywhere. Delivery to Leeds took two days and the box came perfect." },
  { img: rev3.url, name: "Chloe B.", location: "Birmingham, UK", text: "Bought two pairs because of the offer. Only site with this price and it landed in Birmingham really quickly. Super light on the foot." },
  { img: rev4.url, name: "Daniel K.", location: "London, UK", text: "Best price I've seen for these. Shipped from the UK so it got to London in 48 hours. Wearing them daily now." },
];

const STORY = [
  { img: CLOUDMAX_STORY_IMAGES.white1, kicker: "The cloud sole", title: "Cushioning you feel from the very first step", text: "Hollow cloud pods run the length of the sole. They compress softly as your foot lands and spring back as you push off, taking the sting out of hard pavements, long commutes and full days on your feet.", points: ["Hollow-pod cushioning", "Soft landing, lively push-off", "Feather-light on the foot"] },
  { img: CLOUDMAX_STORY_IMAGES.bw3, kicker: "Grip & flex", title: "A sole that moves the way you do", text: "The segmented outsole bends naturally with every stride, while the rubber contact points give you confident grip on station floors, city streets and gym mats alike.", points: ["Flexes with your foot", "Rubber grip pads", "Built for the city"] },
  { img: CLOUDMAX_STORY_IMAGES.pink1, kicker: "Breathable upper", title: "Cool, airy and easy to wear all day", text: "An engineered mesh upper lets air circulate so your feet stay fresh, and the secure lacing holds everything in place without pressure points across the top of the foot.", points: ["Breathable engineered mesh", "Roomy, comfortable toe box", "Keeps its shape wash after wash"] },
  { img: CLOUDMAX_STORY_IMAGES.black5, kicker: "Locked-in heel", title: "Support right where you need it", text: "A cushioned collar and structured heel keep your foot steady inside the shoe — no rubbing, no slipping — whether it's 2,000 steps or 20,000.", points: ["Padded collar", "Structured heel counter", "Regular, true-to-size fit"] },
  { img: CLOUDMAX_STORY_IMAGES.bw6, kicker: "Buy 1 Get 1 Free", title: "Two pairs. One price.", text: `Add your first pair, then add a second pair in any colour and any size — it's free. One for everyday, one for the gym — or one to share. Both pairs arrive together for just ${fmt(CLOUDMAX_BOGO_PRICE)}.`, points: ["Mix any two colours", "Different sizes allowed", "Shipped in one order"] },
];

const scrollToShop = () => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });

const CloudMaxPage = () => {
  const countdown = useCountdown();
  const pairs = useCloudMaxCart((s) => s.lines.reduce((n, l) => n + l.quantity, 0));
  const setOpen = useCloudMaxCart((s) => s.setOpen);
  const [showFloating, setShowFloating] = useState(false);
  useEffect(() => {
    const onScroll = () => setShowFloating(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Urgency banner */}
      <div className="bg-foreground px-4 py-2.5 text-center text-background">
        <p className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
          <Timer className="h-3.5 w-3.5" />
          <span>Buy 1 Get 1 Free ends in: <span data-no-translate>{String(countdown.h).padStart(2, "0")}:{String(countdown.m).padStart(2, "0")}:{String(countdown.s).padStart(2, "0")}</span></span>
          <span className="mx-1">·</span>
          <span>UK stock running low</span>
        </p>
      </div>
      <LandingHeader />

      <main className="mx-auto max-w-[1280px] px-3 sm:px-4 lg:px-8">
        {/* Collection hero */}
        <section className="grid items-center gap-4 pt-4 sm:pt-8 md:grid-cols-2 md:gap-10">
          <div className="overflow-hidden rounded-3xl bg-secondary">
            <img src={offerBanner.url} alt="2 pairs for the price of 1" className="aspect-[2/1] w-full object-cover object-center sm:aspect-[5/2] md:aspect-[4/3]" />
          </div>
          <div className="flex flex-col items-center gap-2.5 text-center md:items-start md:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-[10px] font-bold uppercase tracking-wider sm:text-xs">🔥 The Collection</span>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl" data-no-translate>On Cloud 6 &amp; Cloudtilt</h1>
            <p className="max-w-md text-sm text-muted-foreground sm:text-base">Buy 1 Get 1 Free — add any two pairs to your cart and the second one is on us. Mix colours and sizes.</p>
            <div className="flex flex-wrap items-baseline justify-center gap-2 md:justify-start" data-no-translate>
              <span className="text-3xl font-extrabold">{fmt(CLOUDMAX_BOGO_PRICE)}</span>
              <span className="text-base text-muted-foreground line-through">{fmt(CLOUDMAX_BOGO_VALUE)}</span>
              <span className="rounded-full bg-destructive px-2 py-0.5 text-[11px] font-bold text-destructive-foreground">-{DISCOUNT}%</span>
            </div>
            <p className="text-xs font-semibold text-muted-foreground">2 pairs · {fmt(CLOUDMAX_BOGO_PRICE / 2)} per pair</p>
            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-secondary px-3 py-2 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5 flex-shrink-0 text-destructive" /> Only a few pairs left in each size at the promo price.
            </div>
            <button type="button" onClick={scrollToShop} className="mt-1 inline-flex h-[50px] items-center gap-2 rounded-full bg-foreground px-8 text-[15px] font-bold text-background shadow-[0_16px_35px_rgba(0,0,0,0.16)] transition-all hover:-translate-y-0.5">
              Shop the Collection <ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Collection grid */}
        <section id="shop" className="scroll-mt-4 pt-8 sm:pt-12">
          <div className="mb-4 flex flex-col items-center gap-1.5 text-center sm:mb-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-destructive">{CLOUDMAX_COLOR_MEDIA.length} Colourways · 2nd pair free</span>
            <h2 className="text-xl font-extrabold tracking-tight sm:text-4xl">Choose Your Pairs</h2>
          </div>
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {CLOUDMAX_COLOR_MEDIA.map((c) => <CollectionCard key={c.id} color={c} />)}
          </div>
        </section>

        {/* Customer testimonials — straight after the collection */}
        <section id="reviews" className="scroll-mt-4 py-10">
          <div className="mb-6 text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-destructive">Real Customers</span>
            <h2 className="mt-1 text-2xl font-extrabold">Loved by thousands</h2>
            <div className="mt-2 flex items-center justify-center gap-1">
              {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-amber-500 text-amber-500" />)}
              <span className="ml-2 text-xs text-muted-foreground">4.9 · 12,847 reviews</span>
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {REVIEWS.map((t) => (
              <div key={t.name} className="overflow-hidden rounded-2xl border border-border bg-card">
                <img src={t.img} alt={`Customer photo from ${t.name}`} width={512} height={512} loading="lazy" className="aspect-square w-full object-cover" />
                <div className="p-3">
                  <div className="mb-1.5 flex items-center gap-0.5">
                    {[...Array(5)].map((_, j) => <Star key={j} className="h-3 w-3 fill-amber-500 text-amber-500" />)}
                  </div>
                  <p className="mb-2 text-[12px] leading-relaxed sm:text-sm">"{t.text}"</p>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div>
                      <div className="text-[12px] font-bold" data-no-translate>{t.name}</div>
                      <div className="text-[10px] text-muted-foreground" data-no-translate>{t.location}</div>
                    </div>
                    <span className="rounded-full bg-checkout-soft/10 px-2 py-0.5 text-[9px] font-bold text-checkout-soft">✓ VERIFIED</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Social proof bar */}
        <div className="flex items-center justify-center gap-6 border-y border-border py-5 text-center">
          {[
            { num: "30,000+", label: "Happy Feet" },
            { num: "4.9★", label: "Avg Rating" },
            { num: "98%", label: "Would Recommend" },
            { num: "12hrs", label: "All-Day Comfort" },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-lg font-extrabold">{s.num}</p>
              <p className="text-[10px] font-medium text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Product story — alternating photo and text */}
        <section className="py-10">
          <div className="mb-8 text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-destructive">Why you'll love it</span>
            <h2 className="mt-1 text-2xl font-extrabold">Made for long days on your feet</h2>
            <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              A lightweight everyday trainer that works for the commute, the gym and the weekend — now two pairs for the price of one.
            </p>
          </div>
          <div className="space-y-10 md:space-y-14">
            {STORY.map((b, i) => (
              <div key={b.title} className="grid items-center gap-5 md:grid-cols-2 md:gap-10">
                <div className={`overflow-hidden rounded-3xl bg-secondary ${i % 2 === 1 ? "md:order-2" : ""}`}>
                  <img src={b.img} alt={b.title} loading="lazy" className="aspect-[4/3] w-full object-contain p-6" />
                </div>
                <div className={i % 2 === 1 ? "md:order-1" : ""}>
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-destructive">{b.kicker}</span>
                  <h3 className="mt-1 text-xl font-extrabold leading-tight sm:text-2xl">{b.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{b.text}</p>
                  <ul className="mt-4 space-y-2">
                    {b.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2 text-sm font-semibold">
                        <Check className="h-4 w-4 flex-shrink-0 text-checkout-soft" /> {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How the offer works */}
        <section className="border-t border-border py-10">
          <div className="mb-6 text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-destructive">Simple as 1, 2, 3</span>
            <h2 className="mt-1 text-2xl font-extrabold">How Buy 1 Get 1 Free works</h2>
          </div>
          <div className="mx-auto grid max-w-3xl gap-3 sm:grid-cols-3">
            {[
              { n: "1", t: "Add your first pair", d: "Pick a colour and UK size, then tap Add To Cart." },
              { n: "2", t: "Add your free pair", d: "Any colour, any size — the second pair is on us." },
              { n: "3", t: `Pay ${fmt(CLOUDMAX_BOGO_PRICE)}`, d: "Both pairs ship together across the UK." },
            ].map((s) => (
              <div key={s.n} className="flex items-start gap-3 rounded-2xl bg-secondary p-4">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-extrabold text-background">{s.n}</span>
                <div>
                  <p className="text-sm font-bold">{s.t}</p>
                  <p className="text-[12px] text-muted-foreground">{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

          {/* Comparison table */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-destructive uppercase tracking-[0.2em]">COMPARISON</span>
              <h2 className="text-2xl font-extrabold mt-1">On Cloud 6 vs The Competition</h2>
            </div>
            <div className="max-w-md mx-auto rounded-2xl border border-border overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-foreground text-background">
                    <th className="text-left p-3 font-bold text-xs">Feature</th>
                    <th className="p-3 font-bold text-xs">On Cloud 6</th>
                    <th className="p-3 font-bold text-xs text-background/70">Others</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["Cloud Foam Sole", true, "Basic"],
                    ["Memory Insole", true, "Standard"],
                    ["All-Day Comfort", "12hrs+", "4-6hrs"],
                    ["UK Express Shipping", true, false],
                    ["Buy 1 Get 1 Free", true, false],
                    ["Price", `${fmt(CLOUDMAX_BOGO_PRICE)} · 2 pairs`, "£200+"],
                    ["30-Day Guarantee", true, false],
                  ].map(([label, us, them], i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-secondary/50" : ""}>
                      <td className="p-3 text-xs font-medium">{label as string}</td>
                      <td className="p-3 text-center">
                        {us === true ? <Check className="w-4 h-4 text-green-500 mx-auto" /> : <span className="text-xs font-bold">{us as string}</span>}
                      </td>
                      <td className="p-3 text-center text-muted-foreground">
                        {them === false ? <span className="text-red-400 text-xs">✕</span> : <span className="text-xs">{them as string}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-10 border-t border-border">
            <div className="text-center mb-6">
              <span className="text-[11px] font-bold text-destructive uppercase tracking-[0.2em]">FAQ</span>
              <h2 className="text-2xl font-extrabold mt-1">Frequently Asked Questions</h2>
            </div>
            <div className="max-w-lg mx-auto space-y-3">
              {[
                { q: "What makes On Cloud 6 so comfortable?", a: "On Cloud 6 combines a hollow-pod cloud foam sole, memory foam insole and breathable engineered knit upper. Together, they cradle your feet and absorb impact at every step — perfect for all-day wear." },
                { q: "How fast does shipping take?", a: "All UK orders are dispatched within 24 hours from our local warehouse. Express delivery arrives in 1-3 working days, fully tracked, free on every order." },
                { q: "Are they good for all-day wear?", a: "Yes. The cushioned sole and soft insole make them a popular choice for long days walking, commuting or standing." },
                { q: "Do they help with plantar fasciitis or arch pain?", a: "Yes. The contoured memory foam insole provides exceptional arch support, and our podiatrist-recommended design helps relieve pressure on the plantar fascia." },
                { q: "How does Buy 1 Get 1 Free work?", a: "Add any pair to your cart, then add a second pair in any colour and UK size — the second pair is free. Every two pairs in your cart, one is on us, and they ship together." },
                { q: "What sizes are available?", a: "On Cloud 6 is available in UK 4 through UK 10, including half sizes. The fit is true to size — order your regular sneaker size." },
                { q: "What is your return policy?", a: "We offer a 30-day money-back guarantee. If On Cloud 6 isn't the most comfortable sneaker you've ever worn, return them for a full refund — no questions asked." },
              ].map((faq, i) => (
                <details key={i} className="group border border-border rounded-2xl overflow-hidden">
                  <summary className="flex items-center justify-between p-4 cursor-pointer font-bold text-sm">
                    {faq.q}
                    <ChevronR className="w-4 h-4 transition-transform group-open:rotate-90 flex-shrink-0" />
                  </summary>
                  <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{faq.a}</div>
                </details>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
        <section className="border-t border-border py-10 text-center">
          <div className="mx-auto max-w-md rounded-3xl bg-secondary p-8">
            <Package className="mx-auto mb-3 h-10 w-10 text-foreground" />
            <h2 className="mb-1 text-xl font-extrabold">Two Pairs. One Price.</h2>
            <p className="mb-4 text-sm text-muted-foreground">Buy 1 Get 1 Free · UK Local Express Shipping · 30-Day Guarantee</p>
            <button type="button" onClick={scrollToShop} className="inline-flex h-[52px] items-center justify-center gap-2 rounded-2xl bg-foreground px-10 text-[15px] font-bold text-background shadow-[0_16px_35px_rgba(0,0,0,0.15)] transition-all hover:-translate-y-0.5">
              <Zap className="h-4 w-4" /> Shop the Collection
            </button>
          </div>
        </section>
      </main>

      <LandingFooter />

      {/* Floating cart / shop button */}
      {showFloating && (
        <button
          type="button"
          onClick={() => (pairs > 0 ? setOpen(true) : scrollToShop())}
          className="fixed bottom-4 left-1/2 z-50 flex h-[52px] -translate-x-1/2 items-center gap-2 rounded-full bg-foreground px-8 text-sm font-bold tracking-wide text-background shadow-[0_8px_28px_rgba(0,0,0,0.35)]"
        >
          {pairs > 0 ? <><ShoppingBag className="h-4 w-4" /> View Cart ({pairs})</> : <>Shop Now <ChevronR className="h-4 w-4 -rotate-90" /></>}
        </button>
      )}

      <CloudMaxCartDrawer />
    </div>
  );
};

export default CloudMaxPage;
