import { useEffect, useState } from 'react';
import { Check, ChevronDown, Gift, Globe, Lock, Sparkles, TreePine, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { LocalShippingLabel } from '@/components/LocalShippingLabel';
import { useLocaleStore } from '@/stores/localeStore';
import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';
import { languages, type LangCode } from '@/lib/i18n';
import { FLYBALL_OFFER } from '@/lib/flyballOffer';
import logo from '@/assets/logo-white.png';
import main from '@/assets/flyball/three-colors.png.asset.json';
import play from '@/assets/flyball/playtime.png.asset.json';
import led from '@/assets/flyball/led.png.asset.json';
import unboxing from '@/assets/flyball/unboxing.png.asset.json';

const photos = [main, play, led];
const questions = [
  ['What is included in this offer?', 'Your offer includes three Flyball LED flying balls for the price of one. The displayed price is for the entire three-ball pack, not for each ball.'],
  ['Is this a Christmas offer?', 'Yes. This three-for-one pack brings three presents together in one Christmas offer.'],
  ['How should children play with it?', 'Use in a clear space, away from faces, hair, pets and fragile objects. Children should play with adult supervision. Follow the instructions provided with your toy.'],
  ['Which currency will I see?', 'Prices are displayed in your selected currency. Available payment currencies and delivery destinations will be confirmed at checkout.'],
];

export default function FlyballPage() {
  const [photo, setPhoto] = useState(0);
  const [faq, setFaq] = useState<number | null>(null);
  const { language, currency, setLanguage, setCurrency, ratesVersion } = useLocaleStore();
  void ratesVersion;
  const money = (n: number) => formatPrice(n, currency);
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Flyball | Christmas 3-for-1 Offer — Panthari';
    const meta = document.querySelector('meta[name="description"]');
    const previousDescription = meta?.getAttribute('content');
    meta?.setAttribute('content', 'Three Flyball LED flying balls for $79, compared with $199. Discover the Panthari Christmas offer in your local language and currency.');
    return () => {
      document.title = previousTitle;
      if (previousDescription) meta?.setAttribute('content', previousDescription);
    };
  }, []);
  const backToOffer = () => document.getElementById('flyball-offer')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });

  return <main className="flyball-page min-h-screen bg-background text-foreground">
    <div className="bg-accent text-accent-foreground flex items-center justify-center gap-2 px-4 py-2 text-center text-xs font-semibold"><TreePine className="h-4 w-4 shrink-0" />Christmas offer · Get 3, pay for 1</div>
    <header className="bg-header text-header-foreground">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <img src={logo} alt="Panthari" className="h-8 w-auto max-w-[150px] object-contain" />
        <div className="flex items-center gap-2" data-no-translate>
          <Globe className="h-4 w-4 hidden sm:block" />
          <Select value={language} onValueChange={(v) => setLanguage(v as LangCode)}><SelectTrigger aria-label="Language" className="h-8 w-[110px] border-header-foreground/30 bg-header text-header-foreground text-xs"><SelectValue /></SelectTrigger><SelectContent>{languages.map((l) => <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>)}</SelectContent></Select>
          <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}><SelectTrigger aria-label="Currency" className="h-8 w-[80px] border-header-foreground/30 bg-header text-header-foreground text-xs"><SelectValue /></SelectTrigger><SelectContent>{Object.keys(currencies).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
        </div>
      </div>
    </header>

    <section id="flyball-offer" className="mx-auto max-w-5xl px-4 py-5 md:py-8 grid md:grid-cols-2 gap-5 md:gap-10 items-start">
      <div>
        <div className="relative aspect-square overflow-hidden rounded-xl bg-secondary">
          <img src={photos[photo].url} alt={photo === 0 ? 'Three Flyball LED flying balls in blue, purple and red' : photo === 1 ? 'Flyball lighting up playtime' : 'Close-up of Flyball LED lights'} className="h-full w-full object-cover" fetchPriority="high" />
          <span className="absolute left-3 top-3 bg-accent text-accent-foreground rounded-full px-3 py-1.5 text-xs font-bold flex items-center gap-1.5"><Gift className="h-3.5 w-3.5" />3 FOR 1</span>
        </div>
        <div className="mt-2 flex gap-2">{photos.map((p, i) => <Button key={p.url} variant="ghost" onClick={() => setPhoto(i)} aria-label={`Product photo ${i + 1}`} aria-pressed={photo === i} className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 p-0 ${photo === i ? 'border-accent' : 'border-border'}`}><img src={p.url} alt="" className="h-full w-full object-cover" /></Button>)}</div>
      </div>
      <div className="min-w-0">
        <p className="text-accent text-xs font-semibold uppercase flex items-center gap-2"><TreePine className="h-4 w-4" />The Christmas gift that lights up</p>
        <h1 className="font-serif text-4xl md:text-5xl leading-tight mt-2">Flyball</h1>
        <p className="mt-1 text-base text-muted-foreground">LED Flying Ball</p>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Turn a simple moment into a little Christmas magic. Colourful lights, flying fun and three surprises to share.</p>
        <div className="mt-4 border-y border-border py-4">
          <p className="text-2xl font-bold flex items-center gap-2"><Gift className="h-6 w-6 text-accent" />Get 3, pay for 1</p>
          <div className="flex flex-wrap items-baseline gap-3 mt-2" data-no-translate><strong className="text-4xl font-bold">{money(FLYBALL_OFFER.price)}</strong><del className="text-lg text-muted-foreground">{money(FLYBALL_OFFER.compareAt)}</del></div>
          <p className="mt-1 text-xs text-muted-foreground">Total for all three balls</p>
          <ul className="mt-3 space-y-2 text-sm">{['3 LED flying balls in one pack', 'Keep one, gift two — or share all three', 'One Christmas offer. Three times the fun.'].map((text) => <li key={text} className="flex gap-2 items-start"><Check className="h-4 w-4 mt-0.5 shrink-0 text-checkout-soft" />{text}</li>)}</ul>
        </div>
        <ProductPurchaseButton disabled className="w-full mt-4 rounded-full py-4 text-sm uppercase"><Lock className="h-4 w-4" />Secure Checkout</ProductPurchaseButton>
        <p className="mt-2 text-center text-xs text-muted-foreground" role="status">Checkout is temporarily unavailable.</p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-4 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5"><Truck className="h-4 w-4" /><LocalShippingLabel /></span><span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4" />Secure payment</span></div>
      </div>
    </section>

    <section className="bg-secondary border-y border-border py-5"><div className="max-w-5xl mx-auto px-4 grid grid-cols-3 gap-3 text-center">{[{ Icon: Gift, title: 'Three gifts in one' }, { Icon: Sparkles, title: 'Colourful LED lights' }, { Icon: TreePine, title: 'Christmas playtime' }].map(({ Icon, title }) => <div key={title}><Icon className="mx-auto h-5 w-5 text-accent" /><p className="mt-2 text-xs font-medium">{title}</p></div>)}</div></section>
    <section className="max-w-3xl mx-auto px-4 py-8 md:py-12 text-center">
      <p className="text-xs uppercase font-semibold text-accent">Less scrolling. More playing.</p>
      <h2 className="font-serif text-3xl mt-2">Make Christmas glow.</h2>
      <p className="text-sm leading-relaxed text-muted-foreground mt-3 max-w-lg mx-auto">A flying ball full of colour. A new reason to play together. Give them something to reach for, laugh about and share beyond the screen.</p>
      <img src={play.url} alt="A child playing with an illuminated Flyball" loading="lazy" className="w-full aspect-square object-cover rounded-xl mt-5 max-w-md mx-auto" />
      <h2 className="font-serif text-3xl mt-8">Small ball. Big smiles.</h2>
      <p className="text-sm text-muted-foreground leading-relaxed mt-3 max-w-lg mx-auto">The bright LED glow makes every flight part of the fun. Three balls mean more people can join in — and more gifts ready to share.</p>
      <img src={led.url} alt="Blue Flyball with colourful LED lights" loading="lazy" className="w-full aspect-square object-cover rounded-xl mt-5 max-w-md mx-auto" />
    </section>
    <section className="bg-accent text-accent-foreground px-4 py-8 text-center"><Gift className="h-7 w-7 mx-auto" /><h2 className="font-serif text-3xl mt-3">Three presents. One price.</h2><p className="text-sm mt-2">Get 3 Flyballs, pay for 1.</p><div className="mt-3 flex items-baseline justify-center gap-3" data-no-translate><del className="opacity-75">{money(FLYBALL_OFFER.compareAt)}</del><strong className="text-3xl">{money(FLYBALL_OFFER.price)}</strong></div><Button variant="secondary" className="mt-5 rounded-full" onClick={backToOffer}>View Christmas offer <Gift className="h-4 w-4" /></Button></section>
    <section className="bg-secondary border-b border-border px-4 py-8 text-center">
      <h2 className="font-serif text-3xl">Customer reviews</h2>
      <figure className="mx-auto mt-5 max-w-sm overflow-hidden rounded-lg">
        <img src={unboxing.url} alt="Children unboxing a blue Flyball together" loading="lazy" className="w-full aspect-[3/4] object-cover" />
      </figure>
      <p className="mt-4 text-sm text-muted-foreground">No reviews yet.</p>
    </section>
    <section className="max-w-2xl mx-auto px-4 py-8"><h2 className="font-serif text-2xl text-center mb-4">A few things to know</h2>{questions.map(([q, a], i) => <div key={q} className="border-b border-border"><Button variant="ghost" aria-expanded={faq === i} className="flex h-auto w-full justify-between gap-3 whitespace-normal px-0 py-4 text-left text-sm hover:bg-transparent" onClick={() => setFaq(faq === i ? null : i)}>{q}<ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${faq === i ? 'rotate-180' : ''}`} /></Button>{faq === i && <p className="text-sm text-muted-foreground leading-relaxed pb-4">{a}</p>}</div>)}</section>
    <footer className="bg-header text-header-foreground text-center px-4 py-6"><img src={logo} alt="Panthari" className="h-7 w-auto mx-auto" /><p className="text-xs opacity-70 mt-3">© {new Date().getFullYear()} Panthari. All rights reserved.</p></footer>
  </main>;
}