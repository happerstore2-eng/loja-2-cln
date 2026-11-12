import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Minus, PartyPopper, Plus, Share2, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { configuredVariantId, getActiveLuxuryConfig, invalidateLuxuryCheckoutCache } from '@/lib/luxuryCheckout';
import { EILIK_COLORS, EILIK_OFFER, eilikColor, formatEilikPounds, type EilikColorId } from '@/lib/eilikOffer';
import { createEilikCheckout } from '@/lib/eilikCheckout';
import logo from '@/assets/logo-black.png';
import blueMain from '@/assets/eilik/blue-main.png.asset.json';
import pinkMain from '@/assets/eilik/pink-main.png.asset.json';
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

const lifestyle = [g1, g2, g3, g4, g5, g7].map((a) => a.url);
const galleries: Record<EilikColorId, string[]> = { blue: [blueMain.url, ...lifestyle], pink: [pinkMain.url, ...lifestyle] };

const description = [
  ['BRING MORE LIFE TO YOUR DESK.', 'Meet Eilik – your little robot friend with personality. With loving animations, expressive reactions, and playful interactions, Eilik brings more joy to your everyday life. Whether on your desk, at your workspace, or by your bedside, Eilik quickly becomes a familiar companion for special moments.'],
  ['EVERY INTERACTION BRINGS A NEW SURPRISE.', 'Touch Eilik and discover playful reactions that bring your little robot friend to life. Whether you give Eilik a gentle touch, pick Eilik up, or play together, Eilik responds with expressive animations, charming expressions, and playful reactions. Every interaction reveals more of Eilik’s personality and makes your little companion feel even more special.'],
  ['READY FOR LITTLE MOMENTS, RIGHT AWAY.', 'Eilik is ready to interact right out of the box – no complicated setup required. A simple touch is all it takes, and Eilik responds with expressive animations and charming reactions. Easy, intuitive, and full of little surprises that make every moment special.'],
  ['EVEN MORE FUN TOGETHER.', 'Every Eilik has its own charm. Bring two or more Eiliks together and watch them interact in their own playful ways, playing, dancing, teasing, and creating fun moments. Whether with friends, family, or as a couple, more Eiliks mean even more ways to play and enjoy.'],
  ['MORE POSSIBILITIES AWAIT.', 'Eilik is more than a little robot – it’s the beginning of a bigger world filled with new experiences. Regular updates also bring new animations, games, and surprises along the way.'],
];

const policies = [
  ['UK Delivery', 'Orders are processed within 24 hours and dispatched within 2 business days. You will receive a tracking number by email as soon as your order ships.'],
  ['Returns & Exchanges', 'Enjoy a 14-day return and exchange period from the date of delivery. Items must be returned in their original condition with all original packaging and accessories.'],
  ['180-Day Limited Warranty', 'Enjoy 180 days of limited warranty coverage from the date of delivery against eligible hardware defects under normal use. For confirmed manufacturing defects, we provide a free repair or replacement.'],
];

const slides = [
  { image: m1.url, title: 'That Feels Nice.', text: 'A soft touch on the head can bring out Eilik’s happiest side.' },
  { image: m2.url, title: 'That Feels Nice.', text: 'A soft touch on the head can bring out Eilik’s happiest side.' },
  { image: m3.url, title: 'Eilik Can Get Used to the Way You Treat It', text: 'Keep rubbing Eilik’s back, and those grumpy moods may start showing up more often.' },
  { image: m4.url, title: 'Eilik isn’t always brave.', text: 'Pick Eilik up, and watch those tiny nerves kick in.' },
];

const faqs = [
  ['Is Eilik rechargeable via USB or using a normal battery?', 'Eilik can be charged through a USB-C port.'],
  ['Is WiFi or Internet required to use Eilik?', 'Eilik can work without WiFi or Internet.'],
  ['If I don’t interact with Eilik, what will Eilik do?', 'In the absence of interaction, Eilik will go into standby mode after 1 minute, and will make spontaneous expressions and actions. Eilik will enter the sleep state after 15 minutes without interaction. When there is no interaction, Eilik will automatically shut down after 30 minutes.'],
  ['Are taxes, VAT, and duties included in the price?', 'The price shown is the final price in pounds sterling. Any applicable charges are shown at checkout before you pay.'],
];

const specs = [
  ['Size', '108 x 105 x 133 mm (4.3″ x 4.1″ x 5.2″)'], ['Servo', 'EM3 x 4'], ['Weight', '230g (8 oz)'], ['Speaker', '3W'],
  ['Port', 'USB Type-C'], ['Display', '1.54″ 128 x 64 OLED'], ['Materials', 'High-strength Polycarbonate'],
  ['Battery', '450 mAh, 1.5 hours'], ['Input', '5V 1A'], ['Charging Time', '1 hour'],
];

const payments = ['VISA', 'Mastercard', 'AMEX', 'Apple Pay', 'G Pay'];

function Expand({ title, icon, children }: { title: string; icon: 'party' | 'tag'; children: string }) {
  const [open, setOpen] = useState(false);
  const Icon = icon === 'party' ? PartyPopper : Tag;
  return <div className="border-b border-border">
    <Button variant="ghost" aria-expanded={open} onClick={() => setOpen(!open)} className="flex h-auto w-full items-center gap-3 whitespace-normal px-0 py-5 text-left text-lg font-medium hover:bg-transparent">
      <Icon className="h-6 w-6 shrink-0" /><span className="flex-1">{title}</span>{open ? <Minus className="h-5 w-5 shrink-0" /> : <Plus className="h-5 w-5 shrink-0" />}
    </Button>
    {open && <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{children}</p>}
  </div>;
}

export default function EilikPage() {
  const [color, setColor] = useState<EilikColorId>('blue');
  const [photo, setPhoto] = useState(0);
  const [qty, setQty] = useState(1);
  const [more, setMore] = useState(false);
  const [slide, setSlide] = useState(0);
  const [ready, setReady] = useState<Record<string, boolean>>({});
  const [buying, setBuying] = useState(false);
  const [error, setError] = useState('');
  const [showBar, setShowBar] = useState(false);
  const galleryRef = useRef<HTMLDivElement>(null);
  const buyRef = useRef<HTMLDivElement>(null);
  const photos = galleries[color];
  const selected = eilikColor(color);
  const checkoutReady = Boolean(ready[selected.key]);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      invalidateLuxuryCheckoutCache();
      const cfg = await getActiveLuxuryConfig();
      if (cancelled) return;
      setReady(Object.fromEntries(EILIK_COLORS.map((c) => [c.key, Boolean(cfg.domain && configuredVariantId(cfg, c.key))])));
    };
    void refresh();
    window.addEventListener('focus', refresh);
    return () => { cancelled = true; window.removeEventListener('focus', refresh); };
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Eilik | Your Little Desk Robot Friend — £99';
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute('content', 'Meet Eilik, the little desk robot with personality. Now £99, was £299, with UK delivery.');
    return () => { document.title = previousTitle; if (previousDescription) meta?.setAttribute('content', previousDescription); };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 4500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const el = buyRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const goTo = (i: number) => {
    const next = (i + photos.length) % photos.length;
    const el = galleryRef.current;
    if (el) el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' });
    setPhoto(next);
  };
  const pickColor = (id: EilikColorId) => {
    setColor(id);
    setError('');
    setPhoto(0);
    galleryRef.current?.scrollTo({ left: 0 });
  };
  const buy = async () => {
    if (buying || !checkoutReady) return;
    setBuying(true);
    setError('');
    try {
      window.location.assign(await createEilikCheckout(color, qty));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unable to open checkout.');
      setBuying(false);
    }
  };
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: selected.name, url });
      else await navigator.clipboard.writeText(url);
    } catch { /* cancelled */ }
  };
  const buyLabel = buying ? 'Opening checkout…' : 'Buy It Now';

  return <main className="eilik-page min-h-screen bg-background pb-24 text-foreground" data-no-translate>
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-center px-4"><img src={logo} alt="Panthari" className="h-8 w-auto max-w-[140px] object-contain" /></div>
    </header>

    <section className="mx-auto grid max-w-5xl items-start gap-6 md:grid-cols-2 md:gap-10 md:px-4 md:py-8">
      <div>
        <div ref={galleryRef} onScroll={(e) => { const el = e.currentTarget; setPhoto(Math.round(el.scrollLeft / el.clientWidth)); }} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {photos.map((src, i) => <img key={`${color}-${i}`} src={src} alt={i === 0 ? selected.name : `${selected.name} lifestyle photo ${i}`} fetchPriority={i === 0 ? 'high' : undefined} loading={i === 0 ? 'eager' : 'lazy'} className="aspect-square w-full shrink-0 snap-center object-contain" />)}
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-base">
          <Button variant="ghost" size="icon" aria-label="Previous photo" onClick={() => goTo(photo - 1)}><ChevronLeft className="h-5 w-5" /></Button>
          <span>{photo + 1}/{photos.length}</span>
          <Button variant="ghost" size="icon" aria-label="Next photo" onClick={() => goTo(photo + 1)}><ChevronRight className="h-5 w-5" /></Button>
        </div>
      </div>

      <div className="min-w-0 px-4 md:px-0">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-4xl font-semibold tracking-tight">{selected.name}</h1>
          <Button variant="ghost" onClick={share} className="gap-2 px-2 text-base"><Share2 className="h-5 w-5" />Share</Button>
        </div>
        <div className="mt-3 flex flex-wrap items-baseline gap-3">
          <strong className="text-2xl font-bold">{formatEilikPounds(EILIK_OFFER.price)}</strong>
          <del className="text-base text-muted-foreground">{formatEilikPounds(EILIK_OFFER.compareAt)}</del>
          <span className="rounded-full bg-sale px-2.5 py-0.5 text-xs font-bold text-sale-foreground">Sale</span>
        </div>

        <h2 className="mt-6 text-xl font-medium">Product Description</h2>
        <div className={`relative mt-3 text-base leading-relaxed ${more ? '' : 'max-h-24 overflow-hidden'}`}>
          {description.map(([head, text]) => <p key={head} className="mb-3"><strong>{head}</strong> {text}</p>)}
          {!more && <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-background" />}
        </div>
        <Button variant="link" className="h-auto px-0 text-base text-foreground underline underline-offset-4" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Read more'}</Button>

        <p className="mt-6 text-sm">color: <span className="font-medium">{selected.option}</span></p>
        <div className="mt-2 flex flex-wrap gap-2">
          {EILIK_COLORS.map((c) => <Button key={c.id} variant="outline" aria-pressed={color === c.id} onClick={() => pickColor(c.id)} className={`rounded-full px-5 ${color === c.id ? 'border-foreground bg-foreground text-background hover:bg-foreground hover:text-background' : ''}`}>{c.option}</Button>)}
        </div>

        <div ref={buyRef} className="mt-6 flex items-center gap-3">
          <div className="flex h-14 shrink-0 items-center rounded-full border border-border">
            <Button variant="ghost" size="icon" aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, qty - 1))} className="h-14 w-12 rounded-full"><Minus className="h-4 w-4" /></Button>
            <span className="w-6 text-center text-lg" aria-live="polite">{qty}</span>
            <Button variant="ghost" size="icon" aria-label="Increase quantity" onClick={() => setQty(Math.min(10, qty + 1))} className="h-14 w-12 rounded-full"><Plus className="h-4 w-4" /></Button>
          </div>
          <ProductPurchaseButton disabled={!checkoutReady || buying} onClick={buy} className="h-14 flex-1 rounded-full text-base">{buyLabel}</ProductPurchaseButton>
        </div>
        {(!checkoutReady || error) && <p className="mt-2 text-center text-xs text-muted-foreground" role="status">{error || 'Checkout for this colour is temporarily unavailable.'}</p>}

        <div className="mt-5 flex flex-nowrap justify-center gap-1.5">{payments.map((p) => <span key={p} className="whitespace-nowrap rounded-md border border-border px-2 py-1 text-[11px] font-bold">{p}</span>)}</div>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {['Money Guarantee', 'Flexible Payment', 'Return within 14 days'].map((t) => <span key={t} className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border px-3 py-2 text-sm"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-secondary"><Check className="h-3.5 w-3.5" /></span>{t}</span>)}
        </div>
        <div className="mt-3">{policies.map(([t, a]) => <Expand key={t} title={t} icon="party">{a}</Expand>)}</div>
      </div>
    </section>

    <section className="mx-auto max-w-3xl px-4 pt-14 text-center">
      <div className="overflow-hidden rounded-2xl"><img src={slides[slide].image} alt={slides[slide].title} loading="lazy" className="aspect-[4/3] w-full object-cover" /></div>
      <h2 className="mt-6 text-3xl font-medium leading-tight">{slides[slide].title}</h2>
      <p className="mt-3 text-lg leading-relaxed">{slides[slide].text}</p>
      <div className="mt-5 flex justify-center gap-2">{slides.map((s, i) => <button key={i} type="button" aria-label={`Show slide ${i + 1}`} onClick={() => setSlide(i)} className={`h-2.5 rounded-full transition-all ${slide === i ? 'w-12 bg-foreground' : 'w-2.5 bg-muted-foreground/40'}`} />)}</div>
    </section>

    {[
      { image: idle.url, title: 'Little Moments, Endless Personality', text: ['Even when you’re not playing, Eilik surprises you. Watch it draw, cook, investigate, daydream, and express its little emotions. Every idle moment brings a new glimpse of its personality.'], pill: 'Idle Animations' },
      { image: games.url, title: 'Play a Little, Laugh a Lot', text: ['From playful challenges to interactive mini-games, Eilik is always ready for a little fun. Take a break, test your skills, and enjoy spontaneous moments of play with your little companion.'], pill: 'Mini Games' },
      { image: world.url, title: 'MORE POSSIBILITIES AWAIT.', text: ['Eilik is more than a little robot. It’s the start of a bigger world full of new experiences.', 'Regular updates also bring new animations, games, and surprises along the way.'], pill: '' },
    ].map((b) => <section key={b.title} className="mx-auto max-w-3xl px-4 pt-14">
      <img src={b.image} alt={b.title} loading="lazy" className="aspect-[1000/410] w-full rounded-2xl object-cover" />
      <h2 className="mt-6 text-3xl font-medium leading-tight">{b.title}</h2>
      {b.text.map((t) => <p key={t} className="mt-3 text-lg leading-relaxed">{t}</p>)}
      {b.pill && <span className="mt-6 inline-flex rounded-full bg-muted-foreground px-10 py-4 text-lg text-background">{b.pill}</span>}
    </section>)}

    <section className="mx-auto max-w-3xl px-4 pt-14">
      <h2 className="text-4xl font-medium">FAQ</h2>
      <div className="mt-4">{faqs.map(([q, a]) => <Expand key={q} title={q} icon="tag">{a}</Expand>)}</div>
      <table className="mt-8 w-full overflow-hidden rounded-xl border border-border text-sm">
        <caption className="sr-only">Eilik technical specifications</caption>
        <tbody>{specs.map(([k, v]) => <tr key={k} className="border-b border-border last:border-0"><th scope="row" className="w-2/5 border-r border-border px-4 py-4 text-left font-bold">{k}</th><td className="px-4 py-4">{v}</td></tr>)}</tbody>
      </table>
    </section>

    <footer className="eilik-footer mt-16 px-5 pb-10 pt-12">
      <div className="mx-auto max-w-3xl">
        <img src={logo} alt="Panthari" className="h-9 w-auto object-contain" />
        <h3 className="mt-8 font-bold">General Support</h3>
        <a href="mailto:support@pantharisports.com" className="mt-2 block text-muted-foreground">support@pantharisports.com</a>
        <nav className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
          {[['Shipping', '/policies/shipping'], ['Return & Exchanges', '/policies/returns'], ['Terms of Service', '/policies/terms'], ['Privacy Policy', '/policies/privacy']].map(([l, to]) => <Link key={to} to={to} className="underline underline-offset-4">{l}</Link>)}
        </nav>
        <p className="mt-6 text-sm text-muted-foreground">© {new Date().getFullYear()} Panthari. All Rights Reserved.</p>
      </div>
    </footer>

    <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background px-3 py-3 transition-transform ${showBar ? 'translate-y-0' : 'translate-y-full'}`} aria-hidden={!showBar}>
      <div className="mx-auto flex max-w-3xl items-center gap-2">
        <select aria-label="Colour" value={color} onChange={(e) => pickColor(e.target.value as EilikColorId)} tabIndex={showBar ? 0 : -1} className="h-12 w-[38%] rounded-full border border-border bg-background px-3 text-sm">
          {EILIK_COLORS.map((c) => <option key={c.id} value={c.id}>{c.option}</option>)}
        </select>
        <ProductPurchaseButton disabled={!checkoutReady || buying} onClick={buy} tabIndex={showBar ? 0 : -1} className="h-12 flex-1 rounded-full text-sm">{buyLabel} · {formatEilikPounds(EILIK_OFFER.price * qty)}</ProductPurchaseButton>
      </div>
    </div>
  </main>;
}
