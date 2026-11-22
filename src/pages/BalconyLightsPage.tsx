import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Gift, Headphones, Lock, Package, Palette, PackageCheck, RotateCcw, ShieldCheck, ShoppingBag, Smartphone, Sparkles, Star, Truck } from 'lucide-react';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { EilikFooter, EilikHeader } from '@/components/EilikLayout';
import { invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import {
  BALCONY_LIGHTS_BUNDLES, BALCONY_LIGHTS_OFFER, BALCONY_LIGHTS_SIZES, balconyBundle, balconyBundleSaving, balconyBundleTotal, balconyDiscountPercent,
  balconySize, balconyUnitPrice, balconyVariantKey, formatBalconyPrice, type BalconyBundleUnits, type BalconySizeId,
} from '@/lib/balconyLightsOffer';
import { balconyVariantIds, createBalconyLightsCheckout } from '@/lib/balconyLightsCheckout';
import { BALCONY_REVIEW_AVERAGE, BALCONY_REVIEW_TOTAL, BALCONY_REVIEWS } from '@/lib/balconyLightsReviews';
import { useLocaleStore } from '@/stores/localeStore';
import { useLocalShippingLabel } from '@/components/LocalShippingLabel';
import mainImg from '@/assets/balcony-lights/balcony-main.jpg.asset.json';
import designsImg from '@/assets/balcony-lights/designs.jpg.asset.json';
import overviewImg from '@/assets/balcony-lights/overview.jpg.asset.json';
import appImg from '@/assets/balcony-lights/app-control.jpg.asset.json';
import weatherImg from '@/assets/balcony-lights/weatherproof.jpg.asset.json';
import installImg from '@/assets/balcony-lights/installation.jpg.asset.json';
import homeImg from '@/assets/balcony-lights/home-story.jpg.asset.json';

const GALLERY = [mainImg, designsImg, appImg, weatherImg, installImg, homeImg, overviewImg].map((a) => a.url);
const OFFER = BALCONY_LIGHTS_OFFER;
const totalReviews = BALCONY_REVIEW_TOTAL.toLocaleString('en-US');

const STORY = [
  {
    img: mainImg.url,
    eyebrow: 'Christmas Magic, Made Easy',
    title: 'Turn an Empty Balcony Into a Christmas Display',
    text: 'Hang the LED curtain across your balcony or railing, switch it on and watch hundreds of individually controlled LEDs come together to create colourful, moving Christmas scenes — right outside your window.',
    points: ['Beautiful 3D Christmas scenes full of festive detail', 'Magical glowing lights that bring it to life', 'Turns any wall, window or railing into Christmas magic'],
  },
  {
    img: designsImg.url,
    eyebrow: '100+ Animated Designs',
    title: 'Not Stuck With One Christmas Design',
    text: 'Santa waving, a twinkling Christmas tree, snowmen, reindeer, snowflakes, candy canes, gingerbread, presents, a crackling fireplace and a glowing “Merry Christmas” — switch scenes whenever you like and your balcony looks completely different every night.',
    points: ['Santa, snowmen, reindeer & Christmas trees', 'Snowflakes, bells, presents & fireplace', 'Animated messages like “Merry Christmas”'],
  },
  {
    img: appImg.url,
    eyebrow: 'App Controlled',
    title: 'Change the Magic From Your Phone',
    text: 'Use your phone to switch designs, change effects and customise your display without ever taking the lights down. Tap, change — wow.',
    points: ['100+ designs at your fingertips', 'DIY mode to create your own scenes', 'Music sync & timer function'],
  },
  {
    img: weatherImg.url,
    eyebrow: 'Built for Any Weather',
    title: 'Rain, Snow or Shine — It Keeps Bright',
    text: 'Made for festive indoor and outdoor decorating, with sealed LED nodes designed to handle the winter season on your balcony.',
    points: ['Waterproof IP65 rated', 'Snow and heat resistant', 'Built for outdoor use — always follow the included instructions'],
  },
  {
    img: installImg.url,
    eyebrow: 'Easy Installation',
    title: 'One Complete Curtain, Up in Minutes',
    text: 'No tools, no hassle. Secure the top section, let the LED strands hang down, connect the controller and you are ready to light it up.',
    points: ['1 · Hook it on the railing', '2 · Unfold the curtain', '3 · Plug in & enjoy'],
  },
  {
    img: homeImg.url,
    eyebrow: 'More Than Lights',
    title: 'Their Own Little World, Above Yours',
    text: 'A colourful display the whole family will love — and one that makes neighbours and passersby stop and smile. Brighter nights, happier moments.',
    points: ['Perfect for apartments & houses', 'Creates a festive atmosphere all season', 'Brings joy to neighbours & passersby'],
  },
] as const;

const HIGHLIGHTS = [
  { Icon: Smartphone, title: 'Phone Controlled', text: 'Change designs in seconds.' },
  { Icon: Palette, title: '100+ Designs', text: 'More than basic lights.' },
  { Icon: Sparkles, title: 'Animated LEDs', text: 'Real moving displays.' },
  { Icon: Package, title: 'Tracked Shipping', text: 'Follow it all the way home.' },
];

const SPECS = [
  ['Product', 'Smart pixel LED balcony curtain lights'],
  ['Sizes', 'Medium (1.8 m) · Large (2.1 m)'],
  ['Designs', '100+ animated designs + DIY mode'],
  ['Control', 'Phone app · music sync · timer'],
  ['Weather Rating', 'IP65 waterproof · indoor & outdoor'],
  ['Installation', 'Hook on railing, unfold, plug in'],
];

const FAQS = [
  ['How does it work?', 'Hang the LED curtain across your balcony or railing, connect it, then choose your favourite design. In minutes, your balcony becomes an animated Christmas display.'],
  ['Is it easy to set up?', 'Yes! It is designed for a simple setup. Secure the top section, let the LED strands hang down, connect the controller and you are ready to light it up.'],
  ['What designs can it display?', 'Choose from loads of colourful animated designs including Santa, snowmen, reindeer, Christmas trees, snowflakes and more.'],
  ['Can I control it from my phone?', 'Yes. Use your phone to switch designs, change effects and customise your display without taking the lights down.'],
  ['Can I use it outdoors?', 'It is made for festive indoor and outdoor decorating. Always follow the included installation and weather-use instructions when setting it up outside.'],
  ['Which size should I choose?', 'Medium (1.8 m) suits most standard balconies and windows. Choose Large (2.1 m) for wider railings. With the bundles you can pick a different size for each light.'],
  ['When will my order arrive?', 'Orders are processed within 24 hours and dispatched within 2 business days. Once your order ships, you will receive tracking so you can follow it all the way home.'],
  ['What is your return policy?', 'We offer 14-day returns for unused items in their original packaging. Contact our support team and we will assist you.'],
];

const ordinal = (d: number) => (d % 10 === 1 && d !== 11 ? 'st' : d % 10 === 2 && d !== 12 ? 'nd' : d % 10 === 3 && d !== 13 ? 'rd' : 'th');
const fmtDay = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.toLocaleDateString('en-US', { month: 'short' })} ${d.getDate()}${ordinal(d.getDate())}`;
};

function Stars({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return <span className="flex text-review-star" aria-label={`${BALCONY_REVIEW_AVERAGE} out of 5 stars`}>
    {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${className} fill-current`} />)}
  </span>;
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="w-full border-b border-border py-4 text-left">
    <span className="flex items-center justify-between gap-4"><span className="text-sm font-medium">{q}</span><ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} /></span>
    {open && <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{a}</span>}
  </button>;
}

export default function BalconyLightsPage() {
  const [active, setActive] = useState(0);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = (step: number) => setActive((i) => (i + step + GALLERY.length) % GALLERY.length);
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.querySelector<HTMLElement>(`[data-thumb="${active}"]`);
    if (strip && thumb) strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: 'smooth' });
  }, [active]);

  const [units, setUnits] = useState<BalconyBundleUnits>(1);
  const [sizes, setSizes] = useState<BalconySizeId[]>(['M', 'M', 'M']);
  const picked = sizes.slice(0, units);
  const [config, setConfig] = useState<{ domain: string; ids: Record<string, string> }>({ domain: '', ids: {} });
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [showSticky, setShowSticky] = useState(false);
  const currency = useLocaleStore((s) => s.currency);
  useLocaleStore((s) => s.ratesVersion);
  const money = (usd: number) => formatBalconyPrice(usd, currency);
  const bundle = balconyBundle(units);
  const price = money(OFFER.price);
  const compareAt = money(OFFER.compareAt);
  const total = money(picked.reduce((sum, s) => sum + balconyUnitPrice(units, s), 0));
  const shipping = useLocalShippingLabel();
  const ready = Boolean(config.domain) && picked.every((s) => /^\d+$/.test((config.ids[balconyVariantKey(s, units)] || '').replace('gid://shopify/ProductVariant/', '')));

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      invalidateLuxuryCheckoutCache();
      const next = await balconyVariantIds();
      if (!cancelled) setConfig(next);
    };
    void refresh();
    window.addEventListener('focus', refresh);
    return () => { cancelled = true; window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'MerryLume™ Balcony Lights LED — Animated Christmas Display | Panthari';
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute('content', 'App-controlled LED balcony curtain with 100+ animated Christmas designs. Medium US$79 · Large US$99 — bundles from 2 for US$149.');
    return () => { document.title = previousTitle; if (previousDescription) meta?.setAttribute('content', previousDescription); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById('balcony-buy');
      if (el) setShowSticky(el.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const setSize = (index: number, size: BalconySizeId) => setSizes((prev) => prev.map((s, i) => (i === index ? size : s)));

  const buy = async () => {
    if (buying || !ready) return;
    setBuying(true);
    setError('');
    try {
      window.location.assign(await createBalconyLightsCheckout(units, picked, useLocaleStore.getState().country));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to open checkout.');
      setBuying(false);
    }
  };
  const label = buying ? 'Opening checkout…' : 'Secure Checkout';
  const unavailable = (!ready || error) && <p className="mt-2 text-center text-xs text-muted-foreground" role="status">{error || 'Checkout for this selection is temporarily unavailable.'}</p>;

  return <div className="eilik-page min-h-screen bg-background pb-20 text-foreground">
    <EilikHeader message={`Christmas Sale · Balcony Lights from ${price} · ${shipping}`} />

    <section id="balcony-buy" className="mx-auto grid max-w-6xl gap-6 px-4 py-5 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-12">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-2xl bg-secondary">
          <div className="relative aspect-square" onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
            <img src={GALLERY[active]} alt={`${OFFER.name} photo ${active + 1}`} fetchPriority="high" className="h-full w-full object-cover" />
            <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-sale px-3 py-1.5 text-xs font-bold text-sale-foreground"><Gift className="h-3.5 w-3.5" />Christmas Sale</span>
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
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Christmas Collection</p>
        <h1 className="mt-2 font-serif text-3xl leading-[1.08] lg:text-5xl" data-no-translate>{OFFER.name}</h1>
        <a href="#balcony-reviews" className="mt-2 inline-flex flex-wrap items-center gap-2 text-xs">
          <Stars />
          <span className="font-semibold" data-no-translate>{BALCONY_REVIEW_AVERAGE.toFixed(1)}</span>
          <span className="text-muted-foreground underline underline-offset-2"><span data-no-translate>{totalReviews}</span> reviews</span>
        </a>
        <ul className="mt-4 space-y-1.5 text-sm">
          {['Turn an empty wall into Christmas magic', 'Beautiful 3D Christmas scenes full of festive detail', 'Easy to hang & ready in minutes', 'Magical glowing lights that bring it to life'].map((t) => <li key={t} className="flex items-start gap-2"><span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-checkout-soft text-checkout-soft-foreground"><Check className="h-2.5 w-2.5" /></span>{t}</li>)}
        </ul>

        <div className="mt-4 flex flex-wrap items-baseline gap-3" data-no-translate>
          <span className="text-xl text-muted-foreground line-through sm:text-2xl">{compareAt}</span>
          <span className="text-4xl font-semibold sm:text-5xl">{price}</span>
          <span className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold uppercase text-sale-foreground">-{balconyDiscountPercent('M')}%</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Medium (1.8M) · <span data-no-translate>{price}</span> — Large (2.1M) · <span data-no-translate>{money(balconySize('L').price)}</span></p>
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground"><Truck className="h-3 w-3" />{shipping}</p>

        <p className="mt-6 text-center text-xs font-bold uppercase tracking-[0.25em]">Bundle & Save</p>
        <div className="mt-3 space-y-3" role="radiogroup" aria-label="Bundle">
          {BALCONY_LIGHTS_BUNDLES.map((b) => {
            const selected = b.units === units;
            const saving = balconyBundleSaving(b.units, 'M');
            return <div key={b.units} className={`relative rounded-2xl border-2 p-4 transition-colors ${selected ? 'border-foreground bg-secondary' : 'border-border bg-background'}`}>
              {b.badge && <span className="absolute -top-3 right-4 rounded-full bg-foreground px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-background">{b.badge}</span>}
              <button type="button" role="radio" aria-checked={selected} onClick={() => setUnits(b.units)} className="flex w-full items-center gap-3 text-left">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-foreground bg-foreground text-background' : 'border-border'}`}>{selected && <Check className="h-3 w-3" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2"><span className="text-base font-bold">{b.title}</span>{saving > 0 && <span className="rounded-full bg-checkout-soft px-2 py-0.5 text-[10px] font-bold uppercase text-checkout-soft-foreground">Save <span data-no-translate>{money(saving)}</span></span>}</span>
                  <span className="block text-xs text-muted-foreground">{b.subtitle}</span>
                </span>
                <span className="text-right text-xs" data-no-translate>
                  {BALCONY_LIGHTS_SIZES.map((s) => <span key={s.id} className="block">
                    <span className="text-muted-foreground">{s.id === 'M' ? 'Medium' : 'Large'} </span>
                    <span className="text-base font-bold">{money(balconyBundleTotal(b.units, s.id))}</span>
                    {saving > 0 && <span className="ml-1 text-muted-foreground line-through">{money(s.price * b.units)}</span>}
                  </span>)}
                </span>
              </button>
              {selected && <div className="mt-3 space-y-2 border-t border-border pt-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Size</p>
                {Array.from({ length: b.units }, (_, i) => <div key={i} className="flex items-center gap-2">
                  {b.units > 1 && <span className="w-6 shrink-0 text-xs font-semibold text-muted-foreground">#{i + 1}</span>}
                  <div className="grid flex-1 grid-cols-2 gap-2">
                    {BALCONY_LIGHTS_SIZES.map((s) => <button key={s.id} type="button" aria-pressed={sizes[i] === s.id} onClick={() => setSize(i, s.id)} className={`rounded-full border px-3 py-2 text-xs font-semibold ${sizes[i] === s.id ? 'border-foreground bg-foreground text-background' : 'border-border bg-background'}`}>
                      {s.label} · <span data-no-translate>{money(balconyUnitPrice(b.units, s.id))}</span>
                    </button>)}
                  </div>
                </div>)}
              </div>}
            </div>;
          })}
        </div>

        <ProductPurchaseButton showBenefits benefitsTranslatable belowButton={unavailable} trustLine="who lit up their homes this Christmas." onClick={buy} disabled={!ready || buying} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:text-sm"><Lock className="h-4 w-4" />{label} · <span data-no-translate>{total}</span></ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><Lock className="h-3 w-3" />Encrypted payment · SSL protected</p>

        <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-secondary p-4 text-center">
          {[{ Icon: ShoppingBag, d: fmtDay(0), t: 'Ordered' }, { Icon: Truck, d: `${fmtDay(1)} – ${fmtDay(2)}`, t: 'Order Ready' }, { Icon: PackageCheck, d: `${fmtDay(10)} – ${fmtDay(12)}`, t: 'Delivered' }].map(({ Icon, d, t }) => <div key={t}>
            <Icon className="mx-auto h-5 w-5" />
            <p className="mt-1 text-[11px] font-bold leading-tight" data-no-translate>{d}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t}</p>
          </div>)}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-5 text-center">
          {[{ Icon: Truck, t: shipping }, { Icon: Headphones, t: 'Customer Support' }, { Icon: ShieldCheck, t: 'Secure Payments' }].map(({ Icon, t }) => <div key={t}><Icon className="mx-auto mb-1 h-4 w-4" /><p className="text-[10px] uppercase tracking-wider">{t}</p></div>)}
        </div>

        <div className="mt-6 rounded-2xl bg-secondary p-4">
          <p className="flex items-center gap-2 text-sm font-bold"><RotateCcw className="h-4 w-4" />14-Day Hassle-Free Returns</p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Return or exchange unused items in their original packaging within 14 days of delivery.</p>
        </div>
      </div>
    </section>

    <section className="bg-secondary py-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 md:grid-cols-4">
        {HIGHLIGHTS.map(({ Icon, title, text }) => <div key={title} className="text-center"><Icon className="mx-auto h-6 w-6" /><p className="mt-2 text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p></div>)}
      </div>
    </section>

    <section className="mx-auto max-w-5xl px-4 py-12 lg:py-16">
      <p className="text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Yes — those designs are really made by the lights</p>
      <h2 className="mt-3 text-center font-serif text-3xl leading-[1.1] sm:text-4xl">Bring Christmas Magic Home</h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed text-muted-foreground">Hundreds of individually controlled LEDs work together to create colourful animated designs directly across your balcony.</p>

      <div className="mt-10 space-y-12 lg:mt-14 lg:space-y-20">
        {STORY.map((block, i) => <article key={block.title} className="grid items-center gap-5 md:grid-cols-2 md:gap-12">
          <img src={block.img} alt={block.title} loading="lazy" className={`aspect-square w-full rounded-3xl bg-secondary object-cover ${i % 2 ? 'md:order-2' : ''}`} />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">{block.eyebrow}</p>
            <h3 className="mt-2 font-serif text-2xl leading-tight sm:text-3xl">{block.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">{block.text}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {block.points.map((pt) => <li key={pt} className="flex items-start gap-2"><span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-checkout-soft text-checkout-soft-foreground"><Check className="h-2.5 w-2.5" /></span>{pt}</li>)}
            </ul>
          </div>
        </article>)}
      </div>
    </section>

    <section id="balcony-reviews" className="scroll-mt-4 bg-secondary py-12 lg:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Homes · Real LEDs</p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">See Why Everyone’s Lighting Up Their Balcony</h2>
          <div className="mx-auto mt-6 inline-flex flex-col items-center rounded-3xl bg-background px-8 py-5">
            <p className="font-serif text-5xl leading-none" data-no-translate>{BALCONY_REVIEW_AVERAGE.toFixed(1)}</p>
            <div className="mt-2"><Stars className="h-4 w-4" /></div>
            <p className="mt-2 text-xs text-muted-foreground">Based on <span data-no-translate>{totalReviews}</span> reviews</p>
          </div>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {BALCONY_REVIEWS.map((r) => <article key={r.name} className="flex flex-col rounded-2xl bg-background p-5">
            <div className="flex items-center justify-between gap-2">
              <Stars />
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{r.tag}</span>
            </div>
            <h3 className="mt-3 text-sm font-semibold">{r.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-foreground/80">{r.body}</p>
            <p className="mt-3 flex-1 rounded-xl bg-secondary p-3 text-xs leading-relaxed"><span className="font-semibold">{r.highlightLabel}</span> {r.highlight}</p>
            <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold" data-no-translate>{r.name.charAt(0)}</span>
              <p className="text-sm font-semibold" data-no-translate>{r.name}</p>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-3xl px-4 py-12 lg:py-16">
      <h2 className="text-center font-serif text-3xl leading-tight sm:text-4xl">Specifications</h2>
      <dl className="mt-6 overflow-hidden rounded-2xl border border-border text-sm">
        {SPECS.map(([k, v]) => <div key={k} className="grid grid-cols-[38%_1fr] border-b border-border last:border-0"><dt className="border-r border-border bg-secondary px-4 py-3 font-semibold">{k}</dt><dd className="px-4 py-3">{v}</dd></div>)}
      </dl>
    </section>

    <section className="mx-auto max-w-2xl px-4 pb-12">
      <p className="text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Common Questions</p>
      <h2 className="mb-6 mt-3 text-center font-serif text-3xl leading-tight sm:text-4xl">Everything You Need to Know</h2>
      {FAQS.map(([q, a]) => <FAQItem key={q} q={q} a={a} />)}
    </section>

    <section className="bg-foreground py-12 text-background">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Christmas Sale</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-5xl">Light Up Your Christmas</h2>
        <p className="mt-3 text-base opacity-80"><span className="line-through" data-no-translate>{compareAt}</span> <span data-no-translate>{price}</span> · Large <span data-no-translate>{money(balconySize('L').price)}</span> · 2 for <span data-no-translate>{money(balconyBundleTotal(2, 'M'))}</span> · 3 for <span data-no-translate>{money(balconyBundleTotal(3, 'M'))}</span></p>
        <ProductPurchaseButton onClick={() => document.getElementById('balcony-buy')?.scrollIntoView({ behavior: 'smooth' })} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] sm:w-auto sm:text-sm"><Sparkles className="h-4 w-4" />Choose Your Lights</ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] opacity-70"><Lock className="h-3 w-3" />Secure encrypted checkout</p>
      </div>
    </section>

    <EilikFooter tagline="Festive decorations and smart lighting that make every home shine." guarantee={{ title: 'Satisfaction Guarantee', text: 'Refund or replacement for damaged items.' }} />

    {showSticky && <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 py-3 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <img src={mainImg.url} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-secondary object-cover" />
        <div className="min-w-0"><p className="truncate text-xs font-semibold">{bundle.title}</p><p className="text-xs text-muted-foreground" data-no-translate>{total}</p></div>
        <ProductPurchaseButton onClick={buy} disabled={!ready || buying} className="ml-auto flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:flex-none"><Lock className="h-4 w-4" />{buying ? 'Opening…' : 'Checkout'}</ProductPurchaseButton>
      </div>
    </div>}
  </div>;
}
