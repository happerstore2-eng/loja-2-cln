import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Headphones, Lock, Quote, RotateCcw, ShieldCheck, Star, Truck, Wind, Activity, Ruler, MoveVertical } from 'lucide-react';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { EilikFooter, EilikHeader } from '@/components/EilikLayout';
import { configuredVariantId, getActiveLuxuryConfig, invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { BACK_BRACE_OFFER, BACK_BRACE_SIZES, backBraceDiscountPercent, formatBackBracePrice, type BackBraceSizeId } from '@/lib/backBraceOffer';
import { createBackBraceCheckout } from '@/lib/backBraceCheckout';
import { BACK_BRACE_REVIEWS, BACK_BRACE_REVIEW_TOTAL } from '@/lib/backBraceReviews';
import { useLocaleStore } from '@/stores/localeStore';
import { useLocalShippingLabel } from '@/components/LocalShippingLabel';
import b1 from '@/assets/back-brace/brace-1.jpg.asset.json';
import b2 from '@/assets/back-brace/brace-2.jpg.asset.json';
import b3 from '@/assets/back-brace/brace-3.jpg.asset.json';
import b4 from '@/assets/back-brace/brace-4.jpg.asset.json';
import before from '@/assets/back-brace/brace-before.jpg.asset.json';
import after from '@/assets/back-brace/brace-after.jpg.asset.json';
import demo from '@/assets/back-brace/brace-demo.mp4.asset.json';
import demoPoster from '@/assets/back-brace/brace-demo-poster.jpg.asset.json';

const GALLERY = [b1, b2, b3, b4].map((a) => a.url);
const OFFER = BACK_BRACE_OFFER;
const totalReviews = BACK_BRACE_REVIEW_TOTAL.toLocaleString('en-US');

const HERO_POINTS = ['360° Lumbar Support', 'Adjustable Pulley Compression', 'Breathable All-Day Comfort'];

const HIGHLIGHTS = [
  { Icon: ShieldCheck, title: 'Lumbar Backplate', text: 'A stable base for the lower spine.' },
  { Icon: MoveVertical, title: 'Pulley Compression', text: 'Dial in support with one pull.' },
  { Icon: Wind, title: 'Breathable', text: 'Low-profile, wear it under clothing.' },
  { Icon: Activity, title: 'Moves With You', text: 'Sitting, standing or walking.' },
];

type Block = { media: { type: 'img' | 'video'; src: string; poster?: string }; eyebrow: string; title: string; text: string; points: string[] };
const STORY: Block[] = [
  {
    media: { type: 'img', src: b2.url },
    eyebrow: 'Bionic Support System',
    title: 'Support Exactly Where Your Back Needs It',
    text: 'Most belts just squeeze your waist. The True Joint brace combines a large backplate, side supports and a power pulley system to give your lumbar vertebrae a stable, supported base through every movement.',
    points: ['Large bionic backplate for a stable lumbar base', 'Support on both sides of the waist for extra stability', 'Power pulley group for adjustable, targeted compression'],
  },
  {
    media: { type: 'video', src: demo.url, poster: demoPoster.url },
    eyebrow: 'Custom Fit in Seconds',
    title: 'One Pull. Perfect Compression.',
    text: 'No complicated straps or constant readjusting. Wrap the brace around your waist, close it, and pull the cord until the support feels just right — tighter for lifting and long days, lighter for relaxing at home.',
    points: ['Adjust the compression with a single pull', 'Stays in place without slipping or rolling', 'Release just as easily when you need a break'],
  },
  {
    media: { type: 'img', src: b3.url },
    eyebrow: 'Bionic Arc Structure',
    title: 'Shaped to the Natural Curve of Your Spine',
    text: 'The curved arc panels follow the shape of your lower back instead of fighting it. Pressure is spread evenly across the whole lumbar area, so you get firm support without hard pressure points.',
    points: ['Arc structure adapts to the curve of your spine', 'Even pressure distribution helps reduce strain', 'Reinforced support and protection for the lumbar region'],
  },
  {
    media: { type: 'img', src: b4.url },
    eyebrow: 'Designed for Relief',
    title: 'Built for Sciatica & Everyday Back Strain',
    text: 'Designed to support your lower back, encourage better posture and help reduce daily strain — without the bulky, uncomfortable feel of traditional braces.',
    points: ['Lower back support: stabilises your lumbar area during daily movement', 'Sciatica support: helps ease lower back strain and supports better alignment', 'Better posture all day: encourages an upright position', 'Made for comfort: breathable, low-profile design'],
  },
];

const STEPS = [
  ['Wrap it on', 'Hold the brace open and centre the support panel against your lower back.'],
  ['Secure the wrap', 'Bring the straps together for a snug, even fit around your waist.'],
  ['Tighten the cord', 'Pull the pulley cord to adjust compression and dial in your support.'],
] as const;

const FAQS = [
  ['What size do I need?', BACK_BRACE_SIZES.map((s) => `${s.label}: ${s.waist} · ${s.weight}`).join('\n')],
  ['Can I wear it under my clothes?', 'Yes. The breathable, low-profile design is made to be worn comfortably under everyday clothing while sitting, standing or walking.'],
  ['How long until my order arrives?', 'Orders are processed within 24 hours and dispatched within 2 business days. A tracking number is emailed to you as soon as your order ships.'],
  ['How can I track my order?', 'Once your order ships, you will receive a tracking number by email. You can use it to follow your package at any time.'],
  ['What is your return policy?', 'You have 30 days after receiving your item to request a return. Items must be unused, in the condition you received them and in the original packaging. Contact us with your order number and the reason for the return and we will send you the instructions. Return shipping is paid by the customer unless the item arrived damaged or incorrect (wrong size purchases not included). Once the return is inspected and approved, the refund goes back to your original payment method within a few business days.'],
  ['How do I contact support?', 'Our team is available at support@pantharisports.com, Monday to Friday.'],
  ['Is my checkout secure?', 'Yes. Our checkout uses industry-standard 256-bit SSL encryption to protect your personal and payment details.'],
];

function Stars({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return <span className="flex text-review-star" aria-label="5 out of 5 stars">{Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${className} fill-current`} />)}</span>;
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="w-full border-b border-border py-4 text-left">
    <span className="flex items-center justify-between gap-4"><span className="text-sm font-medium">{q}</span><ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} /></span>
    {open && <span className="mt-2 block whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{a}</span>}
  </button>;
}

function BeforeAfter() {
  const [pos, setPos] = useState(50);
  return <div className="relative aspect-[3/2] overflow-hidden rounded-3xl bg-secondary">
    <img src={after.url} alt="After: standing upright" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
    <img src={before.url} alt="Before: bending with back pain" loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
    <span className="absolute left-3 top-3 rounded-full bg-foreground/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-background">Before</span>
    <span className="absolute right-3 top-3 rounded-full bg-checkout-soft px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-checkout-soft-foreground">After</span>
    <span className="pointer-events-none absolute inset-y-0 w-0.5 bg-background" style={{ left: `${pos}%` }}>
      <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-background text-foreground shadow"><ChevronLeft className="h-4 w-4" /><ChevronRight className="h-4 w-4" /></span>
    </span>
    <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Compare before and after" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
  </div>;
}

export default function BackBracePage() {
  const [active, setActive] = useState(0);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const go = (step: number) => setActive((i) => (i + step + GALLERY.length) % GALLERY.length);
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.querySelector<HTMLElement>(`[data-thumb="${active}"]`);
    if (strip && thumb) strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: 'smooth' });
  }, [active]);

  const [units, setUnits] = useState<1 | 2>(1);
  const [sizes, setSizes] = useState<BackBraceSizeId[]>(['ONE', 'ONE']);
  const chosen = sizes.slice(0, units);
  const [configured, setConfigured] = useState<Partial<Record<BackBraceSizeId, boolean>>>({});
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [showSticky, setShowSticky] = useState(false);
  const currency = useLocaleStore((s) => s.currency);
  useLocaleStore((s) => s.ratesVersion);
  const money = (usd: number) => formatBackBracePrice(usd, currency);
  const price = money(OFFER.price);
  const compareAt = money(OFFER.compareAt);
  const shipping = useLocalShippingLabel();
  const ready = chosen.every((s) => configured[s]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      invalidateLuxuryCheckoutCache();
      const cfg = await getActiveLuxuryConfig();
      if (!cancelled) setConfigured(Object.fromEntries(BACK_BRACE_SIZES.map((s) => [s.id, Boolean(cfg.domain && configuredVariantId(cfg, s.key))])));
    };
    void refresh();
    window.addEventListener('focus', refresh);
    return () => { cancelled = true; window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'True Joint™ Back Brace — Lumbar Support & Posture | Panthari';
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute('content', 'Targeted lumbar support with adjustable pulley compression and breathable all-day comfort. US$59.');
    return () => { document.title = previousTitle; if (previousDescription) meta?.setAttribute('content', previousDescription); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById('brace-buy');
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
      window.location.assign(await createBackBraceCheckout(chosen, useLocaleStore.getState().country));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to open checkout.');
      setBuying(false);
    }
  };
  const label = buying ? 'Opening checkout…' : 'Secure Checkout';
  const unavailable = (!ready || error) && <p className="mt-2 text-center text-xs text-muted-foreground" role="status">{error || 'Checkout for this size is temporarily unavailable.'}</p>;
  const setSize = (i: number, id: BackBraceSizeId) => setSizes((prev) => prev.map((s, k) => (k === i ? id : s)));

  const bundles = [
    { n: 1 as const, title: 'Buy 1', note: '+ Free Shipping' },
    { n: 2 as const, title: 'Buy 2', note: '+ Free Shipping · one for home & work', badge: 'Most Popular' },
  ];

  return <div className="eilik-page min-h-screen bg-background pb-20 text-foreground">
    <EilikHeader message={`${backBraceDiscountPercent()}% OFF · 30-Day Money Back Guarantee · ${shipping}`} />

    <section id="brace-buy" className="mx-auto grid max-w-6xl gap-6 px-4 py-5 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-12">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-2xl bg-secondary">
          <div className="relative aspect-square" onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
            <img src={GALLERY[active]} alt={`${OFFER.name} photo ${active + 1}`} fetchPriority="high" className="h-full w-full object-contain" />
            <span className="absolute left-3 top-3 rounded-full bg-sale px-3 py-1.5 text-xs font-bold text-sale-foreground">SAVE {backBraceDiscountPercent()}%</span>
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
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Lumbar Support & Posture</p>
        <h1 className="mt-2 font-serif text-3xl leading-[1.08] lg:text-5xl">{OFFER.name}</h1>
        <a href="#brace-reviews" className="mt-2 inline-flex items-center gap-2 text-xs"><Stars /><span className="text-muted-foreground underline underline-offset-2"><span data-no-translate>{totalReviews}</span> Reviews</span></a>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">Experience targeted lumbar support that helps ease daily back strain, improve posture, and provide comfortable compression — all from the comfort of home.</p>
        <ul className="mt-4 space-y-1.5 text-sm">
          {HERO_POINTS.map((t) => <li key={t} className="flex items-start gap-2"><span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-checkout-soft text-checkout-soft-foreground"><Check className="h-2.5 w-2.5" /></span>{t}</li>)}
        </ul>

        <div className="mt-4 flex flex-wrap items-baseline gap-3" data-no-translate>
          <span className="text-xl text-muted-foreground line-through sm:text-2xl">{compareAt}</span>
          <span className="text-4xl font-semibold sm:text-5xl">{price}</span>
          <span className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold uppercase text-sale-foreground">-{backBraceDiscountPercent()}%</span>
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground"><ShieldCheck className="h-3 w-3" />30-Day Money Back Guarantee</p>

        <p className="mt-6 text-center text-xs font-bold uppercase tracking-[0.25em]">Bundle & Save</p>
        <div className="mt-3 space-y-3">
          {bundles.map((b) => {
            const selected = units === b.n;
            return <div key={b.n} className={`relative rounded-2xl border-2 p-4 transition-colors ${selected ? 'border-foreground bg-secondary' : 'border-border'}`}>
              {b.badge && <span className="absolute -top-3 right-4 rounded-full bg-foreground px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-background">{b.badge}</span>}
              <button type="button" onClick={() => setUnits(b.n)} aria-pressed={selected} className="flex w-full items-center gap-3 text-left">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${selected ? 'border-foreground bg-foreground text-background' : 'border-border'}`}>{selected && <Check className="h-3 w-3" />}</span>
                <span className="min-w-0 flex-1"><span className="block text-base font-bold">{b.title}</span><span className="block text-xs text-muted-foreground">{b.note}</span></span>
                <span className="text-right" data-no-translate><span className="block text-lg font-bold">{money(OFFER.price * b.n)}</span><span className="block text-xs text-muted-foreground line-through">{money(OFFER.compareAt * b.n)}</span></span>
              </button>
              {selected && BACK_BRACE_SIZES.length > 1 && <div className="mt-3 space-y-2 border-t border-border pt-3">
                {Array.from({ length: b.n }, (_, i) => <div key={i} className="flex items-center gap-2">
                  {b.n > 1 && <span className="w-6 text-xs font-bold text-muted-foreground">#{i + 1}</span>}
                  <span className="text-xs uppercase tracking-wider">Size</span>
                  <div className="ml-auto flex gap-2">
                    {BACK_BRACE_SIZES.map((s) => <button key={s.id} type="button" onClick={() => setSize(i, s.id)} aria-pressed={sizes[i] === s.id} className={`rounded-full border px-4 py-1.5 text-xs font-semibold ${sizes[i] === s.id ? 'border-foreground bg-foreground text-background' : 'border-border bg-background'}`} data-no-translate>{s.label}</button>)}
                  </div>
                </div>)}
              </div>}
            </div>;
          })}
        </div>
        <a href="#brace-size" className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground underline underline-offset-2"><Ruler className="h-3.5 w-3.5" />Size guide</a>

        <ProductPurchaseButton showBenefits benefitsTranslatable belowButton={unavailable} trustLine="who wear it every day." onClick={buy} disabled={!ready || buying} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><Lock className="h-3 w-3" />Encrypted payment · SSL protected</p>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-border pt-5 text-center">
          {[{ Icon: Truck, t: shipping }, { Icon: Headphones, t: 'Customer Support' }, { Icon: ShieldCheck, t: 'Secure Payments' }].map(({ Icon, t }) => <div key={t}><Icon className="mx-auto mb-1 h-4 w-4" /><p className="text-[10px] uppercase tracking-wider">{t}</p></div>)}
        </div>

        <div className="mt-6 space-y-3">
          <div className="rounded-2xl bg-secondary p-4">
            <p className="flex items-center gap-2 text-sm font-bold"><Truck className="h-4 w-4" />Fast & Tracked Shipping</p>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-muted-foreground">
              <li>• Order Processing: within 24 hours</li>
              <li>• Dispatch: within 2 business days</li>
              <li>• Shipment Tracking: live tracking link sent via email upon dispatch</li>
            </ul>
          </div>
          <div className="rounded-2xl bg-secondary p-4">
            <p className="flex items-center gap-2 text-sm font-bold"><RotateCcw className="h-4 w-4" />30-Day Money Back Guarantee</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Request a return within 30 days of receiving your brace — unused, in its original packaging.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="bg-secondary py-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 md:grid-cols-4">
        {HIGHLIGHTS.map(({ Icon, title, text }) => <div key={title} className="text-center"><Icon className="mx-auto h-6 w-6" /><p className="mt-2 text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p></div>)}
      </div>
    </section>

    <section className="mx-auto max-w-5xl px-4 py-12 lg:py-16">
      <p className="text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Designed for Relief</p>
      <h2 className="mt-3 text-center font-serif text-3xl leading-[1.1] sm:text-4xl">Built Specifically for Sciatica & Back Pain</h2>
      <p className="mx-auto mt-4 max-w-2xl text-center text-base leading-relaxed text-muted-foreground">Long hours at a desk, standing all day, lifting and bending — your lower back carries it all. True Joint gives it the support it’s been missing, without bulky, uncomfortable braces.</p>

      <div className="mt-10 space-y-12 lg:mt-14 lg:space-y-20">
        {STORY.map((block, i) => <article key={block.title} className="grid items-center gap-5 md:grid-cols-2 md:gap-12">
          {block.media.type === 'video'
            ? <video src={block.media.src} poster={block.media.poster} autoPlay muted loop playsInline preload="metadata" aria-label={block.title} className={`mx-auto aspect-[9/16] max-h-[560px] w-full max-w-sm rounded-3xl bg-secondary object-cover ${i % 2 ? 'md:order-2' : ''}`} />
            : <img src={block.media.src} alt={block.title} loading="lazy" className={`w-full rounded-3xl bg-secondary ${i % 2 ? 'md:order-2' : ''}`} />}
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

    <section className="bg-secondary py-12 lg:py-16">
      <div className="mx-auto max-w-3xl px-4">
        <p className="text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Before & After</p>
        <h2 className="mt-3 text-center font-serif text-3xl leading-tight sm:text-4xl">Stand Taller, Move Freer</h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-muted-foreground">Drag the slider to see the difference proper lumbar support makes to your posture.</p>
        <div className="mt-6"><BeforeAfter /></div>
      </div>
    </section>

    <section className="mx-auto max-w-4xl px-4 py-12 lg:py-16">
      <h2 className="text-center font-serif text-3xl leading-tight sm:text-4xl">3-Step Back Pain Relief at Home</h2>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm leading-relaxed text-muted-foreground">Simple support in minutes. Wrap, secure and tighten for a comfortable custom fit.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {STEPS.map(([t, d], i) => <div key={t} className="rounded-2xl bg-secondary p-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">{i + 1}</span>
          <p className="mt-3 font-semibold">{t}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{d}</p>
        </div>)}
      </div>

      <div id="brace-size" className="mt-12 scroll-mt-4">
        <h3 className="text-center text-sm font-bold uppercase tracking-[0.25em]">Size Guide</h3>
        <div className="mt-4 grid gap-3">
          {BACK_BRACE_SIZES.map((s) => <div key={s.id} className="rounded-2xl border border-border p-4 text-center">
            <p className="text-lg font-bold" data-no-translate>{s.label}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.waist}</p>
            <p className="text-sm text-muted-foreground">{s.weight}</p>
          </div>)}
        </div>
      </div>
    </section>

    <section id="brace-reviews" className="scroll-mt-4 bg-secondary py-12 lg:py-16">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">What customers say</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">Customer Reviews</h2>
        <div className="mx-auto mt-6 inline-flex flex-col items-center rounded-3xl bg-background px-8 py-5">
          <Stars className="h-5 w-5" />
          <p className="mt-2 text-xs text-muted-foreground"><span data-no-translate>{totalReviews}</span> Reviews</p>
        </div>
        <div className="mt-8 grid gap-4 text-left md:grid-cols-2">
          {BACK_BRACE_REVIEWS.map((r) => <article key={r.name} className="flex flex-col rounded-2xl bg-background p-5">
            <Quote className="h-5 w-5 text-muted-foreground/50" />
            <Stars className="mt-2 h-3.5 w-3.5" />
            <h3 className="mt-2 text-sm font-semibold">{r.title}</h3>
            <p className="mt-1 flex-1 text-sm leading-relaxed text-foreground/80">{r.body}</p>
            <div className="mt-4 flex items-center gap-3 border-t border-border pt-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold" data-no-translate>{r.name.charAt(0).toUpperCase()}</span>
              <p className="text-sm font-semibold" data-no-translate>{r.name}</p>
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-2xl px-4 py-12">
      <h2 className="mb-6 text-center font-serif text-3xl leading-tight sm:text-4xl">Frequently Asked Questions</h2>
      {FAQS.map(([q, a]) => <FAQItem key={q} q={q} a={a} />)}
      <p className="mt-6 text-center text-[11px] leading-relaxed text-muted-foreground">This brace is a support product and does not replace medical advice. If pain persists, please consult a healthcare professional.</p>
    </section>

    <section className="bg-foreground py-12 text-background">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Save {backBraceDiscountPercent()}% Today</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-5xl">Give Your Back the Support It Deserves</h2>
        <p className="mt-3 text-base opacity-80"><span className="line-through" data-no-translate>{compareAt}</span> <span data-no-translate>{price}</span> · 30-Day Money Back Guarantee</p>
        <ProductPurchaseButton onClick={buy} disabled={!ready || buying} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:w-auto sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] opacity-70"><Lock className="h-3 w-3" />Secure encrypted checkout</p>
      </div>
    </section>

    <EilikFooter tagline="Everyday support essentials for a stronger, more comfortable back." guarantee={{ title: 'Satisfaction Guarantee', text: 'Refund or replacement for damaged items.' }} returns={{ title: '30-Day Returns', text: 'Money back guarantee.' }} />

    {showSticky && <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 py-3 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <img src={b1.url} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-secondary object-cover" />
        <div className="min-w-0"><p className="truncate text-xs font-semibold">{units === 2 ? 'Buy 2' : 'Back Brace'} · <span data-no-translate>{chosen.map((s) => BACK_BRACE_SIZES.find((x) => x.id === s)?.label).join(' + ')}</span></p><p className="text-xs text-muted-foreground" data-no-translate>{money(OFFER.price * units)}</p></div>
        <ProductPurchaseButton onClick={buy} disabled={!ready || buying} className="ml-auto flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:flex-none"><Lock className="h-4 w-4" />{buying ? 'Opening…' : 'Checkout'}</ProductPurchaseButton>
      </div>
    </div>}
  </div>;
}
