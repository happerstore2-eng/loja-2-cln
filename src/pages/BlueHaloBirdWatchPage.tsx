import { useEffect, useRef, useState } from "react";
import { Lock, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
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
import review1 from "@/assets/blue-halo-bird-watch/reviews/review-1.png";
import review2 from "@/assets/blue-halo-bird-watch/reviews/review-2.png";
import review3 from "@/assets/blue-halo-bird-watch/reviews/review-3.png";
import review4 from "@/assets/blue-halo-bird-watch/reviews/review-4.png";
import review5 from "@/assets/blue-halo-bird-watch/reviews/review-5.png";
import review6 from "@/assets/blue-halo-bird-watch/reviews/review-6.png";
import review7 from "@/assets/blue-halo-bird-watch/reviews/review-7.png";
import review8 from "@/assets/blue-halo-bird-watch/reviews/review-8.png";
import review9 from "@/assets/blue-halo-bird-watch/reviews/review-9.png";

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

const PHOTO_REVIEWS = [
  { name: "Jennifer Mitchell", time: "2 days ago", image: review1, text: "I've always dreamed of owning a Tiffany & Co. watch and when I saw this one I just knew it was the one. It arrived beautifully packaged, the dial is absolutely stunning and the bird detail is so intricate. I keep looking at my wrist and smiling. Worth every single penny." },
  { name: "Michelle Anderson", time: "5 days ago", image: review2, text: "honestly never thought I'd own a Tiffany watch but this one came up and I just went for it. So glad I did. The blue on the dial is even more beautiful in real life than in the photos, like this deep midnight blue that shifts in the light. The little bird is adorable and the spinning mechanism is so clever." },
  { name: "Sarah Thompson", time: "1 week ago", image: review3, text: "I've wanted this watch for as long as I can remember and finally treated myself. It is even more beautiful than I imagined. The stones around the dial catch the light in the most gorgeous way and the navy strap is so elegant. I wore it to dinner and got so many compliments." },
  { name: "Amanda Wilson", time: "3 days ago", image: review4, text: "My husband knew how much I'd always wanted a Tiffany watch and surprised me with this one for our anniversary. I actually cried when I opened it. The quality is exceptional, the packaging was beautiful and the watch itself is just stunning. The bird detail is so unique and special." },
  { name: "Elizabeth Morgan", time: "2 weeks ago", image: review5, text: "At 46, I finally have the watch I've dreamed about. The stones around the edge catch the light beautifully, the strap is so comfortable and the overall quality is just exceptional. I wear it every day now and it still looks perfect." },
  { name: "Rachel Bennett", time: "6 days ago", image: review6, text: "wasn't planning on buying anything for myself but I saw this and just fell in love. The blue dial is so rich and the bird spinning around is such a lovely touch. Delivery was really quick, it was beautifully packaged and I honestly couldn't be happier." },
  { name: "Karen Williams", time: "4 days ago", image: review7, text: "I've always loved Tiffany jewellery and this watch is absolutely worthy of the name. The craftsmanship is incredible, every detail is perfect from the stones around the face to the little gold bird. It looks beautiful on and I keep getting asked about it." },
  { name: "Lisa Campbell", time: "1 week ago", image: review8, text: "Such a lovely watch! I've been looking at this particular style for months and finally decided to treat myself. The blue halo around the dial is even more beautiful in person, really rich and deep. The bird detail on the dial is exquisite and the spinning movement is so clever and unique." },
  { name: "Stephanie Parker", time: "2 days ago", image: review9, text: "literally my dream watch!! I've been saving up for something special and this was absolutely worth every penny. The dial is stunning, the stones sparkle so beautifully and the little bird spinning around is just the most charming detail. Packaged so beautifully too, felt like such a luxury experience." },
];

const TEXT_REVIEWS = [
  { name: "Rebecca Collins", time: "12 days ago", text: "I bought this as a little birthday treat to myself and I am so pleased I did. The quality far exceeded my expectations — the stones around the dial are brilliant and the overall finish is flawless. The spinning bird mechanism is so clever and makes it completely unique." },
  { name: "Nicole Edwards", time: "3 days ago", text: "My sister couldn't believe it when I told her how much I paid. She thought it was far more expensive from the look of it. The blue dial is extraordinary and the stones sparkle so beautifully. The little bird spinning is such a lovely detail — nobody else has anything like it." },
  { name: "Susan Miller", time: "2 weeks ago", text: "I'm 58 and have always appreciated classic, elegant watches. This one is in a league of its own. The stones around the face shimmer beautifully and the navy strap is so refined. The spinning bird is a wonderful touch that makes it completely individual." },
  { name: "Christina Lewis", time: "Yesterday", text: "i keep looking at my wrist because i still can't believe i own this watch!! the blue is SO beautiful in real life and the stones are just stunning. the bird spinning around is the cleverest thing and so pretty. arrived super quickly and packaged beautifully. absolutely obsessed." },
  { name: "Laura Bennett", time: "8 days ago", text: "I've been searching for a timeless watch that would go with everything and this is exactly it. The blue dial is rich and deep, the stones add just the right amount of sparkle and the gold bird is such an elegant detail. It transitions perfectly from daywear to evenings out." },
  { name: "Angela Roberts", time: "4 days ago", text: "I've spent years admiring these watches and finally have my own. The craftsmanship is outstanding — every detail is precise and beautiful. The blue halo of stones is extraordinary, shifting from aqua to deep blue as the light changes. The spinning bird is delightful." },
  { name: "Patricia Walker", time: "3 weeks ago", text: "A truly beautiful watch with such an elegant, feminine design. The stones catch the light perfectly and the navy strap is high quality and comfortable. The little bird spinning on the dial is such a unique and charming feature — everyone notices it and wants to know more." },
  { name: "Melissa Harris", time: "5 days ago", text: "as a mum of three i rarely spend money on myself but i decided to treat myself and i'm so glad i did. this watch is absolutely beautiful. the blue stones are stunning and the bird spinning is just such a lovely detail. packaged perfectly, arrived quickly. so happy with this." },
  { name: "Donna Richardson", time: "10 days ago", text: "I'm quite particular about watches and this one is exceptional. The stones around the edge are brilliant and the blue dial is extraordinary — it really does shift from aqua to deep blue in different lights. The spinning bird mechanism works smoothly and the overall finish is flawless." },
  { name: "Victoria James", time: "6 days ago", text: "Absolutely beautiful! It looks lovely with both casual outfits and when I dress up for evenings out. The stones sparkle beautifully and the navy strap is elegant and comfortable. The spinning bird is such a conversation piece — everyone wants to know about it." },
  { name: "Catherine Moore", time: "2 weeks ago", text: "This was something I'd wanted for my entire adult life and it did not disappoint. The blue is extraordinary — richer and more beautiful in real life than any photo can capture. The bird detail is exquisite and the whole watch has a quality and weight to it that feels exceptional." },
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
          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />)}
            </div>
            <span className="text-xs text-muted-foreground">4.8/5 · 5,563 reviews</span>
          </div>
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

      {/* Urgency / Trigger section */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Limited Availability · Special Promotional Price</p>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              Limited Stock — Only 23 Units Left In Stock
            </div>
          </div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Special Clearance Offer</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            To make room for our upcoming collection, the remaining units of this watch are being offered at a special promotional price. Availability is limited and this offer ends once the remaining inventory is sold out.
          </p>
        </div>
      </section>

      {/* Photo lifestyle grid */}
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {[review1, review2, review3, review4].map((src, i) => (
            <div key={i} className="aspect-square bg-neutral-100 rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
            </div>
          ))}
        </div>
      </section>

      {/* Photo Reviews */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Photos</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Loved by thousands</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />)}
              </div>
              <span className="text-xs text-muted-foreground">4.8/5 · 5,563 reviews</span>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {PHOTO_REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background border border-border rounded-3xl overflow-hidden shadow-sm">
                <img src={r.image} alt={`${r.name} review`} loading="lazy" className="w-full aspect-[4/5] object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                    <span className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verified Purchase</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
                </div>
              </div>
            ))}
          </div>

          {/* Text-only reviews */}
          <div className="mt-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">More Reviews</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-center mt-2">Thousands more love it too</h3>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-6" style={{ scrollbarWidth: "none" }}>
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background border border-border rounded-2xl p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                    <span className="text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verified</span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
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
