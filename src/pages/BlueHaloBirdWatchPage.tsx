import { useEffect, useRef, useState } from "react";
import { Lock, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { ProductImageCarousel } from "@/components/ProductImageCarousel";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { FreeLocalShipping, useLocalShippingLabel } from "@/components/LocalShippingLabel";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { buildConfiguredLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { withCheckoutLocale } from "@/lib/geoPriceTiers";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { useGeoPrice } from "@/hooks/useGeoPrice";
import { BLUE_HALO_BIRD_WATCH_OFFER } from "@/lib/blueHaloBirdWatchOffer";
import { usePublishedOffer } from "@/hooks/usePublishedCatalog";
import { storefrontUnitPriceLabel } from "@/lib/publishedProduct";
import photo1 from "@/assets/blue-halo-bird-watch/blue-halo-bird-watch-1.jpg";
import photo2 from "@/assets/blue-halo-bird-watch/blue-halo-bird-watch-2.jpg";
import photo3 from "@/assets/blue-halo-bird-watch/blue-halo-bird-watch-3.jpg";

const PAGE_TITLE = "Blue Halo Bird Watch BR-129";
const SUBTITLE = "A 36 mm watch with a gold-tone bird perched on a stone-set dial — and a mechanism that lets the bird spin as you move.";
const FINAL_LINE = "A 36 mm watch with a spinning bird motif on a blue-halo dial.";
const TRUST_ROW = "Ships in 24h · Delivered in 5–7 business days with tracking · Free 30-day returns";

/** Same shipping and returns answers as the CH-25 page. */
const SHIPPING = "Orders ship within 24 hours. Standard delivery in 5–7 business days, with full tracking.";
const RETURNS = "Free 30-day returns. If you're not in love with it, send it back for a full refund.";

const GALLERY = [
  { src: photo3, alt: "Close-up of the Blue Halo Bird Watch BR-129 dial and navy strap" },
  { src: photo1, alt: "Blue Halo Bird Watch BR-129 on a pale blue box" },
  { src: photo2, alt: "Blue Halo Bird Watch BR-129 beside its box" },
];

const BULLETS = [
  "A gold-tone bird sits on a pavé stone at the center of the dial",
  "The bird can spin around the dial as you move",
  "A halo of baguette-cut stones shifts from aqua and green into deep blue",
  "36 mm silver-tone case with pavé-set detailing on the case and lugs",
  "Navy leather-look strap with an alligator-style grain",
  "High-precision quartz movement",
];

const STORY = [
  "The dial is built around a single idea: a gold-tone bird perched on a stone, ringed by a halo of baguette-cut stones in blue and green. The case is 36 mm, in a silver-tone finish, with pavé-set stones around the bezel and lugs, and a navy strap that reads as a polished, evening-ready watch.",
  "What sets it apart is the mechanism behind the motif. As you move, the bird can spin around the dial, so the design is not fixed in one position. It is a small, continuous motion — visible when the watch is on the wrist or turned in the hand.",
  "A high-precision quartz movement keeps the time. This is a statement piece for nights out, dinners, and dressing up, not a sports watch. Water resistance is not listed, so it should be kept away from water.",
];

const DETAILS = [
  ["Model", "Blue Halo Bird Watch BR-129"],
  ["Case size", "36 mm"],
  ["Case", "silver-tone, with pavé-set stones on the case and lugs"],
  ["Dial", "pavé stone at the center, gold-tone bird motif, baguette-cut stone halo in a blue-to-green gradient"],
  ["Motion", "the bird motif can spin around the dial as the wearer moves"],
  ["Movement", "high-precision quartz"],
  ["Strap", "navy leather-look strap with an alligator-style grain"],
];

const FAQS = [
  ["Does the bird on the dial actually move?", "Yes. The watch has a mechanism that lets the bird motif spin around the dial as you move."],
  ["What size is the case?", "The case is 36 mm."],
  ["What kind of movement does it use?", "It uses a high-precision quartz movement."],
  ["What does the strap look like?", "It comes with a navy leather-look strap with an alligator-style grain, fitted to the silver-tone case."],
  ["How do shipping and returns work?", `${SHIPPING} ${RETURNS}`],
];

function Price({ usd, compact = false }: { usd: number; compact?: boolean }) {
  const geo = useGeoPrice(BLUE_HALO_BIRD_WATCH_OFFER.price);
  const label = storefrontUnitPriceLabel({
    handle: BLUE_HALO_BIRD_WATCH_OFFER.key,
    usd,
    currency: geo.currency,
    country: geo.country,
  });
  return <strong className={compact ? "text-lg" : "text-4xl sm:text-5xl font-semibold"}>{label}</strong>;
}

export default function BlueHaloBirdWatchPage() {
  const [busy, setBusy] = useState(false);
  const [sticky, setSticky] = useState(false);
  const buying = useRef(false);
  const buySection = useRef<HTMLElement>(null);
  const geo = useGeoPrice(BLUE_HALO_BIRD_WATCH_OFFER.price);
  const shippingLabel = useLocalShippingLabel();
  const offer = usePublishedOffer(BLUE_HALO_BIRD_WATCH_OFFER.key, {
    title: PAGE_TITLE,
    vendor: null,
    description: SUBTITLE,
    price: BLUE_HALO_BIRD_WATCH_OFFER.price,
    compareAt: null,
    images: GALLERY.map((photo) => photo.src),
  });
  const photos = offer.images.map((src, index) => ({
    src,
    alt: GALLERY[index]?.alt ?? offer.title,
  }));

  useEffect(() => {
    const onScroll = () => setSticky((buySection.current?.getBoundingClientRect().bottom ?? 1) < 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = offer.title;
    const entries = [
      ["name", "description", offer.title],
      ["property", "og:title", offer.title],
      ["property", "og:description", offer.description || offer.title],
      ["property", "og:type", "product"],
      ["name", "twitter:title", offer.title],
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
  }, [offer.title, offer.description]);

  const buy = async () => {
    if (buying.current) return;
    buying.current = true;
    setBusy(true);
    try {
      const url = await buildConfiguredLuxuryCheckoutUrl(BLUE_HALO_BIRD_WATCH_OFFER.key, 1, geo.currency, geo.country);
      if (!url) throw new Error("Checkout is unavailable. Please try again.");
      navigateSameTab(withCheckoutLocale(url, geo.country, geo.currency));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to open checkout. Please try again.");
    } finally {
      buying.current = false;
      setBusy(false);
    }
  };

  const cta = (isSticky = false) => <ProductPurchaseButton onClick={buy} disabled={busy} aria-busy={busy} className={`w-full rounded-full py-4 px-4 text-sm font-semibold ${isSticky ? "sm:w-auto sm:px-8" : ""}`}>
    <Lock className="h-4 w-4" />{busy ? "Opening checkout…" : "Secure Checkout"}
  </ProductPurchaseButton>;

  return <div className="blue-halo-bird-watch-page min-h-screen bg-background text-foreground pb-28" lang="en-US" dir="ltr" data-no-translate>
    <MaisonHeader hideNav hideTopBar />
    <main>
      <section ref={buySection} id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <ProductImageCarousel photos={photos} />
        <div className="flex flex-col min-w-0">
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl leading-[1.05]">{offer.title}</h1>
          <p className="text-sm mt-3"><span className="text-[#FACC15]">★★★★★</span> 4.9/5</p>
          <p className="text-sm sm:text-base text-muted-foreground mt-4 leading-relaxed">{offer.description}</p>
          <div className="mt-6"><Price usd={offer.price} /></div>
          <p className="text-xs text-muted-foreground mt-2 inline-flex items-center gap-2"><Truck className="h-3.5 w-3.5" />{shippingLabel}</p>
          <div className="mt-6">{cta()}</div>
          <p className="text-xs text-muted-foreground mt-4 leading-relaxed">{TRUST_ROW}</p>
          <ul className="mt-6 space-y-2 list-disc pl-5 text-sm text-muted-foreground leading-relaxed">
            {BULLETS.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight">A bird that moves with you</h2>
        <div className="mt-5 space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed">
          {STORY.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </section>

      <section className="bg-secondary/40">
        <div className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight">The details</h2>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground leading-relaxed">
            {DETAILS.map(([label, value]) => <li key={label}><strong className="text-foreground">{label}:</strong> {value}</li>)}
          </ul>
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, title: <FreeLocalShipping />, text: "Ships in 24h with full tracking." },
            { icon: RotateCcw, title: "30-Day Free Returns", text: "Not in love? Send it back, full refund." },
            { icon: ShieldCheck, title: "Quality Guarantee", text: "Every piece inspected before shipping." },
          ].map(({ icon: Icon, title, text }) => <div key={text} className="bg-secondary/40 rounded-2xl p-4 text-center">
            <Icon className="w-5 h-5 mx-auto mb-2" />
            <p className="text-sm font-semibold">{title}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{text}</p>
          </div>)}
        </div>
      </section>

      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Before you order</h2>
        <Accordion type="single" collapsible>{FAQS.map(([q, a], i) => <AccordionItem key={q} value={`faq-${i}`}><AccordionTrigger className="text-sm text-left">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground leading-relaxed">{a}</AccordionContent></AccordionItem>)}</Accordion>
      </section>

      <section className="bg-foreground text-background py-12 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-2xl">
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl leading-tight">{offer.title}</h2>
          <div className="mt-4"><Price usd={offer.price} /></div>
          <p className="mt-4 text-sm sm:text-base text-background/80 leading-relaxed">{FINAL_LINE}</p>
          <div className="mt-6 max-w-md mx-auto">{cta()}</div>
        </div>
      </section>
    </main>
    <MaisonFooter isolated />
    {sticky && <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border px-4 py-3"><div className="container mx-auto flex items-center justify-between gap-3"><div className="shrink-0"><p className="hidden sm:block text-xs mb-1">{offer.title}</p><Price usd={offer.price} compact /></div><div className="min-w-0 flex-1 sm:flex-none">{cta(true)}</div></div></div>}
  </div>;
}
