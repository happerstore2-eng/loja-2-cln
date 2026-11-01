import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronDown, Gift, Lock, Sparkles, Star, TreePine, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { LocalShippingLabel } from '@/components/LocalShippingLabel';
import { useLocaleStore } from '@/stores/localeStore';
import { currencies, formatPrice, type CurrencyCode } from '@/lib/currency';
import { languages, type LangCode } from '@/lib/i18n';
import { FLYBALL_OFFER } from '@/lib/flyballOffer';
import { productDispatchDate } from '@/lib/productDispatch';
import logo from '@/assets/logo-white.png';
import main from '@/assets/flyball/three-colors.png.asset.json';
import play from '@/assets/flyball/playtime.png.asset.json';
import led from '@/assets/flyball/led.png.asset.json';
import unboxing from '@/assets/flyball/unboxing.png.asset.json';
import familyTwo from '@/assets/flyball/family-two.png.asset.json';
import familyThree from '@/assets/flyball/family-three.png.asset.json';

const photos = [main, play, led];
const reviewPhotos = [unboxing, familyTwo, familyThree];
const sampleReviews = [
  { title: 'A little Christmas magic', text: 'The colourful glow would make such a fun surprise under the Christmas tree. Three balls means everyone can join in.' },
  { title: 'One to keep, two to gift', text: 'The three-ball pack is a lovely idea for siblings or cousins — a present to enjoy together instead of taking turns.' },
  { title: 'Something different to unwrap', text: 'A bright flying toy feels like a playful change from the usual Christmas gifts. The colours are the first thing that caught my eye.' },
  { title: 'Family playtime', text: 'I can picture the whole family joining in after opening presents. A colourful little reason to put the screens aside.' },
  { title: 'Three surprises in one pack', text: 'The bundle makes Christmas gifting feel simple: three glowing toys, one pack and a surprise for each child.' },
  { title: 'Made for big smiles', text: 'Those bright lights look like so much fun. This would be a cheerful gift for someone who loves playful, colourful toys.' },
];
const footerGroups = [
  { title: 'Client Care', links: [['Track Your Order', '/tracking'], ['Contact Us', '/contact'], ['My Account', '/account'], ['Refund Request', '/refund-request']] },
  { title: 'Policies', links: [['Shipping Policy', '/policies/shipping'], ['Returns & Exchanges', '/policies/returns'], ['Privacy Policy', '/policies/privacy'], ['Terms of Service', '/policies/terms']] },
];
function SampleReviewStars() {
  return <span className="inline-flex gap-0.5 text-review-star" aria-label="Five stars — illustrative example">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span>;
}
function EmptyReviewStars() {
  return <span className="inline-flex gap-0.5 text-muted-foreground" aria-label="Not rated yet">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-3.5 w-3.5" />)}</span>;
}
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
  const dispatch = productDispatchDate(new Date()).toLocaleDateString(language, { weekday: 'short', month: 'short', day: 'numeric' });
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
      <div className="relative mx-auto flex h-[84px] max-w-5xl items-end justify-center px-4 pb-3 sm:h-20 sm:items-center sm:pb-0">
        <img src={logo} alt="Panthari" className="h-9 w-auto max-w-[145px] object-contain" />
        <div className="absolute right-3 top-1 flex items-center gap-1 sm:top-3" data-no-translate>
          <Select value={language} onValueChange={(v) => setLanguage(v as LangCode)}><SelectTrigger aria-label="Language" className="h-6 w-[48px] border-0 bg-header px-1 text-header-foreground text-[10px] shadow-none"><span>{language.toUpperCase()}</span></SelectTrigger><SelectContent>{languages.map((l) => <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>)}</SelectContent></Select>
          <Select value={currency} onValueChange={(v) => setCurrency(v as CurrencyCode)}><SelectTrigger aria-label="Currency" className="h-6 w-[57px] border-0 bg-header px-1 text-header-foreground text-[10px] shadow-none"><span>{currency}</span></SelectTrigger><SelectContent>{Object.keys(currencies).map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select>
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
        <a href="#flyball-reviews" className="mt-2 inline-flex items-center gap-2 text-xs text-muted-foreground"><EmptyReviewStars /><span>No reviews yet</span></a>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Turn a simple moment into a little Christmas magic. Colourful lights, flying fun and three surprises to share.</p>
        <div className="mt-4 border-y border-border py-4">
          <p className="text-2xl font-bold flex items-center gap-2"><Gift className="h-6 w-6 text-accent" />Get 3, pay for 1</p>
          <div className="flex flex-wrap items-baseline gap-3 mt-2" data-no-translate><strong className="text-4xl font-bold">{money(FLYBALL_OFFER.price)}</strong><del className="text-lg text-muted-foreground">{money(FLYBALL_OFFER.compareAt)}</del></div>
          <p className="mt-1 text-xs text-muted-foreground">Total for all three balls</p>
          <ul className="mt-3 space-y-2 text-sm">{['3 LED flying balls in one pack', 'Keep one, gift two — or share all three', 'One Christmas offer. Three times the fun.'].map((text) => <li key={text} className="flex gap-2 items-start"><Check className="h-4 w-4 mt-0.5 shrink-0 text-checkout-soft" />{text}</li>)}</ul>
        </div>
        <ProductPurchaseButton disabled className="w-full mt-4 rounded-full py-4 text-sm uppercase"><Lock className="h-4 w-4" />Secure Checkout</ProductPurchaseButton>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-secondary px-3 py-3 text-xs">
          <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-checkout-soft" /><span>Ships by <strong data-no-translate>{dispatch}</strong></span></span>
          <span className="inline-flex items-center gap-1.5"><Truck className="h-3.5 w-3.5 text-checkout-soft" /><LocalShippingLabel /></span>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-muted-foreground"><span className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary px-2 py-3"><Lock className="h-4 w-4 shrink-0 text-checkout-soft" />Secure payment</span><span className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary px-2 py-3"><Gift className="h-4 w-4 shrink-0 text-checkout-soft" />3 balls included</span></div>
        <p className="mt-2 text-center text-xs text-muted-foreground" role="status">Checkout is temporarily unavailable.</p>
        <p className="mt-4 rounded-xl border border-accent/20 bg-accent/5 px-3 py-3 text-center text-xs font-semibold text-accent">Christmas 3-for-1 offer</p>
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
    <section id="flyball-reviews" className="bg-secondary border-b border-border px-4 py-8 text-center">
      <h2 className="font-serif text-3xl">Reviews preview</h2>
      <p className="mx-auto mt-2 max-w-md text-xs text-muted-foreground">Illustrative examples — not genuine customer reviews. Photos supplied by Panthari.</p>
      <div className="mx-auto mt-5 flex max-w-3xl snap-x snap-mandatory gap-3 overflow-x-auto pb-3 text-left">
        {reviewPhotos.map((image, i) => <article key={image.url} className="w-[65%] shrink-0 snap-start overflow-hidden rounded-lg border border-border bg-background sm:w-[calc((100%-24px)/3)]">
          <img src={image.url} alt={`Flyball unboxing photo ${i + 1}`} loading="lazy" className="w-full aspect-[3/4] object-cover" />
          <div className="p-3"><span className="mb-2 block text-[10px] uppercase text-muted-foreground">Example review</span><SampleReviewStars /><h3 className="mt-2 text-sm font-semibold">{sampleReviews[i].title}</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{sampleReviews[i].text}</p></div>
        </article>)}
      </div>
      <div className="mx-auto mt-3 grid max-w-3xl gap-3 text-left sm:grid-cols-3">{sampleReviews.slice(3).map((review) => <article key={review.title} className="rounded-lg border border-border bg-background p-4"><span className="mb-2 block text-[10px] uppercase text-muted-foreground">Example review</span><SampleReviewStars /><h3 className="mt-2 text-sm font-semibold">{review.title}</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{review.text}</p></article>)}</div>
    </section>
    <section className="max-w-2xl mx-auto px-4 py-8"><h2 className="font-serif text-2xl text-center mb-4">A few things to know</h2>{questions.map(([q, a], i) => <div key={q} className="border-b border-border"><Button variant="ghost" aria-expanded={faq === i} className="flex h-auto w-full justify-between gap-3 whitespace-normal px-0 py-4 text-left text-sm hover:bg-transparent" onClick={() => setFaq(faq === i ? null : i)}>{q}<ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${faq === i ? 'rotate-180' : ''}`} /></Button>{faq === i && <p className="text-sm text-muted-foreground leading-relaxed pb-4">{a}</p>}</div>)}</section>
    <footer id="footer" className="bg-header text-header-foreground">
      <div className="border-b border-header-foreground/15"><div className="mx-auto grid max-w-5xl grid-cols-2 gap-4 px-5 py-6 text-xs"><div className="flex items-center gap-3"><Truck className="h-5 w-5 shrink-0" /><LocalShippingLabel /></div><div className="flex items-center gap-3"><Gift className="h-5 w-5 shrink-0" /><span>Three gifts. One pack.</span></div></div></div>
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-x-6 gap-y-8 px-5 py-9 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1"><img src={logo} alt="Panthari" className="h-12 w-auto object-contain" /><p className="mt-4 max-w-xs text-xs leading-relaxed text-header-foreground/65">A little colour. A little magic. Gifts to bring people together.</p></div>
        {footerGroups.map((group) => <div key={group.title}><h3 className="mb-4 text-xs font-semibold uppercase">{group.title}</h3><ul className="space-y-3 text-xs text-header-foreground/65">{group.links.map(([label, to]) => <li key={to}><Link to={to} className="transition-opacity hover:opacity-70">{label}</Link></li>)}</ul></div>)}
        <div className="col-span-2 md:col-span-1"><h3 className="mb-4 text-xs font-semibold uppercase">Customer Support</h3><a href="mailto:support@pantharisports.com" className="break-all text-xs text-header-foreground/65">support@pantharisports.com</a><p className="mt-3 text-xs leading-relaxed text-header-foreground/65">Monday–Friday<br />9:00 AM–5:00 PM ET</p></div>
      </div>
      <div className="border-t border-header-foreground/15 px-5 py-5"><div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 text-[11px] text-header-foreground/65"><span className="inline-flex items-center gap-2"><Lock className="h-4 w-4" />Secure Checkout</span><p>© {new Date().getFullYear()} Panthari. All rights reserved.</p></div></div>
    </footer>
  </main>;
}