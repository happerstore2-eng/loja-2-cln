import { useEffect, useState } from 'react';
import { ChevronDown, Gift, Star, Lock, Minus, Plus, RotateCcw, ShieldCheck, Sparkles, Truck, Wifi, BatteryCharging, Smile } from 'lucide-react';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { EilikFooter, EilikHeader } from '@/components/EilikLayout';
import { configuredVariantId, getActiveLuxuryConfig, invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { EILIK_COLORS, EILIK_OFFER, eilikColor, formatEilikPrice, type EilikColorId } from '@/lib/eilikOffer';
import { useLocaleStore } from '@/stores/localeStore';
import { convertPrice, currencies } from '@/lib/currency';
import { useLocalShippingLabel } from '@/components/LocalShippingLabel';
import { createEilikCheckout } from '@/lib/eilikCheckout';
import blueMain from '@/assets/eilik/blue-main.png.asset.json';
import g1 from '@/assets/eilik/g1.jpg.asset.json';
import g2 from '@/assets/eilik/g2.jpg.asset.json';
import g3 from '@/assets/eilik/g3.jpg.asset.json';
import g4 from '@/assets/eilik/g4.jpg.asset.json';
import g5 from '@/assets/eilik/g5.jpg.asset.json';
import g7 from '@/assets/eilik/g7.jpg.asset.json';
import m1 from '@/assets/eilik/m1.jpg.asset.json';
import m2 from '@/assets/eilik/m2.jpg.asset.json';
import m3 from '@/assets/eilik/m3.jpg.asset.json';
import m4 from '@/assets/eilik/m4.jpg.asset.json';
import idle from '@/assets/eilik/idle.jpg.asset.json';
import games from '@/assets/eilik/games.jpg.asset.json';
import world from '@/assets/eilik/world.jpg.asset.json';
import pinkMain from '@/assets/eilik/pink-main.png.asset.json';
import pm1 from '@/assets/eilik/pink-m1.jpg.asset.json';
import pm2 from '@/assets/eilik/pink-m2.jpg.asset.json';
import pm3 from '@/assets/eilik/pink-m3.jpg.asset.json';
import pm4 from '@/assets/eilik/pink-m4.jpg.asset.json';
import pc1 from '@/assets/eilik/pink-pc1.jpg.asset.json';
import pc2 from '@/assets/eilik/pink-pc2.jpg.asset.json';
import pc3 from '@/assets/eilik/pink-pc3.jpg.asset.json';
import pc4 from '@/assets/eilik/pink-pc4.jpg.asset.json';
import pc5 from '@/assets/eilik/pink-pc5.jpg.asset.json';
import pc7 from '@/assets/eilik/pink-pc7.jpg.asset.json';
import flyballPhoto from '@/assets/flyball/led.png.asset.json';
import video0 from '@/assets/eilik/video-0.mp4.asset.json';
import video1 from '@/assets/eilik/video-1.mp4.asset.json';
import video2 from '@/assets/eilik/video-2.mp4.asset.json';
import video3 from '@/assets/eilik/video-3.mp4.asset.json';
import poster0 from '@/assets/eilik/poster-0.jpg.asset.json';
import poster1 from '@/assets/eilik/poster-1.jpg.asset.json';
import poster2 from '@/assets/eilik/poster-2.jpg.asset.json';
import poster3 from '@/assets/eilik/poster-3.jpg.asset.json';
import { EILIK_TESTIMONIALS } from '@/lib/eilikTestimonials';
import { EilikRatingLine, EilikReviewsSection } from '@/components/EilikReviews';

const PRODUCT_VIDEOS = [[video1.url, poster1.url], [video2.url, poster2.url], [video3.url, poster3.url]];

/** Every image set follows the selected colour so Pink never shows Blue-only photos. */
const MEDIA: Record<EilikColorId, { swatch: string; gallery: string[]; slides: string[]; idle: string; games: string; world: string }> = {
  blue: { swatch: blueMain.url, gallery: [blueMain, g1, g2, g3, g4, g5, g7].map((a) => a.url), slides: [m1, m2, m3, m4].map((a) => a.url), idle: idle.url, games: games.url, world: world.url },
  pink: { swatch: pinkMain.url, gallery: [pinkMain, pm1, pm2, pm3, pm4, g5, world].map((a) => a.url), slides: [pc3, pc5, pc7, pc4].map((a) => a.url), idle: pc2.url, games: pc1.url, world: world.url },
};

const SLIDE_TEXT = [
  ['That Feels Nice.', 'A soft touch on the head can bring out Eilik’s happiest side.'],
  ['Always Curious.', 'Eilik notices the little things around it — and reacts in its own adorable way.'],
  ['Eilik Can Get Used to the Way You Treat It', 'Keep rubbing Eilik’s back, and those grumpy moods may start showing up more often.'],
  ['Eilik isn’t always brave.', 'Pick Eilik up, and watch those tiny nerves kick in.'],
];

const DESCRIPTION = [
  ['Bring more life to your desk.', 'Meet Eilik – your little robot friend with personality. With loving animations, expressive reactions, and playful interactions, Eilik brings more joy to your everyday life — on your desk, at your workspace, or by your bedside.'],
  ['Every interaction brings a new surprise.', 'Give Eilik a gentle touch, pick it up, or play together, and it responds with expressive animations, charming expressions, and playful reactions. Every interaction reveals more of its personality.'],
  ['Ready for little moments, right away.', 'Eilik is ready to interact right out of the box – no complicated setup required. A simple touch is all it takes.'],
  ['Even more fun together.', 'Bring two or more Eiliks together and watch them interact in their own playful ways — playing, dancing, teasing, and creating fun moments with friends, family, or as a couple.'],
];

const LOVE = ['Expressive OLED face with dozens of emotions', 'Touch-sensitive head, back and body', 'Idle animations: draws, cooks, daydreams', 'Built-in mini games for quick breaks', 'Works without WiFi — ready out of the box', 'USB-C charging, full charge in 1 hour'];

const FEATURES = [
  { key: 'idle' as const, eyebrow: 'Idle Animations', title: 'Little Moments, Endless Personality', text: 'Even when you’re not playing, Eilik surprises you. Watch it draw, cook, investigate, daydream, and express its little emotions. Every idle moment brings a new glimpse of its personality.' },
  { key: 'games' as const, eyebrow: 'Mini Games', title: 'Play a Little, Laugh a Lot', text: 'From playful challenges to interactive mini-games, Eilik is always ready for a little fun. Take a break, test your skills, and enjoy spontaneous moments of play with your little companion.' },
  { key: 'world' as const, eyebrow: 'More Possibilities Await', title: 'A Bigger World Keeps Growing', text: 'Eilik is more than a little robot. It’s the start of a bigger world full of new experiences, with regular updates bringing new animations, games, and surprises along the way.' },
];

const HIGHLIGHTS = [
  { Icon: Smile, title: 'Real Personality', text: 'Happy, grumpy, shy — Eilik reacts to how you treat it.' },
  { Icon: Wifi, title: 'No WiFi Needed', text: 'Works straight out of the box, no app or setup.' },
  { Icon: BatteryCharging, title: 'USB-C Charging', text: '1 hour to charge, about 1.5 hours of play.' },
  { Icon: Gift, title: 'The Perfect Gift', text: 'A desk friend for kids, teens and adults.' },
];

const FAQS = [
  ['Is Eilik rechargeable via USB or using a normal battery?', 'Eilik can be charged through a USB-C port. A full charge takes about 1 hour.'],
  ['Is WiFi or Internet required to use Eilik?', 'No. Eilik works without WiFi or Internet.'],
  ['If I don’t interact with Eilik, what will Eilik do?', 'Without interaction, Eilik goes into standby after 1 minute and makes spontaneous expressions and actions. It enters sleep after 15 minutes and shuts down automatically after 30 minutes.'],
  ['Can two Eiliks play together?', 'Yes. Bring two or more Eiliks together and they interact with each other — playing, dancing and teasing.'],
  ['How long does delivery take?', 'Orders are processed within 24 hours and dispatched within 2 business days, with tracking sent by email.'],
  ['What is your return policy?', '14-day returns and exchanges from the date of delivery, in original condition with all packaging and accessories.'],
  ['Is there a warranty?', '180-day limited warranty against eligible hardware defects under normal use, with free repair or replacement for confirmed manufacturing defects.'],
];

const SPECS = [
  ['Size', '108 x 105 x 133 mm'], ['Weight', '230g (8 oz)'], ['Display', '1.54″ 128 x 64 OLED'], ['Servo', 'EM3 x 4'],
  ['Speaker', '3W'], ['Port', 'USB Type-C'], ['Battery', '450 mAh, 1.5 hours'], ['Charging Time', '1 hour'],
  ['Input', '5V 1A'], ['Materials', 'High-strength Polycarbonate'],
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="w-full border-b border-border py-4 text-left">
    <span className="flex items-center justify-between gap-4"><span className="text-sm font-medium">{q}</span><ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} /></span>
    {open && <span className="mt-2 block text-sm leading-relaxed text-muted-foreground">{a}</span>}
  </button>;
}

export default function EilikPage() {
  const [color, setColor] = useState<EilikColorId>('blue');
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);
  const [slide, setSlide] = useState(0);
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [showSticky, setShowSticky] = useState(false);
  const media = MEDIA[color];
  const selected = eilikColor(color);
  const checkoutReady = Boolean(ready[selected.key]);
  const currency = useLocaleStore((s) => s.currency);
  useLocaleStore((s) => s.ratesVersion);
  const money = (usd: number) => formatEilikPrice(usd, currency);
  const price = money(EILIK_OFFER.price);
  const compareAt = formatEilikPrice(EILIK_OFFER.compareAt, currency, EILIK_OFFER.compareAtCurrency);
  const giftWorth = formatEilikPrice(EILIK_OFFER.gift.worth, currency, EILIK_OFFER.gift.currency);
  const shipping = useLocalShippingLabel();

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      invalidateLuxuryCheckoutCache();
      const cfg = await getActiveLuxuryConfig();
      if (!cancelled) setReady(Object.fromEntries(EILIK_COLORS.map((c) => [c.key, Boolean(cfg.domain && configuredVariantId(cfg, c.key))])));
    };
    void refresh();
    window.addEventListener('focus', refresh);
    return () => { cancelled = true; window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Eilik Desk Robot Companion — US$79 | Panthari';
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute('content', 'Meet Eilik, the little desk robot with personality, in Blue or Pink. Now US$79 with a free Flyball and local delivery.');
    return () => { document.title = previousTitle; if (previousDescription) meta?.setAttribute('content', previousDescription); };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((s) => (s + 1) % SLIDE_TEXT.length), 4500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById('eilik-buy');
      if (el) setShowSticky(el.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const pickColor = (id: EilikColorId) => { setColor(id); setActive(0); setError(''); };
  const buy = async () => {
    if (buying || !checkoutReady) return;
    setBuying(true);
    setError('');
    try {
      window.location.assign(await createEilikCheckout(color, qty, useLocaleStore.getState().country));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to open checkout.');
      setBuying(false);
    }
  };
  const label = buying ? 'Opening checkout…' : 'Secure Checkout';
  const unavailable = (!checkoutReady || error) && <p className="mt-2 text-center text-xs text-muted-foreground" role="status">{error || `Checkout for ${selected.name} is temporarily unavailable.`}</p>;

  return <div className="eilik-page min-h-screen bg-background pb-20 text-foreground">
    <EilikHeader message={`Eilik Sale · Now ${price} · Free Flyball Gift Worth ${giftWorth} · ${shipping}`} />

    <section id="eilik-buy" className="mx-auto grid max-w-6xl gap-6 px-4 py-5 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-12">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary">
          <img src={media.gallery[active]} alt={active === 0 ? selected.name : `${selected.name} lifestyle photo ${active}`} fetchPriority="high" className={`h-full w-full ${active === 0 ? 'object-contain' : 'object-cover'}`} />
          <span className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-sale px-3 py-1.5 text-xs font-bold text-sale-foreground"><Gift className="h-3.5 w-3.5" />Free Flyball Gift</span>
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {media.gallery.map((src, i) => <button key={src} type="button" onClick={() => setActive(i)} aria-label={`Photo ${i + 1}`} aria-pressed={active === i} className={`aspect-square overflow-hidden rounded-lg border-2 bg-secondary ${active === i ? 'border-foreground' : 'border-transparent'}`}><img src={src} alt="" loading="lazy" className={`h-full w-full ${i === 0 ? 'object-contain' : 'object-cover'}`} /></button>)}
        </div>
      </div>

      <div className="flex flex-col">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Desk Robot Companion</p>
        <h1 className="mt-2 font-serif text-4xl leading-[1.05] lg:text-6xl">{selected.name}</h1>
        <EilikRatingLine />
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">Your little robot friend with personality. Expressive, playful and ready out of the box.</p>

        <div className="mt-4 flex flex-wrap items-baseline gap-3" data-no-translate>
          <span className="text-xl text-muted-foreground line-through sm:text-2xl">{compareAt}</span>
          <span className="text-4xl font-semibold sm:text-5xl">{price}</span>
          <span className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold uppercase text-sale-foreground">-{Math.round((1 - convertPrice(EILIK_OFFER.price, currency) / (currency === 'GBP' ? EILIK_OFFER.compareAt : convertPrice(EILIK_OFFER.compareAt / currencies.GBP.rate, currency))) * 100)}%</span>
        </div>
        <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted-foreground"><Truck className="h-3 w-3" />{shipping}</p>

        <div className="mt-6">
          <p className="text-xs uppercase tracking-wider">Colour: <span className="font-semibold normal-case tracking-normal">{selected.option}</span></p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {EILIK_COLORS.map((c) => <button key={c.id} type="button" onClick={() => pickColor(c.id)} aria-pressed={color === c.id} className={`flex items-center gap-3 rounded-2xl border-2 p-2 text-left transition ${color === c.id ? 'border-foreground bg-secondary' : 'border-border'}`}>
              <img src={MEDIA[c.id].swatch} alt="" className="h-14 w-14 shrink-0 rounded-xl bg-background object-contain" />
              <span><span className="block text-sm font-semibold">{c.name}</span><span className={`mt-1 block h-2 w-10 rounded-full ${c.id === 'blue' ? 'bg-eilik-blue' : 'bg-eilik-pink'}`} /></span>
            </button>)}
          </div>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <span className="text-xs uppercase tracking-wider">Quantity</span>
          <div className="flex items-center rounded-full border border-border">
            <button type="button" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-9 w-9 items-center justify-center"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-9 text-center text-sm" aria-live="polite">{qty}</span>
            <button type="button" aria-label="Increase quantity" onClick={() => setQty(Math.min(10, qty + 1))} className="flex h-9 w-9 items-center justify-center"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          {qty > 1 && <span className="text-xs text-muted-foreground">Total <span data-no-translate>{money(EILIK_OFFER.price * qty)}</span></span>}
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl border-2 border-foreground bg-secondary p-3">
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-background"><img src={flyballPhoto.url} alt="Free Flyball LED Flying Ball" className="h-full w-full object-cover" /></div>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.25em]"><Gift className="h-3.5 w-3.5" />Free Gift Included</p>
            <p className="mt-0.5 font-serif text-base leading-tight">{EILIK_OFFER.gift.name}</p>
            <p className="mt-0.5 text-[11px] leading-snug"><span className="text-muted-foreground line-through" data-no-translate>{giftWorth}</span> <strong className="text-checkout-soft">FREE</strong> <span className="text-muted-foreground">with every Eilik</span></p>
          </div>
        </div>

        <ProductPurchaseButton showBenefits benefitsTranslatable belowButton={unavailable} trustLine="who brought a little more personality to their desk." onClick={buy} disabled={!checkoutReady || buying} className="mt-5 flex w-full items-center justify-center gap-2 rounded-full py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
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

    <section className="py-12 lg:py-20">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Meet Eilik</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.1] sm:text-4xl lg:text-5xl">Bring More Life to Your Desk</h2>
        {DESCRIPTION.map(([head, text]) => <div key={head} className="mt-6"><h3 className="text-sm font-semibold uppercase tracking-wider">{head}</h3><p className="mt-2 text-base leading-relaxed text-muted-foreground">{text}</p></div>)}
        <p className="mt-10 text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Why You’ll Love It</p>
        <ul className="mt-4 inline-block space-y-2.5 text-left text-sm text-muted-foreground sm:text-base">
          {LOVE.map((t) => <li key={t} className="flex items-start gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-foreground/60" />{t}</li>)}
        </ul>
      </div>
    </section>

    <section className="mx-auto max-w-6xl px-4 pb-12">
      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
        {media.gallery.slice(1, 5).map((src) => <div key={src} className="aspect-square overflow-hidden rounded-xl bg-secondary"><img src={src} alt="" loading="lazy" className="h-full w-full object-cover" /></div>)}
      </div>
    </section>

    <section className="bg-secondary py-12">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Touch · React · Bond</p>
        <div className="mt-5 overflow-hidden rounded-3xl"><img src={media.slides[slide]} alt={SLIDE_TEXT[slide][0]} loading="lazy" className="aspect-[4/3] w-full object-cover" /></div>
        <h2 className="mt-6 font-serif text-3xl leading-tight">{SLIDE_TEXT[slide][0]}</h2>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">{SLIDE_TEXT[slide][1]}</p>
        <div className="mt-5 flex justify-center gap-2">{SLIDE_TEXT.map(([t], i) => <button key={i} type="button" aria-label={`Show ${t}`} onClick={() => setSlide(i)} className={`h-2 rounded-full transition-all ${slide === i ? 'w-10 bg-foreground' : 'w-2 bg-muted-foreground/40'}`} />)}</div>
      </div>
    </section>

    {FEATURES.map((f, i) => <div key={f.key}>
      {i === 2 && <section className="mx-auto max-w-5xl px-4 pt-4"><video src={video0.url} poster={poster0.url} autoPlay muted loop playsInline preload="metadata" aria-label="Eilik playing mini games" className="aspect-[1170/480] w-full rounded-3xl bg-secondary object-cover" /></section>}
      <section className="mx-auto max-w-5xl px-4 py-10 lg:py-14">
        <div className={`grid items-center gap-6 md:grid-cols-2 md:gap-12 ${i % 2 ? 'md:[&>*:first-child]:order-2' : ''}`}>
          <img src={media[f.key]} alt={f.title} loading="lazy" className="aspect-[1000/410] w-full rounded-3xl object-cover md:aspect-[4/3]" />
          <div className="text-center md:text-left">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{f.eyebrow}</p>
            <h2 className="mt-3 font-serif text-3xl leading-[1.1] sm:text-4xl">{f.title}</h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">{f.text}</p>
          </div>
        </div>
      </section>
    </div>)}

    <section className="bg-secondary py-12 lg:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Shared by Eilik owners</p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">Happy Reviews</h2>
        </div>
        <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {EILIK_TESTIMONIALS.map((t) => <article key={t.handle} className="w-[62%] shrink-0 snap-start overflow-hidden rounded-3xl border border-border bg-background sm:w-[31%]">
            <img src={t.image} alt={`Eilik shared by ${t.handle}`} loading="lazy" className="aspect-square w-full object-cover" />
            <div className="p-4">
              <p className="text-base font-bold" data-no-translate>{t.handle}</p>
              <div className="mt-1 flex text-review-star">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</div>
              <p className="mt-2 text-sm leading-relaxed text-foreground/80">{t.text}</p>
              {t.note && <p className="mt-2 text-[10px] uppercase tracking-wider text-muted-foreground">{t.note}</p>}
            </div>
          </article>)}
        </div>
      </div>
    </section>

    <section className="py-12 lg:py-16">
      <div className="mx-auto max-w-5xl px-4">
        <div className="text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">See Eilik in action</p>
          <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl">Product Videos</h2>
        </div>
        <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {PRODUCT_VIDEOS.map(([src, poster], i) => <video key={src} src={src} poster={poster} controls playsInline preload="none" aria-label={`Eilik product video ${i + 1}`} className="aspect-[9/16] w-[62%] shrink-0 snap-start rounded-3xl bg-secondary object-cover sm:w-[31%]" />)}
        </div>
      </div>
    </section>

    <EilikReviewsSection />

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
      <p className="mt-10 text-center text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Technical Specifications</p>
      <dl className="mt-4 overflow-hidden rounded-2xl border border-border text-sm">
        {SPECS.map(([k, v]) => <div key={k} className="grid grid-cols-[40%_1fr] border-b border-border last:border-0"><dt className="border-r border-border bg-secondary px-4 py-3 font-semibold">{k}</dt><dd className="px-4 py-3">{v}</dd></div>)}
      </dl>
    </section>

    <section className="bg-foreground py-12 text-background">
      <div className="mx-auto max-w-xl px-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Panthari</p>
        <h2 className="mt-3 font-serif text-3xl leading-[1.05] sm:text-4xl lg:text-6xl">Make Eilik Yours<br />— <span data-no-translate>{price}</span></h2>
        <p className="mt-3 text-base opacity-80"><span className="line-through" data-no-translate>{compareAt}</span> · Free Flyball (worth <span data-no-translate>{giftWorth}</span>) with every Eilik.</p>
        <ProductPurchaseButton onClick={buy} disabled={!checkoutReady || buying} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:w-auto sm:text-sm"><Lock className="h-4 w-4" />{label}</ProductPurchaseButton>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] opacity-70"><Lock className="h-3 w-3" />Secure encrypted checkout</p>
      </div>
    </section>

    <EilikFooter />

    {showSticky && <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background px-4 py-3 shadow-lg">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <img src={media.swatch} alt="" className="h-11 w-11 shrink-0 rounded-lg bg-secondary object-contain" />
        <div className="min-w-0"><p className="truncate text-xs font-semibold">{selected.name}</p><p className="text-xs text-muted-foreground" data-no-translate>{price}</p></div>
        <ProductPurchaseButton onClick={buy} disabled={!checkoutReady || buying} className="ml-auto flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] disabled:opacity-70 sm:flex-none"><Lock className="h-4 w-4" />{buying ? 'Opening…' : 'Checkout'}</ProductPurchaseButton>
      </div>
    </div>}
  </div>;
}
