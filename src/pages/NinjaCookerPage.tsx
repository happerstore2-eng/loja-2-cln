import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, Gift, Lock, Minus, Plus, RotateCcw, ShieldCheck, Truck, Users, Flame, ChefHat, CookingPot } from 'lucide-react';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { EilikFooter, EilikHeader } from '@/components/EilikLayout';
import { configuredVariantId, getActiveLuxuryConfig, invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { NINJA_COOKER_OFFER, formatNinjaPrice, ninjaDiscountPercent } from '@/lib/ninjaCookerOffer';
import { createNinjaCookerCheckout } from '@/lib/ninjaCookerCheckout';
import { NinjaRatingLine, NinjaReviewsSection } from '@/components/NinjaReviews';
import { useLocaleStore } from '@/stores/localeStore';
import { useLocalShippingLabel } from '@/components/LocalShippingLabel';
import bundle from '@/assets/ninja-cooker/bundle.jpg.asset.json';
import cooker from '@/assets/ninja-cooker/cooker.jpg.asset.json';
import g02 from '@/assets/ninja-cooker/gallery-02.jpg.asset.json';
import g03 from '@/assets/ninja-cooker/gallery-03.jpg.asset.json';
import g04 from '@/assets/ninja-cooker/gallery-04.jpg.asset.json';
import g05 from '@/assets/ninja-cooker/gallery-05.jpg.asset.json';
import g06 from '@/assets/ninja-cooker/gallery-06.jpg.asset.json';
import g07 from '@/assets/ninja-cooker/gallery-07.jpg.asset.json';
import g08 from '@/assets/ninja-cooker/gallery-08.jpg.asset.json';
import g09 from '@/assets/ninja-cooker/gallery-09.jpg.asset.json';
import g10 from '@/assets/ninja-cooker/gallery-10.jpg.asset.json';
import g11 from '@/assets/ninja-cooker/gallery-11.jpg.asset.json';
import k02 from '@/assets/ninja-cooker/knife-02.jpg.asset.json';
import k03 from '@/assets/ninja-cooker/knife-03.jpg.asset.json';
import k04 from '@/assets/ninja-cooker/knife-04.jpg.asset.json';
import k05 from '@/assets/ninja-cooker/knife-05.jpg.asset.json';
import k06 from '@/assets/ninja-cooker/knife-06.jpg.asset.json';
import k09 from '@/assets/ninja-cooker/knife-09.jpg.asset.json';
import k10 from '@/assets/ninja-cooker/knife-10.jpg.asset.json';
import lifeCounter from '@/assets/ninja-cooker/life-counter.jpg.asset.json';
import lifePrep from '@/assets/ninja-cooker/life-prep.jpg.asset.json';
import lifeOven from '@/assets/ninja-cooker/life-oven.jpg.asset.json';
import lifeDouble from '@/assets/ninja-cooker/life-double.jpg.asset.json';
import video from '@/assets/ninja-cooker/cooker-video.mp4.asset.json';
import videoPoster from '@/assets/ninja-cooker/cooker-video-poster.jpg.asset.json';

const GALLERY = [bundle, cooker, g02, g03, g04, g05, g06, g07, g08, g09, g10, g11, k03, k05].map((a) => a.url);

const FEATURES = [
  { image: lifeCounter.url, title: 'Cook up to 8 portions', text: 'Just throw in all of your ingredients and come back to a perfectly cooked meal. Perfect for batch cooking & meal preparation, the family-size 8L capacity easily feeds up to 8 people.' },
  { image: g09.url, title: '5x more powerful than conventional slow cookers', text: 'Unlike some traditional slow cookers which only use side heating elements, Triple Fusion Heat combines side, base and steam heat to unlock even more cooking options – so you can also sear, sauté and simmer hearty meals to share, without needing to use the hob. Cook faster than conventional ovens* - no preheat.' },
  { image: g04.url, title: '8 ways to cook', text: 'More than a slow cooker. Get creative with 8 customisable cooking functions: Slow Cook (up to 12 hours), Sear/Sauté, Steam, Braise, Simmer, Bake, Prove and Keep Warm. Create endless delicious meals, from melt-in-your-mouth pulled pork to hearty casseroles with a crispy top.' },
  { image: lifeOven.url, title: 'Designed to do it all', text: 'Go straight from worktop to oven to table – the removable non-stick cooking pot is oven safe up to 240°C, and doubles as a sleek serving dish that looks elegant on any table. Complete meals from start to finish. Also includes an integrated multi-functional utensil, oven-safe glass lid & steam rack to elevate foods for gentle steam cooking.' },
];

const HIGHLIGHTS = [
  { Icon: Users, title: 'Up to 8 Portions', text: 'Family-size 8L capacity.' },
  { Icon: Flame, title: 'Triple Fusion Heat', text: '5x more powerful than conventional slow cookers.' },
  { Icon: ChefHat, title: '8 Ways to Cook', text: 'Slow cook, sear, steam, braise and more.' },
  { Icon: CookingPot, title: 'Oven Safe to 240°C', text: 'Worktop to oven to table.' },
];

const MOMENTS = [
  { image: g05.url, title: 'Hob-Style Cooking', text: 'Sear & sauté in the pot, then slow cook for easy meals with fuller flavour.' },
  { image: g06.url, title: 'Oven Safe Pot up to 240°C', text: 'Transfer the removable, non-stick pot to the oven for a crispy finish.' },
  { image: g07.url, title: 'Meals From Start to Finish', text: 'Go from worktop, to oven, to table—all with one pot.' },
  { image: g08.url, title: 'Elegant Serving Dish', text: 'Conveniently serve directly from the pot to save time and dishes.' },
  { image: g03.url, title: 'Perfect for Entertaining', text: 'Feed a crowd with the 8L capacity, cooking up to 8 portions.' },
  { image: g11.url, title: 'Utensil Included', text: 'Works as a ladle and pasta fork. Fits right into the lid for easy storage.' },
];

const KNIFE_FEATURES = [
  { image: k02.url, title: 'German Stainless Steel', text: 'Exceptional strength, durability and sharpness in each blade.' },
  { image: k04.url, title: 'Starts Sharp, Stays Sharp', text: 'Integrated sharpening wheel maintains incredible sharpness.' },
  { image: k09.url, title: 'Built-In Sharpener', text: 'Restore the blade’s sharp edge with just a few swipes of the lever.' },
  { image: k10.url, title: 'Easy to Grip & Sharpen', text: 'A half-bolster at the base of the blade for total control and full-length knife sharpening.' },
  { image: k06.url, title: 'Ergonomic Handles', text: 'Knives feature a full tang blade, half bolster and double rivet POM handle for comfort & durability.' },
];

const IN_THE_BOX = [
  ['Ninja Foodi 8-in-1 PossibleCooker', ['8L Cooking Pot', 'Glass Lid', 'Steam Rack', 'Cooking Base', 'Spoon-Ladle', 'Recipe Guide']],
  ['Free StaySharp 5-Piece Knife Block', ['20cm (8″) Chef Knife', '20cm (8″) Bread Knife', '20cm (8″) Carving/Slicing Knife', '13cm (5″) Utility Knife', '9cm (3.5″) Paring Knife', 'Knife block with built-in sharpener']],
] as const;

const FAQS = [
  ['How many people does it feed?', 'The family-size 8L capacity easily feeds up to 8 people — perfect for batch cooking and meal preparation.'],
  ['Can I sear and sauté in the pot?', 'Yes. Triple Fusion Heat combines side, base and steam heat, so you can sear, sauté and simmer without needing to use the hob.'],
  ['Can the pot go in the oven?', 'Yes. The removable non-stick cooking pot is oven safe up to 240°C and doubles as a serving dish.'],
  ['How long can it slow cook?', 'Slow Cook runs for up to 12 hours, with Keep Warm to hold your meal until you are ready.'],
  ['Is the knife set really free?', 'Yes. Every PossibleCooker in this offer ships with the StaySharp 5-Piece Knife Block with integrated sharpener at no extra cost.'],
  ['How long does delivery take?', 'Orders are processed within 24 hours and dispatched within 2 business days, with tracking sent by email.'],
  ['What is your return policy?', '14-day returns and exchanges from the date of delivery, in original condition with all packaging and accessories.'],
];

const SPECS = [
  ['Capacity', '8 Litre'], ['Portions', 'Up to 8'], ['Cooking Functions', 'Slow Cook, Sear/Sauté, Steam, Braise, Simmer, Bake, Prove, Keep Warm'],
  ['Slow Cook Time', 'Up to 12 hours'], ['Pot', 'Removable, non-stick, oven safe up to 240°C'], ['Heating', 'Triple Fusion Heat (side, base & steam)'],
  ['Gift', '5-Piece German stainless steel knife set with sharpener block'],
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="w-full border-b border-border py-4 text-left">
    <span className="flex items-center justify-between gap-4"><span className="text-sm font-medium">{q}</span><ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} /></span>
    {open && <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{a}</span>}
  </button>;
}

export default function NinjaCookerPage() {
  const [active, setActive] = useState(0);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = (step: number) => setActive((i) => (i + step + GALLERY.length) % GALLERY.length);
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.querySelector<HTMLElement>(`[data-thumb="${active}"]`);
    if (strip && thumb) strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: 'smooth' });
  }, [active]);
  const [qty, setQty] = useState(1);
  const [ready, setReady] = useState(false);
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [showSticky, setShowSticky] = useState(false);
  const currency = useLocaleStore((s) => s.currency);
  useLocaleStore((s) => s.ratesVersion);
  const money = (usd: number) => formatNinjaPrice(usd, currency);
  const price = money(NINJA_COOKER_OFFER.price);
  const compareAt = money(NINJA_COOKER_OFFER.compareAt);
  const giftWorth = formatNinjaPrice(NINJA_COOKER_OFFER.gift.worth, currency, NINJA_COOKER_OFFER.gift.currency);
  const shipping = useLocalShippingLabel();

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      invalidateLuxuryCheckoutCache();
      const cfg = await getActiveLuxuryConfig();
      if (!cancelled) setReady(Boolean(cfg.domain && configuredVariantId(cfg, NINJA_COOKER_OFFER.key)));
    };
    void refresh();
    window.addEventListener('focus', refresh);
    return () => { cancelled = true; window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Ninja Foodi 8-in-1 PossibleCooker + Free Knife Set — US$99 | Panthari';
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute('content', 'The Ultimate Kitchen Bundle: Ninja Foodi 8-in-1 PossibleCooker 8L slow cooker & multi-cooker with a free StaySharp 5-piece knife set. US$99.');
    return () => { document.title = previousTitle; if (previousDescription) meta?.setAttribute('content', previousDescription); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById('ninja-buy');
      if (el) setShowSticky(el.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const buy = async () => {
    if (buying || !ready) return;
    setBuying(true);
    setError('');
    try {
      window.location.assign(await createNinjaCookerCheckout(qty, useLocaleStore.getState().country));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to open checkout.');
      setBuying(false);
    }
  };
  const label = buying ? 'Opening checkout…' : 'Secure Checkout';
  const unavailable = (!ready || error) && <p className="mt-2 text-center text-xs text-muted-foreground" role="status">{error || 'Checkout for this bundle is temporarily unavailable.'}</p>;

  return <div className="eilik-page min-h-screen bg-background pb-20 text-foreground">
    <EilikHeader message={`The Ultimate Kitchen Bundle · Now ${price} · Free 5-Piece Knife Set Worth ${giftWorth} · ${shipping}`} />

    <section id="ninja-buy" className="mx-auto grid max-w-6xl gap-6 px-4 py-5 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-12">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-2xl bg-secondary">
          <div className="relative aspect-square" onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
            <img src={GALLERY[active]} alt={active === 0 ? 'Ninja Foodi PossibleCooker with free 5-piece knife set' : `${NINJA_COOKER_OFFER.name} photo ${active + 1}`} fetchPriority="high" className="h-full w-full object-contain" />
            {active !== 0 && <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-sale px-3 py-1.5 text-xs font-bold text-sale-foreground"><Gift className="h-3.5 w-3.5" />Free Knife Set</span>}
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 shadow"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-background/85 shadow"><ChevronRight className="h-5 w-5" /></button>
            <span className="absolute bottom-2 right-2 rounded-full bg-foreground/70 px-2.5 py-1 text-[11px] font-semibold text-background">{active + 1} / {GALLERY.length}</span>
          </div>
          <div ref={thumbsRef} className="flex snap-x gap-1.5 overflow-x-auto border-t border-border bg-background/60 p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {GALLERY.map((src, i) => <button key={src} type="button" data-thumb={i} onClick={() => setActive(i)} aria-label={`Photo ${i + 1}`} aria-pressed={active === i} className={`h-16 w-16 shrink-0 snap-start overflow-hidden rounded-lg border-2 bg-secondary ${active === i ? 'border-foreground' : 'border-transparent opacity-80'}`}><img src={src} alt="" loading="lazy" className="h-full w-full object-cover" /></button>)}
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">The Ultimate Kitchen Bundle</p>
        <h1 className="mt-2 font-serif text-4xl leading-[1.05] lg:text-5xl">Ninja Foodi 8-in-1 PossibleCooker</h1>
        <NinjaRatingLine />
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">Slow Cooker & Multi-Cooker · 8 Litre. Buy the PossibleCooker and get the StaySharp 5-Piece Knife Set FREE.</p>

        <div className="mt-4 flex flex-wrap items-baseline gap-3" data-no-translate>
          <span className="text-xl text-muted-foreground line-through sm:text-2xl">{compareAt}</span>
          <span className="text-4xl font-semibold sm:text-5xl">{price}</span>
          <span className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold uppercase text-sale-foreground">-{ninjaDiscountPercent()}%</span>
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground"><Truck className="h-3 w-3" />{shipping}</p>

        <div className="mt-6 flex items-center gap-4">
          <span className="text-xs uppercase tracking-wider">Quantity</span>
          <div className="flex items-center rounded-full border border-border">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-9 w-9 items-center justify-center"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-9 text-center text-sm" aria-live="polite">{qty}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(10, qty + 1))} className="flex h-9 w-9 items-center justify-center"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          {qty > 1 && <span className="text-xs text-muted-foreground">Total <span data-no-translate>{money(NINJA_COOKER_OFFER.price * qty)}</span></span>}
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-foreground bg-secondary p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-background"><img src={k05.url} alt="Free StaySharp 5-piece knife block" className="h-full w-full object-cover" /></div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.25em]"><Gift className="h-3.5 w-3.5" />Free Gift Included</p>
            <p className="mt-0.5 font-serif text-base leading-tight">StaySharp 5-Piece Knife Block</p>
            <p className="mt-0.5 text-[11px] leading-snug"><span className="text-muted-foreground line-through" data-no-translate>{giftWorth}</span> <strong className="text-checkout-soft">FREE</strong> <span className="text-muted-foreground">· built-in sharpener included</span></p>
          </div>
        </div>

        <ProductPurchaseButton showBenefits benefitsTranslatable belowButton={unavailable} trustLine="who upgraded their kitchen." onClick={buy} disabled={!ready || buying} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><Lock className="h-3 w-3" />Encrypted payment · SSL protected</p>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-5 text-center">
          {[{ Icon: Truck, t: shipping }, { Icon: RotateCcw, t: '14-Day Returns' }, { Icon: ShieldCheck, t: '180-Day Warranty' }].map(({ Icon, t }) => <div key={t}><Icon className="mx-auto mb-1 h-4 w-4" /><p className="text-[10px] uppercase tracking-wider">{t}</p></div>)}
        </div>
      </div>
    </section>

    <section className="bg-secondary py-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 md:grid-cols-4">
        {HIGHLIGHTS.map(({ Icon, title, text }) => <div key={title} className="text-center"><Icon className="mx-auto h-6 w-6" /><p className="mt-2 text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p></div>)}
      </div>
    </section>

    <section className="pt-12 lg:pt-20">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Key Product Features</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.1] sm:text-4xl lg:text-5xl">More Than a Slow Cooker</h2>
      </div>
    </section>
    {FEATURES.map((f, i) => <section key={f.title} className="mx-auto max-w-5xl px-4 py-8 lg:py-12">
      <div className={`grid items-center gap-6 md:grid-cols-2 md:gap-12 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
        <img src={f.image} alt={f.title} loading="lazy" className="aspect-[4/3] w-full rounded-3xl bg-secondary object-cover" />
        <div className="text-center md:text-left">
          <h3 className="font-serif text-3xl leading-[1.1] sm:text-4xl">{f.title}</h3>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">{f.text}</p>
        </div>
      </div>
    </section>)}

    <section className="bg-secondary py-12 lg:py-16">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Slow Cooker</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">See It in Action</h2>
        <video src={video.url} poster={videoPoster.url} autoPlay muted loop playsInline preload="metadata" aria-label="PossibleCooker in action" className="mt-6 aspect-video w-full rounded-3xl bg-background object-cover" />
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-4 py-12 lg:py-16">
      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
        {MOMENTS.map((m) => <article key={m.title} className="w-[72%] shrink-0 snap-start overflow-hidden rounded-3xl border border-border bg-background sm:w-[31%]">
          <img src={m.image} alt={m.title} loading="lazy" className="aspect-square w-full object-cover" />
          <div className="p-4"><p className="text-sm font-bold uppercase tracking-wider">{m.title}</p><p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{m.text}</p></div>
        </article>)}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-2 sm:gap-3">
        {[lifePrep.url, lifeDouble.url].map((src) => <img key={src} src={src} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-2xl object-cover" />)}
      </div>
    </section>

    <section className="bg-foreground py-12 text-background lg:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="text-center">
          <p className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.3em] opacity-70"><Gift className="h-3.5 w-3.5" />Your Free Gift · Worth <span data-no-translate>{giftWorth}</span></p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">StaySharp 5-Piece Knife Block with Integrated Sharpener</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm opacity-80">Sharp for 10 years with in-block sharpener. Knife block with built-in sharpener included — free with every PossibleCooker.</p>
        </div>
        <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {KNIFE_FEATURES.map((k) => <article key={k.title} className="w-[72%] shrink-0 snap-start overflow-hidden rounded-3xl bg-background text-foreground sm:w-[31%]">
            <img src={k.image} alt={k.title} loading="lazy" className="aspect-square w-full object-cover" />
            <div className="p-4"><p className="text-sm font-bold uppercase tracking-wider">{k.title}</p><p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{k.text}</p></div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-4xl px-4 py-12 lg:py-16">
      <h2 className="text-center font-serif text-3xl leading-tight sm:text-4xl">What’s Included</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {IN_THE_BOX.map(([title, items], i) => <div key={title} className="rounded-3xl bg-secondary p-5">
          <img src={i === 0 ? g02.url : k03.url} alt={title} loading="lazy" className="aspect-square w-full rounded-2xl bg-background object-cover" />
          <p className="mt-4 text-sm font-bold uppercase tracking-wider">{title}{i === 1 && <span className="ml-2 rounded-full bg-sale px-2 py-0.5 text-[10px] text-sale-foreground">FREE</span>}</p>
          <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">{items.map((t) => <li key={t} className="flex items-start gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />{t}</li>)}</ul>
        </div>)}
      </div>
    </section>

    <NinjaReviewsSection />

    <section className="mx-auto max-w-3xl px-4 py-10 lg:py-16">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { Icon: Truck, t: shipping, d: 'Dispatched within 2 business days with tracking.' },
          { Icon: RotateCcw, t: '14-Day Returns', d: 'Return or exchange in original condition.' },
          { Icon: ShieldCheck, t: '180-Day Warranty', d: 'Free repair or replacement for confirmed defects.' },
        ].map(({ Icon, t, d }) => <div key={t} className="rounded-2xl bg-secondary p-4 text-center"><Icon className="mx-auto mb-2 h-5 w-5" /><p className="text-sm font-semibold">{t}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{d}</p></div>)}
      </div>
    </section>

    <section className="mx-auto max-w-2xl px-4 pb-12">
      <h2 className="mb-6 text-center font-serif text-3xl leading-tight sm:text-4xl">Frequently Asked</h2>
      {FAQS.map(([q, a]) => <FAQItem key={q} q={q} a={a} />)}
      <p className="mt-10 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Product Details</p>
      <dl className="mt-4 overflow-hidden rounded-2xl border border-border text-sm">
        {SPECS.map(([k, v]) => <div key={k} className="grid grid-cols-[40%_1fr] border-b border-border last:border-0"><dt className="border-r border-border bg-secondary px-4 py-3 font-semibold">{k}</dt><dd className="px-4 py-3">{v}</dd></div>)}
      </dl>
      <p className="mt-3 text-[10px] leading-relaxed text-muted-foreground">*Cook faster than conventional ovens, no preheat required.</p>
    </section>

    <section className="bg-foreground py-12 text-background">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">The Ultimate Kitchen Bundle</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-5xl">PossibleCooker + Free Knife Set<br />— <span data-no-translate>{price}</span></h2>
        <p className="mt-3 text-base opacity-80"><span className="line-through" data-no-translate>{compareAt}</span> · 5-Piece Knife Set (worth <span data-no-translate>{giftWorth}</span>) included free.</p>
        <ProductPurchaseButton onClick={buy} disabled={!ready || buying} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:w-auto sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] opacity-70"><Lock className="h-3 w-3" />Secure encrypted checkout</p>
      </div>
    </section>

    <EilikFooter tagline="Smarter kitchen essentials for every home. Cook more, wash up less." />

    {showSticky && <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 py-3 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <img src={cooker.url} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-secondary object-contain" />
        <div className="min-w-0"><p className="truncate text-xs font-semibold">PossibleCooker + Knife Set</p><p className="text-xs text-muted-foreground" data-no-translate>{price}</p></div>
        <ProductPurchaseButton onClick={buy} disabled={!ready || buying} className="ml-auto flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:flex-none"><Lock className="h-4 w-4" />{buying ? 'Opening…' : 'Checkout'}</ProductPurchaseButton>
      </div>
    </div>}
  </div>;
}
