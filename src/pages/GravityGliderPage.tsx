import { useEffect, useState } from 'react';
import { BatteryCharging, Check, ChevronDown, Gift, Lock, Plane, ShieldCheck, Star, Truck, Waves } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ProductPurchaseButton } from '@/components/ProductPurchaseButton';
import { FreeLocalShipping, LocalShippingLabel } from '@/components/LocalShippingLabel';
import { gliderAssets, gliderGallery } from '@/assets/gravity-glider';
import logoWhite from '@/assets/logo-white.png';
import { GLIDER_COLORS, GLIDER_OFFERS, GLIDER_BATTERY_PRICE, gliderOfferKey, gliderCheckoutLines, type GliderColor, type GliderPack } from '@/lib/gravityGliderOffers';
import { getActiveLuxuryConfig, rotateVariantId, resolveCheckoutLocale } from '@/lib/luxuryCheckout';
import { useLocaleStore } from '@/stores/localeStore';
import { currencies, formatPrice } from '@/lib/currency';
import { productDispatchDate } from '@/lib/productDispatch';
import { navigateSameTab } from '@/lib/navigateSameTab';

const reviews = [
  { name: 'Sonja', title: 'Love it!', text: 'My kid loves it. It’s windy today so no flying but can’t wait for a more still day!!' },
  { name: 'Campbell A.', title: 'It is the best RC plane', text: 'All the other planes I had have broke on the first time I fly it but not this amazing plane.' },
  { name: 'Alex Z.', title: 'My son loves it', text: 'Charge lasts long and it’s very durable. No matter how many times he crashed into a tree it’s still working.' },
  { name: 'Ian T.', title: 'Incredibly durable', text: 'Crashed it a few times before I got the hang of it and zero damage was done.' },
];
const faqs = [
  ['What comes with my pack?', 'Each Gravity Glider comes with its controller, rechargeable battery and landing gear. Every pack includes a Hand Glider; the 3 Pack includes three. The 2 and 3 Packs also include the Fly Orbb.'],
  ['Can I mix the colours?', 'Yes. Choose Cosmic Blue, Candy Red or Lemon Yellow separately for every plane in your pack.'],
  ['Is it suitable for beginners?', 'The self-levelling gyro helps keep the wings level. Fly in a clear outdoor space, away from people, roads and power lines. Children should fly with adult supervision.'],
  ['Can I add a spare battery?', 'Yes. Select the spare rechargeable battery above the purchase button to add it to your pack.'],
  ['When will my order ship?', 'Orders are scheduled to dispatch two calendar days after purchase. Tracking details are provided after dispatch.'],
];

export default function GravityGliderPage() {
  const [pack, setPack] = useState<GliderPack>(2);
  const [colors, setColors] = useState<GliderColor[]>(['blue', 'blue', 'blue']);
  const [gallery, setGallery] = useState(0);
  const [battery, setBattery] = useState(false);
  const [config, setConfig] = useState<Awaited<ReturnType<typeof getActiveLuxuryConfig>> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [faq, setFaq] = useState<number | null>(null);
  const [sticky, setSticky] = useState(false);
  const currency = useLocaleStore((s) => s.currency);
  const country = useLocaleStore((s) => s.country);
  const ratesVersion = useLocaleStore((s) => s.ratesVersion);
  void ratesVersion;
  // Offer prices are set in GBP; convert from pounds into the visitor's currency.
  const money = (value: number) => formatPrice(value / currencies.GBP.rate, currency);
  const offer = GLIDER_OFFERS[pack];
  const total = Math.round((offer.total + (battery ? GLIDER_BATTERY_PRICE : 0)) * 100) / 100;
  const ready = config ? !!gliderCheckoutLines(config, pack, colors, battery) : false;
  const dispatch = productDispatchDate(new Date()).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  useEffect(() => {
    let active = true;
    getActiveLuxuryConfig().then((cfg) => { if (active) setConfig(cfg); }).catch(() => { if (active) setError('Checkout is currently unavailable.'); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setSticky(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    const buy = document.getElementById('glider-buy');
    if (buy) observer.observe(buy);
    return () => observer.disconnect();
  }, []);
  const selectColor = (index: number, color: GliderColor) => setColors((old) => old.map((value, i) => i === index ? color : value));
  const choosePack = (value: GliderPack) => { setPack(value); document.getElementById('glider-buy')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const buy = async () => {
    if (busy || !ready) return;
    setBusy(true); setError('');
    try {
      const cfg = await getActiveLuxuryConfig();
      const lines = gliderCheckoutLines(cfg, pack, colors, battery);
      if (!lines) throw new Error('This colour combination is not currently available for checkout.');
      const ids = lines.map((line) => rotateVariantId(line.rawId));
      const qtys = lines.map((line) => line.qty);
      if (ids.some((id) => !id)) throw new Error('Checkout is currently unavailable.');
      const domain = cfg.domain.replace(/^https?:\/\//, '').replace(/\/$/, '');
      if (!domain || domain.includes('/')) throw new Error('Checkout is currently unavailable.');
      // Prices are in GBP: force the UK market so the checkout charges pounds.
      const params = new URLSearchParams({ currency: 'GBP', country: 'GB', 'checkout[shipping_address][country_code]': 'GB' });
      navigateSameTab(`https://${domain}/cart/${ids.map((id, i) => `${id}:${qtys[i]}`).join(',')}?checkout&${params}`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); }
  };
  const cta = busy ? 'Preparing checkout…' : ready ? 'SECURE CHECKOUT' : 'Checkout Unavailable';
  return <main className="gravity-page bg-background text-foreground min-h-screen pb-20">
    <header className="gravity-announcement"><strong>Free Hand Glider</strong><span> + </span><FreeLocalShipping /><span> with Every Order</span></header>
    <header className="bg-header text-header-foreground">
      <div className="container mx-auto px-4 py-4 flex items-center justify-center">
        <a href="/" aria-label="Panthari home">
          <img src={logoWhite} alt="Panthari" className="h-10 w-auto object-contain max-w-[220px]" />
        </a>
      </div>
    </header>
    <section id="glider-buy" className="gravity-buy gravity-container">
      <div className="gravity-gallery">
        <div className="gravity-main-image"><img src={gliderGallery[gallery]} alt={`Gravity Glider ${gallery === 0 ? 'three colour collection' : 'product view ' + (gallery + 1)}`} fetchPriority="high" /><span className="gravity-sale">Pack offers · Free gifts included</span></div>
        <div className="gravity-thumbnails">{gliderGallery.map((src, i) => <Button key={src} variant="ghost" aria-label={`Product image ${i + 1}`} aria-pressed={gallery === i} className={`gravity-thumbnail ${gallery === i ? 'selected' : ''}`} onClick={() => setGallery(i)}><img src={src} alt="" /></Button>)}</div>
      </div>
      <div className="gravity-details">
        <p className="gravity-eyebrow"><Plane size={17} /> GRAVITY GLIDER</p>
        <h1>The RC plane<br />you can’t break.</h1>
        <p className="gravity-lead">Crash it, pick it up, fly again. <strong>Built for first flights and big adventures.</strong></p>
        <div className="gravity-price" data-no-translate><strong>{money(offer.each)}</strong><span>each</span><del>{money(99.99)}</del><span className="gravity-sale inline">Save {Math.round((1 - offer.each / 99.99) * 100)}%</span></div>
        <div className="gravity-offers" role="radiogroup" aria-label="Choose your pack">
          {([1, 2, 3] as const).map((n) => <div key={n} className={`gravity-offer ${pack === n ? 'selected' : ''}`}>
            {n > 1 && <span className="gravity-offer-label">{n === 2 ? 'MOST POPULAR' : 'BEST VALUE'}</span>}
            <Button variant="ghost" role="radio" aria-checked={pack === n} aria-label={`${n} Pack`} className="gravity-pack-button" onClick={() => setPack(n)}>
              <img src={gliderGallery[n === 1 ? 4 : n === 2 ? 5 : 6]} alt="" /><div><strong>{n} Pack</strong><small>+ {n === 3 ? '3 Free Hand Gliders' : 'Free Hand Glider'}{n > 1 ? ' + Free Fly Orbb' : ''}</small></div><div className="gravity-pack-price" data-no-translate><strong>{money(GLIDER_OFFERS[n].each)} <span>Each</span></strong><del>{money(99.99)}</del></div>
            </Button>
            {pack === n && <div className="gravity-colors">{colors.slice(0, n).map((color, index) => <div key={index}><p>Color {index + 1} <strong>{GLIDER_COLORS.find((c) => c.id === color)?.name}</strong></p><div className="flex gap-2">{GLIDER_COLORS.map((c) => <Button key={c.id} variant="ghost" aria-label={`Color ${index + 1}: ${c.name}`} aria-pressed={color === c.id} onClick={() => selectColor(index, c.id)} className={`gravity-color ${color === c.id ? 'selected' : ''}`}><img src={gliderGallery[c.imageIndex]} alt="" />{color === c.id && <Check className="gravity-color-check" />}</Button>)}</div></div>)}</div>}
          </div>)}
        </div>
        <label className="gravity-battery"><input type="checkbox" checked={battery} onChange={(e) => setBattery(e.target.checked)} /><span><strong>Add a spare battery</strong> · keep the adventure going</span><strong data-no-translate>+{money(GLIDER_BATTERY_PRICE)}</strong></label>
        <div className="gravity-gifts"><div><img src={gliderAssets.hand} alt="Hand Glider" /><div><strong>Hand Glider{pack === 3 ? ' × 3' : ''}</strong><small><del data-no-translate>{money(15.99)}</del> <b>FREE</b> · every pack</small></div></div><div><img src={gliderAssets.orbb} alt="The Fly Orbb" /><div><strong>The Fly Orbb</strong><small><del data-no-translate>{money(27.99)}</del> {offer.flyOrbb ? <b>FREE · in your pack</b> : 'Free with 2+ gliders'}</small></div></div></div>
        <ProductPurchaseButton disabled={!ready || busy} onClick={buy} className="gravity-cta w-full"><Lock />{cta}</ProductPurchaseButton>
        <p className="gravity-order-total" data-no-translate>{pack} Pack · Total <strong>{money(total)}</strong></p>
        {error && <p role="alert" className="text-destructive text-sm mt-2">{error}</p>}
        <div className="gravity-benefits"><span><Gift />Free Hand Glider</span><span><Truck /><LocalShippingLabel /></span><span><BatteryCharging />Rechargeable</span><span><Lock />Secure payment</span></div>
        <p className="gravity-dispatch"><span className="gravity-dot" /> Ships by <strong>{dispatch}</strong> · Tracked delivery</p>
      </div>
    </section>
    <div className="gravity-feature-strip"><span><Truck /><FreeLocalShipping /></span><span><BatteryCharging />Rechargeable battery</span><span><ShieldCheck />Gyro stabilisation</span><span><Lock />Secure checkout</span></div>
    <section className="gravity-section gravity-container"><div className="gravity-section-heading"><p className="gravity-eyebrow">THE FLIGHT TEST</p><h2>See it survive</h2><p>Real flights, real crashes, real relaunches.</p></div><div className="gravity-videos">{gliderAssets.videos.map((src, i) => <figure key={src}><video src={src} controls muted playsInline preload="metadata" poster={gliderGallery[i]} /><figcaption>{['Crash Test', 'First Flight In The Park', 'Family Fun'][i]}</figcaption></figure>)}</div><div className="gravity-stats"><div><strong>45 <small>min</small></strong><span>Flight time*</span></div><div><strong>2,000 <small>yd</small></strong><span>Control range*</span></div><div><strong>5 <small>+</small></strong><span>Ages · adult supervision</span></div></div><p className="gravity-source">*Product specifications reported by the reference manufacturer; performance varies with conditions.</p></section>
    <section className="gravity-section gravity-detail-band"><div className="gravity-container gravity-editorial"><img src={gliderGallery[2]} alt="Yellow Gravity Glider in flight" loading="lazy" /><div><p className="gravity-eyebrow">BUILT TO FLY AGAIN</p><h2>Indestructible<br />by design</h2><p>Every part exists to survive the crash and fly again.</p><div className="gravity-feature-list">{[{ icon: Plane, title: 'Self-levelling gyro', text: 'Helps level the wings for steady flight from day one.' }, { icon: ShieldCheck, title: 'Silicone crash nose', text: 'A soft nose takes the impact and shields the electronics.' }, { icon: Waves, title: 'Floats if it hits water', text: 'The lightweight foam body stays on the surface.' }, { icon: BatteryCharging, title: 'Rechargeable and ready', text: 'Charge it, fly it, repeat. Landing gear included.' }].map((f) => <div key={f.title}><f.icon /><div><h3>{f.title}</h3><p>{f.text}</p></div></div>)}</div></div></div></section>
    <section className="gravity-section gravity-container"><div className="gravity-section-heading"><p className="gravity-eyebrow">READY, SET, FLY</p><h2>Airborne in three steps</h2><p>No tools. No soldering. Just a little open space.</p></div><div className="gravity-steps">{[['Charge and pair', 'Charge the included battery and switch on the controller.'], ['Give it a gentle toss', 'The gyro helps keep takeoff level and calm.'], ['Pick up and repeat', 'Bring it back, check it over and launch your next adventure.']].map(([title, text], i) => <div key={title}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p></div>)}</div></section>
    <section className="gravity-section gravity-detail-band"><div className="gravity-container"><div className="gravity-section-heading"><h2>Who it’s for</h2></div><div className="gravity-audiences">{[['The kid who breaks everything', 'Less screen time. More fresh air. A whole new adventure.'], ['Dads who never grew up', 'Fly together at the park. Take turns being the pilot.'], ['The gift that isn’t a screen', 'Hands-on, outdoors and rewarding from the very first flight.']].map(([title, text]) => <div key={title}><Plane /><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>
    <section className="gravity-section gravity-container"><div className="gravity-editorial"><img src={gliderGallery[3]} alt="Gravity Glider box and included accessories" loading="lazy" /><div><p className="gravity-eyebrow">BIG ADVENTURES, SMALL BOX</p><h2>The present that<br />gets them outside</h2><p>Three colours. Everything needed for a first flight. Pick a pack and make it an adventure together.</p><ul className="gravity-checklist"><li><Check />Controller and rechargeable battery included</li><li><Check />Free Hand Glider in every pack</li><li><Check />Free Fly Orbb with 2 or 3 gliders</li><li><Check />Ships two days after purchase</li></ul><Button className="gravity-action" onClick={() => choosePack(2)}>Choose a pack <Plane /></Button></div></div></section>
    <section className="gravity-section gravity-detail-band"><div className="gravity-container"><div className="gravity-section-heading"><h2>One plane starts a fight.<br />Two start a dogfight.</h2><p>Mix any colours. More planes, more adventures.</p></div><div className="gravity-comparison-packs">{([1, 2, 3] as const).map((n) => <div key={n} className={n === 2 ? 'selected' : ''}><span className="gravity-eyebrow">{n === 2 ? 'MOST POPULAR' : n === 3 ? 'BEST VALUE' : 'THE FIRST FLIGHT'}</span><img src={gliderGallery[n === 1 ? 4 : n === 2 ? 5 : 0]} alt={`${n} Gravity Glider pack`} loading="lazy" /><h3>{n} Pack</h3><p data-no-translate><strong>{money(GLIDER_OFFERS[n].each)}</strong> each · {money(GLIDER_OFFERS[n].total)} total</p><small>{GLIDER_OFFERS[n].handGliders} Hand Glider{n === 3 ? 's' : ''}{n > 1 ? ' + Fly Orbb' : ''} included</small><Button className="gravity-action" onClick={() => choosePack(n)}>Choose this pack</Button></div>)}</div><div className="gravity-gift-editorial">{[{ src: gliderAssets.hand, eyebrow: 'FREE WITH EVERY PACK', title: 'Hand Glider', text: 'A throw-and-glide foam plane for the moments between charges.' }, { src: gliderAssets.orbb, eyebrow: 'FREE WITH 2+ GLIDERS', title: 'The Fly Orbb', text: 'A hover ball for even more hands-on fun.' }].map((g) => <div key={g.title}><img src={g.src} alt={g.title} loading="lazy" /><div><p className="gravity-eyebrow">{g.eyebrow}</p><h3>{g.title}</h3><p>{g.text}</p></div></div>)}</div></div></section>
    <section className="gravity-section gravity-container"><div className="gravity-section-heading"><h2>Made for your first flight</h2><p>Gravity Glider vs. a hobby-grade trainer</p></div><div className="gravity-table-wrap"><table className="gravity-table"><thead><tr><th>What matters</th><th>Gravity Glider</th><th>Hobby-grade trainer</th></tr></thead><tbody>{[['Setup', 'Charge, pair and launch', 'Assembly and calibration'], ['Flight assistance', 'Self-levelling gyro', 'Experience often required'], ['Construction', 'Foam body, silicone nose', 'Model-dependent'], ['Battery and controller', 'Included', 'Often sold separately'], ['Free gifts', 'Hand Glider; Fly Orbb on 2+', 'Typically not included'], ['Who it’s for', 'Beginners and families', 'Hobby enthusiasts']].map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{i === 1 && <Check />}{cell}</td>)}</tr>)}</tbody></table></div></section>
    <section className="gravity-section gravity-detail-band"><div className="gravity-container"><div className="gravity-section-heading"><p className="gravity-eyebrow">FROM THE ORIGINAL PRODUCT PAGE</p><h2>What the pilots say</h2><p>Customer experiences published by Gravity Gliders.</p></div><div className="gravity-reviews">{reviews.map((r, i) => <article key={r.name}><img src={gliderAssets.reviews[i]} alt={`Customer photo published by Gravity Gliders: ${r.name}`} loading="lazy" /><div><h3>{r.title}</h3><p>“{r.text}”</p><strong>{r.name}</strong><small>Source: Gravity Gliders</small></div></article>)}</div></div></section>
    <section className="gravity-section gravity-container gravity-faq"><div className="gravity-section-heading"><h2>Before you take off</h2></div>{faqs.map(([q, a], i) => <div key={q}><Button variant="ghost" className="gravity-faq-toggle" aria-expanded={faq === i} onClick={() => setFaq(faq === i ? null : i)}>{q}<ChevronDown className={faq === i ? 'rotate-180' : ''} /></Button>{faq === i && <p>{a}</p>}</div>)}</section>
    <section className="gravity-final"><Plane /><h2>Your first flight<br />is minutes away</h2><p>Choose your colours. Pick your pack. Let the adventure begin.</p><Button className="gravity-action" onClick={() => choosePack(pack)}>Choose my pack <Plane /></Button></section>
    <footer className="gravity-footer"><strong>GRAVITY GLIDER</strong><span>© {new Date().getFullYear()} Panthari. All rights reserved.</span></footer>
    {sticky && <div className="gravity-sticky"><div data-no-translate><strong>{money(offer.each)} each</strong><small>{pack} Pack · {money(total)} total</small></div><ProductPurchaseButton disabled={!ready || busy} onClick={buy} className="gravity-cta"><Lock />{cta}</ProductPurchaseButton></div>}
  </main>;
}