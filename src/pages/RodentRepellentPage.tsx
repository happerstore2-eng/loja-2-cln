import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronLeft, ChevronRight, Gift, Headphones, Leaf, Lock, Minus, PawPrint, Plus, RotateCcw, ShieldCheck, Timer, Truck, X, Box } from 'lucide-react';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { EilikFooter, EilikHeader } from '@/components/EilikLayout';
import { configuredVariantId, getActiveLuxuryConfig, invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { RODENT_REPELLENT_OFFER, formatRodentPrice, rodentDiscountPercent } from '@/lib/rodentRepellentOffer';
import { createRodentRepellentCheckout } from '@/lib/rodentRepellentCheckout';
import { useLocaleStore } from '@/stores/localeStore';
import { useLocalShippingLabel } from '@/components/LocalShippingLabel';
import p1 from '@/assets/rodent-repellent/photo-1.jpg.asset.json';
import p2 from '@/assets/rodent-repellent/photo-2.jpg.asset.json';
import p3 from '@/assets/rodent-repellent/photo-3.jpg.asset.json';
import p4 from '@/assets/rodent-repellent/photo-4.jpg.asset.json';
import p5 from '@/assets/rodent-repellent/photo-5.jpg.asset.json';
import p6 from '@/assets/rodent-repellent/photo-6.jpg.asset.json';

const GALLERY = [p1, p2, p3, p4, p5, p6].map((a) => a.url);
const DETAILS = [p2, p3, p4, p5, p6].map((a) => a.url);
const OFFER = RODENT_REPELLENT_OFFER;

const KEY_FEATURES = [
  ['Powerful Odour Barrier', 'Advanced essential-oil formula with a strong scent that rodents and pests can’t stand.'],
  ['Fast Action', 'Designed to drive rodents away quickly and effectively.'],
  ['All-Weather Use', 'Durable formulation works in various indoor and sheltered outdoor environments.'],
  ['Easy to Use', 'Simple placement for maximum coverage and monitoring.'],
] as const;

const HIGHLIGHTS = [
  { Icon: Leaf, title: 'Plant-Based Oils', text: 'Peppermint, lemongrass, cedarwood & rosemary.' },
  { Icon: PawPrint, title: 'Pet Safe', text: 'Non-toxic, smell-based repellent.' },
  { Icon: Box, title: '10 ft³ Coverage', text: 'Per pouch, optimised for enclosed spaces.' },
  { Icon: Timer, title: 'Up to 90 Days', text: 'Long-lasting protection per pouch.' },
];

const SPECS = [
  ['Product Type', 'Rodent & pest repellent pouches'],
  ['Target Pests', 'Rats, mice, squirrels, cockroaches, spiders and ants'],
  ['Formulation', 'Essential-oil scent tablets (peppermint, lemongrass, cedarwood, rosemary, citric acid)'],
  ['Coverage', '10 ft³ per pouch'],
  ['Duration', 'Up to 90 days per pouch'],
  ['This Offer', `${OFFER.boxes} boxes × ${OFFER.pouchesPerBox} pouches (${OFFER.boxes * OFFER.pouchesPerBox} pouches)`],
  ['Safety', 'Follow label instructions carefully · keep out of reach of children'],
];

const COMPARE = [
  ['Premium Curated Quality', 'Sourced only from verified, high-standard manufacturers'],
  ['Fast Dispatch', 'Dispatched within 2 business days with tracking'],
  ['Hassle-Free Returns', '14-day returns and exchanges from delivery'],
  ['Dedicated Customer Support', 'Real people standing by to resolve any issue'],
] as const;

const FAQS = [
  ['How long until my order arrives?', 'Orders are processed within 24 hours and dispatched within 2 business days. Tracking details are emailed to you as soon as your order ships.'],
  ['What does “Buy 1 Get 2 Free” include?', `You pay for one box and receive ${OFFER.boxes} boxes in total — ${OFFER.boxes * OFFER.pouchesPerBox} repellent pouches to protect your kitchen, attic, basement and garage.`],
  ['Where should I place the pouches?', 'Place them in concealed spots where pests are active: under sinks, behind appliances, in cupboards, attics, basements and garages. Each pouch covers about 10 ft³.'],
  ['How long does each pouch last?', 'Protection lasts up to 90 days. Replace as needed to maintain continued effectiveness.'],
  ['What is your return policy?', 'We offer 14-day returns for unused items in their original packaging. Contact our support team and we will assist you.'],
  ['Is my checkout and payment secure?', 'Yes. Our checkout uses industry-standard 256-bit SSL encryption to protect your personal and financial details. We accept all major payment methods.'],
  ['Do you offer a satisfaction guarantee?', 'Absolutely. If you receive a damaged or defective item, contact us and we will process a full refund or free replacement.'],
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="w-full border-b border-border py-4 text-left">
    <span className="flex items-center justify-between gap-4"><span className="text-sm font-medium">{q}</span><ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} /></span>
    {open && <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{a}</span>}
  </button>;
}

export default function RodentRepellentPage() {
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
  const money = (usd: number) => formatRodentPrice(usd, currency);
  const price = money(OFFER.price);
  const compareAt = money(OFFER.compareAt);
  const shipping = useLocalShippingLabel();

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      invalidateLuxuryCheckoutCache();
      const cfg = await getActiveLuxuryConfig();
      if (!cancelled) setReady(Boolean(cfg.domain && configuredVariantId(cfg, OFFER.key)));
    };
    void refresh();
    window.addEventListener('focus', refresh);
    return () => { cancelled = true; window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Powerful Professional Rodent Repellent — Buy 1 Get 2 Free | Panthari';
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute('content', 'Professional rodent & pest repellent pouches for indoor and outdoor control. Buy 1 Get 2 Free — 3 boxes for US$39.');
    return () => { document.title = previousTitle; if (previousDescription) meta?.setAttribute('content', previousDescription); };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById('rodent-buy');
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
      window.location.assign(await createRodentRepellentCheckout(qty, useLocaleStore.getState().country));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to open checkout.');
      setBuying(false);
    }
  };
  const label = buying ? 'Opening checkout…' : 'Secure Checkout';
  const unavailable = (!ready || error) && <p className="mt-2 text-center text-xs text-muted-foreground" role="status">{error || 'Checkout for this bundle is temporarily unavailable.'}</p>;

  return <div className="eilik-page min-h-screen bg-background pb-20 text-foreground">
    <EilikHeader message={`Buy 1 Get 2 Free · ${OFFER.boxes} Boxes for ${price} · ${shipping}`} />

    <section id="rodent-buy" className="mx-auto grid max-w-6xl gap-6 px-4 py-5 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-12">
      <div className="min-w-0">
        <div className="overflow-hidden rounded-2xl bg-secondary">
          <div className="relative aspect-square" onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (touchX.current === null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
            <img src={GALLERY[active]} alt={`${OFFER.name} photo ${active + 1}`} fetchPriority="high" className="h-full w-full object-contain" />
            <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-sale px-3 py-1.5 text-xs font-bold text-sale-foreground"><Gift className="h-3.5 w-3.5" />Buy 1 Get 2 Free</span>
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
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Indoor & Outdoor Pest Control</p>
        <h1 className="mt-2 font-serif text-3xl leading-[1.08] lg:text-5xl">Powerful Professional Rodent Repellent</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">Fast Action for Indoor/Outdoor Control. Keep your home safe and rodent-free.</p>

        <div className="mt-4 flex flex-wrap items-baseline gap-3" data-no-translate>
          <span className="text-xl text-muted-foreground line-through sm:text-2xl">{compareAt}</span>
          <span className="text-4xl font-semibold sm:text-5xl">{price}</span>
          <span className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold uppercase text-sale-foreground">-{rodentDiscountPercent()}%</span>
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground"><Truck className="h-3 w-3" />{shipping}</p>

        <p className="mt-6 text-center text-xs font-bold uppercase tracking-[0.25em]">Bundle & Save</p>
        <div className="relative mt-3 rounded-2xl border-2 border-foreground bg-secondary p-4">
          <span className="absolute -top-3 right-4 rounded-full bg-foreground px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-background">Most Popular</span>
          <div className="flex items-center gap-3">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-foreground text-background"><Check className="h-3 w-3" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold">Buy 1 Get 2 Free</p>
              <p className="text-xs text-muted-foreground">{OFFER.boxes} Boxes · Severe Infestation — full home protection for kitchen, attic and basement.</p>
            </div>
            <div className="text-right" data-no-translate>
              <p className="text-lg font-bold">{price}</p>
              <p className="text-xs text-muted-foreground line-through">{compareAt}</p>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] font-semibold uppercase tracking-wider">
            <span className="rounded-lg bg-background py-2">1 Box Paid</span>
            <span className="rounded-lg bg-background py-2 text-checkout-soft">+1 Free</span>
            <span className="rounded-lg bg-background py-2 text-checkout-soft">+1 Free</span>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <span className="text-xs uppercase tracking-wider">Quantity</span>
          <div className="flex items-center rounded-full border border-border">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-9 w-9 items-center justify-center"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-9 text-center text-sm" aria-live="polite">{qty}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(10, qty + 1))} className="flex h-9 w-9 items-center justify-center"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          {qty > 1 && <span className="text-xs text-muted-foreground">Total <span data-no-translate>{money(OFFER.price * qty)}</span></span>}
        </div>

        <ProductPurchaseButton showBenefits benefitsTranslatable belowButton={unavailable} trustLine="who protected their homes." onClick={buy} disabled={!ready || buying} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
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
            <p className="flex items-center gap-2 text-sm font-bold"><RotateCcw className="h-4 w-4" />14-Day Hassle-Free Returns</p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Return or exchange unused items in their original packaging within 14 days of delivery.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="bg-secondary py-8">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-5 px-4 md:grid-cols-4">
        {HIGHLIGHTS.map(({ Icon, title, text }) => <div key={title} className="text-center"><Icon className="mx-auto h-6 w-6" /><p className="mt-2 text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p></div>)}
      </div>
    </section>

    <section className="mx-auto max-w-3xl px-4 py-12 lg:py-16">
      <h2 className="text-center font-serif text-3xl leading-[1.1] sm:text-4xl">Effective Rodent Control Solution — Quick & Powerful</h2>
      <p className="mt-4 text-center text-base leading-relaxed text-muted-foreground">Keep your home safe and rodent-free with our professional-grade rodent repellent. Specially formulated for a strong, long-lasting scent barrier and fast action.</p>
      <h3 className="mt-10 text-sm font-bold uppercase tracking-wider">✨ Key Features</h3>
      <ul className="mt-4 space-y-3">
        {KEY_FEATURES.map(([t, d]) => <li key={t} className="flex gap-3 rounded-2xl bg-secondary p-4 text-sm leading-relaxed"><Check className="mt-0.5 h-4 w-4 shrink-0" /><span><strong>{t}:</strong> <span className="text-muted-foreground">{d}</span></span></li>)}
      </ul>
      <h3 className="mt-10 text-sm font-bold uppercase tracking-wider">📦 Specifications</h3>
      <dl className="mt-4 overflow-hidden rounded-2xl border border-border text-sm">
        {SPECS.map(([k, v]) => <div key={k} className="grid grid-cols-[38%_1fr] border-b border-border last:border-0"><dt className="border-r border-border bg-secondary px-4 py-3 font-semibold">{k}</dt><dd className="px-4 py-3">{v}</dd></div>)}
      </dl>
    </section>

    <section className="mx-auto max-w-2xl space-y-3 px-4 pb-12">
      {DETAILS.map((src, i) => <img key={src} src={src} alt={`Product detail ${i + 1}`} loading="lazy" className="w-full rounded-3xl bg-secondary" />)}
    </section>

    <section className="bg-secondary py-12 lg:py-16">
      <div className="mx-auto max-w-3xl px-4">
        <h2 className="text-center font-serif text-3xl leading-tight sm:text-4xl">Why Smart Shoppers Choose Panthari</h2>
        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-background text-sm">
          <div className="grid grid-cols-[1fr_72px_72px] border-b border-border bg-foreground text-[10px] font-bold uppercase tracking-wider text-background sm:grid-cols-[1fr_110px_110px]">
            <span className="px-4 py-3" />
            <span className="px-1 py-3 text-center" data-no-translate>Panthari</span>
            <span className="break-words px-1 py-3 text-center leading-tight [hyphens:auto]">Others</span>
          </div>
          {COMPARE.map(([t, d]) => <div key={t} className="grid grid-cols-[1fr_72px_72px] items-center border-b border-border last:border-0 sm:grid-cols-[1fr_110px_110px]">
            <div className="px-4 py-3"><p className="font-semibold">{t}</p><p className="mt-0.5 text-xs text-muted-foreground">{d}</p></div>
            <span className="flex justify-center"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-checkout-soft text-checkout-soft-foreground"><Check className="h-3.5 w-3.5" /></span></span>
            <span className="flex justify-center"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-muted-foreground"><X className="h-3.5 w-3.5" /></span></span>
          </div>)}
        </div>
      </div>
    </section>

    <section className="mx-auto max-w-2xl px-4 py-12">
      <h2 className="mb-6 text-center font-serif text-3xl leading-tight sm:text-4xl">Frequently Asked Questions</h2>
      {FAQS.map(([q, a]) => <FAQItem key={q} q={q} a={a} />)}
    </section>

    <section className="bg-foreground py-12 text-background">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Buy 1 Get 2 Free</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-5xl">{OFFER.boxes} Boxes — <span data-no-translate>{price}</span></h2>
        <p className="mt-3 text-base opacity-80"><span className="line-through" data-no-translate>{compareAt}</span> · {OFFER.boxes * OFFER.pouchesPerBox} pouches for full home protection.</p>
        <ProductPurchaseButton onClick={buy} disabled={!ready || buying} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:w-auto sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] opacity-70"><Lock className="h-3 w-3" />Secure encrypted checkout</p>
      </div>
    </section>

    <EilikFooter tagline="Smart home essentials that keep every room clean, safe and pest-free." guarantee={{ title: 'Satisfaction Guarantee', text: 'Refund or replacement for damaged items.' }} />

    {showSticky && <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 py-3 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <img src={p1.url} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-secondary object-cover" />
        <div className="min-w-0"><p className="truncate text-xs font-semibold">Buy 1 Get 2 Free</p><p className="text-xs text-muted-foreground" data-no-translate>{price}</p></div>
        <ProductPurchaseButton onClick={buy} disabled={!ready || buying} className="ml-auto flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:flex-none"><Lock className="h-4 w-4" />{buying ? 'Opening…' : 'Checkout'}</ProductPurchaseButton>
      </div>
    </div>}
  </div>;
}
