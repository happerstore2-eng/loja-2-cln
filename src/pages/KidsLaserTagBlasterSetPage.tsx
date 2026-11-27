import { useEffect, useRef, useState, type ReactNode } from "react";
import { Battery, ChevronLeft, ChevronRight, Lock, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buildConfiguredLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { KIDS_LASER_TAG_OFFER } from "@/lib/kidsLaserTagOffer";
import hero from "@/assets/kids-laser-tag/hero-chatgpt-b.png.asset.json";
import kit from "@/assets/kids-laser-tag/laser-02.jpg.asset.json";
import blaster from "@/assets/kids-laser-tag/laser-03.jpg.asset.json";
import backyard from "@/assets/kids-laser-tag/laser-04.jpg.asset.json";
import gift from "@/assets/kids-laser-tag/laser-05.jpg.asset.json";
import indoor from "@/assets/kids-laser-tag/laser-06.jpg.asset.json";
import target from "@/assets/kids-laser-tag/laser-07.jpg.asset.json";
import morning from "@/assets/kids-laser-tag/laser-08.jpg.asset.json";

const GALLERY = [
  { src: hero.url, alt: "Kids Laser Tag Blaster Set on Christmas morning" },
  { src: kit.url, alt: "Complete kit: four blasters and four chest targets" },
  { src: blaster.url, alt: "Blue laser tag blaster close-up" },
  { src: backyard.url, alt: "Kids playing laser tag in the backyard" },
  { src: gift.url, alt: "Four-player laser tag set ready to wrap for Christmas" },
  { src: indoor.url, alt: "Indoor laser tag battle with green and yellow blasters" },
  { src: target.url, alt: "LED chest target with lives display and adjustable straps" },
  { src: morning.url, alt: "Kids unwrapping and playing on Christmas morning" },
];

const SHIPPING = "Orders ship within 24 hours. Standard delivery in 5–7 business days, with full tracking.";
const RETURNS = "Free 30-day returns. If you're not in love with it, send it back for a full refund.";
const BATTERIES = "Batteries are not included. Each blaster and each chest target takes 3 AAA batteries — 24 AAA batteries total for the full set.";
const BENEFITS = [
  ["Screen-free fun", "Kids run, hide and laugh instead of scrolling."],
  ["Safe for indoors", "Infrared beams, no darts, no pellets, no mess."],
  ["Instant game on", "Lights and sounds make every hit feel real."],
  ["Built for play", "Lightweight blasters sized for small hands. Designed for ages 8 and up."],
  ["Fun for everyone", "Parents, siblings and friends can join the battle."],
  ["Ready to gift", "Arrives ready to wrap and play on Christmas morning."],
];
const MODES = [
  ["Single Shot", "Steady, precise shots for picking your moment."],
  ["Machine Gun", "Faster fire when the living room turns into a battlefield."],
  ["Laser Gun", "A mid-battle switch for a different feel and damage."],
  ["Plasma Gun", "High-impact shots when you want to finish the round."],
];
const STEPS = [
  ["Power up", "Insert 3 AAA batteries into each blaster and each chest target (batteries not included), then switch them on."],
  ["Pick your team", "Each player grabs a blaster and matching chest target in blue, red, green or yellow, and straps the target on."],
  ["Tag your opponents", "Aim at the other team’s chest targets. Lights and sounds signal every hit, and the lives display counts down."],
];
const FAQS = [
  ["What age is it for?", "It’s designed for kids aged 8+. Younger kids can play with a grown-up."],
  ["Is it safe to play indoors?", "Yes. The blasters use infrared light, not projectiles, so there’s nothing to break windows or hurt anyone."],
  ["Do I need batteries?", "Batteries are not included. Each blaster and each chest target takes 3 AAA batteries (24 AAA batteries total for the set)."],
  ["What weapon modes are included?", "The blasters have four modes: Single Shot, Machine Gun, Laser Gun and Plasma Gun. Each mode has different ammo and damage, so kids can change strategy mid-game."],
  ["Will it arrive before Christmas?", SHIPPING],
  ["What is your return policy?", RETURNS],
];

function Prices({ compact = false, inverse = false }: { compact?: boolean; inverse?: boolean }) {
  return <div className={`flex flex-wrap items-baseline gap-3 ${compact ? "text-sm" : "text-xl sm:text-2xl"}`}>
    <span className={`line-through ${inverse ? "text-background/60" : "text-muted-foreground"}`}>${KIDS_LASER_TAG_OFFER.compareAt.toFixed(2)}</span>
    <strong className={compact ? "text-lg" : "text-4xl sm:text-5xl font-semibold"}>${KIDS_LASER_TAG_OFFER.price.toFixed(2)}</strong>
  </div>;
}

function Editorial({ eyebrow, title, description, photo, reverse = false, children }: { eyebrow: string; title: string; description: string; photo: typeof GALLERY[number]; reverse?: boolean; children?: ReactNode }) {
  return <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 grid lg:grid-cols-2 gap-6 lg:gap-16 items-center">
    <img src={photo.src} alt={photo.alt} loading="lazy" className={`w-full aspect-square object-cover rounded-xl ${reverse ? "lg:order-2" : ""}`} />
    <div className="min-w-0">
      <p className="text-[10px] uppercase text-muted-foreground">{eyebrow}</p>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-tight">{title}</h2>
      <p className="mt-5 text-sm sm:text-base text-muted-foreground leading-relaxed">{description}</p>
      {children}
    </div>
  </section>;
}

export default function KidsLaserTagBlasterSetPage() {
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sticky, setSticky] = useState(false);
  const buying = useRef(false);
  const buySection = useRef<HTMLElement>(null);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => setSticky((buySection.current?.getBoundingClientRect().bottom ?? 1) < 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Kids Laser Tag Blaster Set — $59 | Panthari";
    const entries = [
      ["name", "description", "A 4-player infrared laser tag set with four blasters and four chest targets. Ages 8+. $59, with tracked US shipping and free 30-day returns."],
      ["property", "og:title", document.title],
      ["property", "og:description", "Kids Laser Tag Blaster Set — four-player screen-free fun for $59."],
      ["property", "og:type", "product"],
      ["name", "twitter:card", "summary"],
    ];
    const restore = entries.map(([attribute, name, content]) => {
      const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);
      const meta = existing ?? document.createElement("meta");
      const oldContent = meta.getAttribute("content");
      meta.setAttribute(attribute, name);
      meta.setAttribute("content", content);
      if (!existing) document.head.appendChild(meta);
      return () => { if (!existing) meta.remove(); else if (oldContent !== null) meta.setAttribute("content", oldContent); else meta.removeAttribute("content"); };
    });
    return () => { document.title = previousTitle; restore.forEach((fn) => fn()); };
  }, []);

  const buy = async () => {
    if (buying.current) return;
    buying.current = true;
    setBusy(true);
    try {
      const url = await buildConfiguredLuxuryCheckoutUrl(KIDS_LASER_TAG_OFFER.key, 1, "USD", "US");
      if (!url) throw new Error("Checkout is unavailable. Please try again.");
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to open checkout. Please try again.");
    } finally {
      buying.current = false;
      setBusy(false);
    }
  };

  const cta = (isSticky = false) => <ProductPurchaseButton onClick={buy} disabled={busy} aria-busy={busy} className={`w-full rounded-full py-4 px-4 text-sm font-semibold ${isSticky ? "sm:w-auto sm:px-8" : ""}`}>
    <Lock className="h-4 w-4" />{busy ? "Opening checkout…" : isSticky ? "Add to Cart — $59" : "Get Yours Before Christmas — $59"}
  </ProductPurchaseButton>;

  return <div className="kids-laser-tag-page min-h-screen bg-background text-foreground pb-28" lang="en-US" dir="ltr" data-no-translate>
    <MaisonHeader hideNav hideTopBar />
    <main>
      <section ref={buySection} id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div className="min-w-0">
          <div className="relative aspect-square bg-secondary rounded-xl overflow-hidden" onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => {
            const end = event.changedTouches[0]?.clientX;
            if (touchStart.current !== null && end !== undefined && Math.abs(end - touchStart.current) > 40) setActive((i) => (i + (end < (touchStart.current ?? end) ? 1 : -1) + GALLERY.length) % GALLERY.length);
            touchStart.current = null;
          }}>
            <img src={GALLERY[active].src} alt={GALLERY[active].alt} fetchPriority="high" className="w-full h-full object-contain" />
            <div className="absolute bottom-3 right-3 flex items-center gap-2">
              <Button variant="secondary" size="icon" aria-label="Previous photo" onClick={() => setActive((i) => (i + GALLERY.length - 1) % GALLERY.length)}><ChevronLeft /></Button>
              <span className="bg-background text-foreground rounded-md px-3 py-2 text-xs tabular-nums">{active + 1} / {GALLERY.length}</span>
              <Button variant="secondary" size="icon" aria-label="Next photo" onClick={() => setActive((i) => (i + 1) % GALLERY.length)}><ChevronRight /></Button>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {GALLERY.map((photo, i) => <Button key={photo.src} variant="outline" onClick={() => setActive(i)} aria-label={`View photo ${i + 1}: ${photo.alt}`} aria-pressed={active === i} className={`h-auto p-0 aspect-square rounded-lg overflow-hidden border-2 bg-secondary ${active === i ? "border-foreground" : "border-transparent"}`}><img src={photo.src} alt="" className="w-full h-full object-contain" /></Button>)}
          </div>
        </div>
        <div className="flex flex-col min-w-0">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl leading-[1.05]">Kids Laser Tag Blaster Set</h1>
          <p className="text-sm mt-3">★★★★★ 4.9/5</p>
          <p className="text-xs text-muted-foreground mt-4">4-player set · Ages 8+ · Christmas gift</p>
          <h2 className="font-serif text-2xl sm:text-3xl mt-6 leading-tight">The Christmas Gift That Gets Kids Off the Couch and Into the Game</h2>
          <p className="text-sm sm:text-base text-muted-foreground mt-4 leading-relaxed">A laser tag blaster set made for living rooms, backyards and birthday parties. Hours of active, screen-free fun, and the whole family can join in.</p>
          <div className="mt-6"><Prices /></div>
          <p className="text-xs text-muted-foreground mt-2 inline-flex items-center gap-2"><Truck className="h-3.5 w-3.5" />Local Shipping · US.</p>
          <div className="mt-6">{cta()}</div>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" />Secure checkout</span>
            <span className="inline-flex items-center gap-1"><Truck className="h-3 w-3" />Ships across the US</span>
            <span className="inline-flex items-center gap-1"><Battery className="h-3 w-3" />Batteries not included</span>
          </div>
          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border text-center text-[10px]">
            <div><Truck className="h-4 w-4 mx-auto mb-2" /><p>Ships in 24h with full tracking.</p></div>
            <div><RotateCcw className="h-4 w-4 mx-auto mb-2" /><p>30-Day Returns</p></div>
            <div><ShieldCheck className="h-4 w-4 mx-auto mb-2" /><p>Secure Checkout</p></div>
          </div>
        </div>
      </section>

      <Editorial eyebrow="Why kids (and parents) love it" title="Off the couch. Into the game." description="A 4-player infrared laser tag set built for real play at home — no screens, no foam darts, no mess." photo={GALLERY[3]}>
        <ul className="mt-6 space-y-3 text-sm text-muted-foreground leading-relaxed">{BENEFITS.map(([title, text]) => <li key={title}><strong className="text-foreground">{title}:</strong> {text}</li>)}</ul>
      </Editorial>
      <div className="bg-secondary/40">
        <Editorial reverse eyebrow="What’s in the box" title="Everything 4 players need to start the battle" description="A complete 4-player set in team colors — blue, red, green and yellow — so everyone has their own gear." photo={GALLERY[1]}>
          <ul className="mt-5 space-y-3 list-disc pl-5 text-sm text-muted-foreground leading-relaxed">
            <li>4 infrared laser tag blasters (blue, red, green and yellow)</li>
            <li>4 LED chest targets with adjustable straps and a lives display</li><li>User guide</li>
          </ul>
          <p className="mt-5 text-sm leading-relaxed font-medium">{BATTERIES}</p>
        </Editorial>
      </div>
      <Editorial eyebrow="How it plays" title="Four weapon modes. Lights and sounds on every hit." description="Strap on a chest target, pick a team color and start the battle. Hits register on the chest target, and lights and sounds make every tag feel real. Switch modes to change your strategy mid-game." photo={GALLERY[2]}>
        <ul className="mt-6 space-y-3 text-sm text-muted-foreground leading-relaxed">{MODES.map(([title, text]) => <li key={title}><strong className="text-foreground">{title}:</strong> {text}</li>)}</ul>
      </Editorial>

      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-3xl mx-auto"><p className="text-[10px] uppercase text-muted-foreground">How to start — Ready in minutes</p><h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-tight">Pick a color. Strap in. Game on.</h2></div>
          <ol className="grid md:grid-cols-3 gap-8 lg:gap-12 mt-10">{STEPS.map(([title, text], i) => <li key={title} className="border-t border-border pt-5"><span className="text-sm text-muted-foreground">0{i + 1}</span><h3 className="font-serif text-2xl mt-3">{title}</h3><p className="mt-3 text-sm text-muted-foreground leading-relaxed">{text}</p></li>)}</ol>
        </div>
      </section>
      <section className="container mx-auto px-4 lg:px-8 py-12 lg:py-20">
        <div className="text-center max-w-3xl mx-auto"><p className="text-[10px] uppercase text-muted-foreground">Made for Christmas morning</p><h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-tight">Unwrap it. Play it. That’s the gift.</h2><p className="mt-5 text-sm sm:text-base text-muted-foreground leading-relaxed">A present that gets boys off the couch and into the game — in the living room, the backyard, or wherever the battle takes them.</p></div>
        <div className="grid md:grid-cols-3 gap-6 mt-8">{[[GALLERY[4], "Ready to wrap and put under the tree."], [GALLERY[7], "The kind of gift that gets played before breakfast."], [GALLERY[3], "Backyard battles, no darts to pick up after."]].map(([photo, caption]) => {
          if (typeof photo === "string" || typeof caption !== "string") return null;
          return <figure key={photo.src}><img src={photo.src} alt={photo.alt} loading="lazy" className="aspect-square w-full object-cover rounded-xl" /><figcaption className="text-sm mt-3 text-center text-muted-foreground">{caption}</figcaption></figure>;
        })}</div>
      </section>
      <Editorial reverse eyebrow="A closer look" title="Blasters and chest targets, built to match" description="Each player gets a color-matched blaster and LED chest target, with a lives display and adjustable straps that fit kids and can work for grown-ups too." photo={GALLERY[6]} />
      <figure className="container mx-auto px-4 lg:px-8 pb-12"><img src={indoor.url} alt={GALLERY[5].alt} loading="lazy" className="w-full aspect-[4/3] lg:aspect-[2/1] object-cover rounded-xl" /></figure>

      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-4xl">
        <div className="grid sm:grid-cols-3 gap-6 text-center">{[
          { icon: Truck, title: "Local Shipping · US.", text: SHIPPING },
          { icon: RotateCcw, title: "30-Day Free Returns", text: RETURNS },
          { icon: ShieldCheck, title: "Secure checkout", text: "Not in love? Send it back, full refund." },
        ].map(({ icon: Icon, title, text }) => <div key={title} className="border-t border-border pt-6"><Icon className="h-5 w-5 mx-auto mb-3" /><h3 className="text-sm font-semibold">{title}</h3><p className="mt-2 text-xs text-muted-foreground leading-relaxed">{text}</p></div>)}</div>
      </section>
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Before you order</h2>
        <Accordion type="single" collapsible>{FAQS.map(([q, a], i) => <AccordionItem key={q} value={`faq-${i}`}><AccordionTrigger className="text-sm text-left">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground leading-relaxed">{a}</AccordionContent></AccordionItem>)}</Accordion>
      </section>
      <section className="bg-foreground text-background py-12 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-2xl">
          <p className="text-sm">Kids Laser Tag Blaster Set</p><div className="flex justify-center mt-4"><Prices inverse /></div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-6 leading-tight">Get yours before Christmas.</h2>
          <p className="mt-4 text-sm sm:text-base text-background/80 leading-relaxed">A 4-player infrared set for living rooms, backyards and birthday parties. Ages 8+.</p>
          <div className="mt-6 max-w-md mx-auto">{cta()}</div>
        </div>
      </section>
    </main>
    <MaisonFooter isolated />
    {sticky && <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border px-4 py-3"><div className="container mx-auto flex items-center justify-between gap-3"><div className="shrink-0"><p className="hidden sm:block text-xs mb-1">Kids Laser Tag Blaster Set</p><Prices compact /></div><div className="min-w-0 flex-1 sm:flex-none">{cta(true)}</div></div></div>}
  </div>;
}