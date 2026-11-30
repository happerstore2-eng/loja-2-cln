import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Lock, Truck } from "lucide-react";
import { toast } from "sonner";
import { MaisonFooter, MaisonHeader } from "@/components/MaisonLayout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useLocalShippingLabel } from "@/components/LocalShippingLabel";
import { usePublishedOffer } from "@/hooks/usePublishedCatalog";
import { useGeoCountry } from "@/hooks/useGeoCountry";
import { withCheckoutLocale } from "@/lib/geoPriceTiers";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { buildToddlerBeeCheckoutUrl } from "@/lib/toddlerBeeFloorProjectorCheckout";
import {
  BEE_BULLETS,
  BEE_DEFAULT_PACK,
  BEE_FEATURES,
  BEE_GALLERY,
  BEE_MYSTERY,
  BEE_PACKS,
  BEE_RETURNS,
  BEE_SHIPPING,
  BEE_VIDEOS,
  BEE_WARRANTY_PRICE,
  TODDLER_BEE_DESCRIPTION,
  TODDLER_BEE_HANDLE,
  TODDLER_BEE_TITLE,
  beeDiffMoney,
  beeMarket,
  beeMoney,
  beeSavePercent,
  beeSumMoney,
  type BeePack,
} from "@/lib/toddlerBeeFloorProjectorOffer";

const GALLERY = [
  { src: BEE_GALLERY[0], alt: "Toddler Bee Floor Projector BP-69" },
  { src: BEE_GALLERY[1], alt: "Toddler Bee Floor Projector BP-69 on the floor" },
  { src: BEE_GALLERY[2], alt: "How the Toddler Bee Floor Projector BP-69 works" },
  { src: BEE_GALLERY[3], alt: "Toddler Bee Floor Projector BP-69 play scene" },
  { src: BEE_GALLERY[4], alt: "Made for little stompers" },
  { src: BEE_GALLERY[5], alt: "Toddler Bee Floor Projector BP-69 by the fireplace" },
  { src: BEE_GALLERY[6], alt: "Toddler and parent with the Toddler Bee Floor Projector BP-69" },
];

const TICKER = [
  "🎄 LIMITED-TIME SALE · UP TO 50% OFF",
  "🚚 FREE SHIPPING · 30-DAY WARRANTY · SECURE CHECKOUT",
  "⭐ THE GLOWING FLOOR GAME TODDLERS CAN'T STOP STOMPING 🐝",
];

const PAYMENTS = ["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay", "Google Pay", "Shop Pay"];

const PAGE_STYLE = `
.bp69-page { font-family: Poppins, sans-serif; }
.bp69-anton {
  font-family: Anton, sans-serif;
  letter-spacing: 0.04em;
  color: #F5B521;
  background-image: linear-gradient(90deg, #FFD76A, #F5B521 42%, #FFD76A);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
@keyframes bp69-marquee { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
.bp69-marquee { display: flex; width: max-content; animation: bp69-marquee 32s linear infinite; }
@media (prefers-reduced-motion: reduce) { .bp69-marquee { animation: none; } }
`;

function useMidnightCountdown() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const diff = Math.max(0, end.getTime() - now);
  const parts = [Math.floor(diff / 3600000), Math.floor((diff % 3600000) / 60000), Math.floor((diff % 60000) / 1000)];
  return parts.map((part) => String(part).padStart(2, "0")).join(" : ");
}

function GiftIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" className="h-[22px] w-[22px] shrink-0">
      <rect x="3" y="11" width="18" height="10" rx="1.5" fill="#0F1B3D" />
      <path d="M2.5 8.2h19v3.2H2.5z" fill="#F5B521" />
      <path d="M12 8.2v12.8" stroke="#FFD76A" strokeWidth="1.6" />
      <path d="M12 8.4c0-2.6 1.8-4.6 3.6-4 1.3.4.9 2.2-.2 3.1H12" fill="none" stroke="#A86F00" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M12 8.4c0-2.6-1.8-4.6-3.6-4-1.3.4-.9 2.2.2 3.1H12" fill="none" stroke="#A86F00" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function Gallery({ photos }: { photos: { src: string; alt: string }[] }) {
  const [active, setActive] = useState(0);
  const touchStart = useRef<number | null>(null);
  const count = photos.length;
  const index = count === 0 ? 0 : Math.min(active, count - 1);
  const photo = photos[index];
  const go = (step: number) => setActive((current) => (current + step + count) % count);
  if (!photo) return null;
  return (
    <div className="min-w-0">
      <div
        className="relative aspect-square overflow-hidden rounded-3xl bg-[#FFF8E6]"
        onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          const end = event.changedTouches[0]?.clientX;
          const start = touchStart.current;
          touchStart.current = null;
          if (start == null || end == null || Math.abs(end - start) < 40) return;
          go(end < start ? 1 : -1);
        }}
      >
        <img src={photo.src} alt={photo.alt} className="h-full w-full object-contain" />
        {count > 1 && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#0F1B3D] shadow">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#0F1B3D] shadow">
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {photos.map((item, i) => (
          <button
            key={`${item.src}-${i}`}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`View photo ${i + 1}: ${item.alt}`}
            aria-pressed={i === index}
            className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white"
            style={{ outline: i === index ? "2px solid #F5B521" : "2px solid #F0DFB0", outlineOffset: 0 }}
          >
            <img src={item.src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ToddlerBeeFloorProjectorPage() {
  const country = useGeoCountry();
  const market = beeMarket(country);
  const shippingLabel = useLocalShippingLabel();
  const offer = usePublishedOffer(TODDLER_BEE_HANDLE, {
    title: TODDLER_BEE_TITLE,
    vendor: null,
    description: TODDLER_BEE_DESCRIPTION,
    price: BEE_PACKS[0].price,
    compareAt: BEE_PACKS[0].compareAt,
    images: [...BEE_GALLERY],
  });
  const photos = offer.images.map((src, index) => ({ src, alt: GALLERY[index]?.alt ?? offer.title }));
  const [packKey, setPackKey] = useState<string>(BEE_DEFAULT_PACK.key);
  const [mystery, setMystery] = useState(true);
  const [busy, setBusy] = useState(false);
  const buying = useRef(false);
  const countdown = useMidnightCountdown();
  const money = (usd: number) => beeMoney(usd, market.currency);

  const selected = BEE_PACKS.find((pack) => pack.key === packKey) ?? BEE_DEFAULT_PACK;
  const basePrice = offer.price;
  const baseCompare = offer.compareAt;
  const packPrice = selected.key === BEE_PACKS[0].key ? offer.price : selected.price;
  const packCompare = selected.key === BEE_PACKS[0].key ? offer.compareAt : selected.compareAt;
  const baseSave = beeSavePercent(basePrice, baseCompare);
  const bundleSave = packCompare != null && packCompare > packPrice ? beeDiffMoney(packPrice, packCompare, market.currency) : money(0);
  const totalLabel = beeSumMoney(mystery ? [packPrice, BEE_MYSTERY.price] : [packPrice], market.currency);

  const faqs = useMemo(() => {
    const local = (usd: number) => beeMoney(usd, market.currency);
    const was = offer.compareAt == null ? "" : ` (was ${local(offer.compareAt)})`;
    return [
      ["What is the Toddler Bee Floor Projector BP-69?", "It sits on the floor and projects a glowing garden. Little bugs pop up and burst into flowers when a toddler stomps them, so they jump, giggle, and play. Plug it in and play — there is no setup."],
      ["Who is it for?", "Toddlers and little kids who love to jump and stomp. It works best in a dim room, where the garden glows brightest. Younger children should play with a grown-up nearby."],
      ["How do the bundle offers work?", `One projector is ${local(offer.price)}${was}. Two are ${local(BEE_PACKS[1].price)} (was ${local(BEE_PACKS[1].compareAt)}). Three are ${local(BEE_PACKS[2].price)} (was ${local(BEE_PACKS[2].compareAt)}), and that pack shows a free 30-day warranty. Add the Surprise Mystery Box MB-09 to any pack for ${local(BEE_MYSTERY.price)}. The total updates before checkout.`],
      ["When will my order arrive?", BEE_SHIPPING],
      ["What if it arrives damaged, or I change my mind?", BEE_RETURNS],
    ];
  }, [market.currency, offer.price, offer.compareAt]);

  useEffect(() => {
    const id = "bp69-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@400;600;700;800&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = offer.title;
    const entries: [string, string, string][] = [
      ["name", "description", offer.description || offer.title],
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
      const url = await buildToddlerBeeCheckoutUrl(
        selected.key,
        mystery ? [BEE_MYSTERY.key] : [],
        market.currency,
        market.country,
      );
      navigateSameTab(withCheckoutLocale(url, market.country, market.currency));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to open checkout. Please try again.");
    } finally {
      buying.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="bp69-page min-h-screen overflow-x-clip bg-[#FBF7EE] text-[#0F1B3D]" lang="en-US" dir="ltr" data-no-translate>
      <style>{PAGE_STYLE}</style>
      <MaisonHeader hideNav hideTopBar />
      <div data-bp69="countdown" className="border-b-[3px] border-[#F5B521] bg-[#0F1B3D] px-3 py-2.5 text-center">
        <p className="bp69-anton text-sm leading-none sm:text-xl">LIMITED-TIME SALE · ENDS IN: {countdown}</p>
      </div>
      <div data-bp69="ticker" className="overflow-hidden bg-[#0F1B3D]">
        <div className="bp69-marquee py-2.5">
          {(["a", "b"] as const).map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === "b" ? true : undefined}>
              {TICKER.map((item) => (
                <span key={`${copy}-${item}`} className="whitespace-nowrap px-6 text-[11px] font-bold uppercase tracking-[0.12em] text-white sm:text-xs">
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <main>
        <section data-bp69="buy" className="mx-auto grid max-w-6xl gap-8 px-4 py-6 lg:grid-cols-2 lg:gap-12 lg:py-12">
          <Gallery photos={photos} />
          <div className="min-w-0">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-[#A86F00] px-3 py-1 text-[11px] font-bold text-white">100+ orders in the last 24h</span>
              <span className="rounded-full border border-[#F0DFB0] bg-[#FFF4D6] px-3 py-1 text-[11px] font-bold text-[#0F1B3D]">🐝 LIMITED-TIME SALE · UP TO 50% OFF</span>
            </div>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">{offer.title}</h1>
            <p className="mt-2 text-sm font-semibold text-[#F5B521]">★★★★★ <span className="text-[#0F1B3D]">4.9/5</span></p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFF8E6] px-3 py-1 text-xs font-semibold text-[#0F1B3D]">
              <Truck className="h-3.5 w-3.5 text-[#A86F00]" aria-hidden />{shippingLabel}
            </p>
            <p className="mt-3 inline-flex rounded-full border border-[#F5B521] px-3 py-1 text-[11px] font-bold tracking-wide text-[#A86F00]">
              90% SOLD OUT | LOW STOCK 🐝
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <strong data-testid="bee-price" className="text-4xl font-extrabold text-[#A86F00]">{money(basePrice)}</strong>
              {baseCompare != null && baseCompare > basePrice && <span className="text-lg text-[#8A91A3] line-through">{money(baseCompare)}</span>}
              {baseSave > 0 && <span className="rounded-full bg-[#0F1B3D] px-2.5 py-1 text-xs font-bold text-white">SAVE {baseSave}%</span>}
            </div>
            <ul className="mt-5 space-y-2">
              {BEE_BULLETS.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm font-semibold">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B521]" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#F0DFB0] bg-[#FFF4D6] px-3 py-3 sm:px-4">
              <span className="shrink-0 text-2xl font-extrabold leading-none text-[#A86F00]">−50%</span>
              <p data-testid="bee-savings" className="min-w-0 text-xs font-semibold leading-snug sm:text-sm">
                LIMITED-TIME OFFER · You&apos;re saving {bundleSave} on your bundle
              </p>
            </div>
            <fieldset className="mt-5 min-w-0 space-y-3">
              <legend className="sr-only">Choose your pack</legend>
              {BEE_PACKS.map((pack) => (
                <PackCard
                  key={pack.key}
                  pack={pack}
                  selected={pack.key === selected.key}
                  price={pack.key === BEE_PACKS[0].key ? offer.price : pack.price}
                  compareAt={pack.key === BEE_PACKS[0].key ? offer.compareAt : pack.compareAt}
                  money={money}
                  mystery={mystery}
                  onSelect={() => setPackKey(pack.key)}
                  onToggleMystery={() => setMystery((current) => !current)}
                />
              ))}
            </fieldset>
            <div className="mt-4 flex items-center justify-between border-t border-[#F0DFB0] pt-4">
              <span className="text-sm font-semibold">Total</span>
              <strong data-testid="bee-total" className="text-2xl font-extrabold">{totalLabel}</strong>
            </div>
            <button
              type="button"
              onClick={buy}
              disabled={busy}
              aria-busy={busy}
              className="mt-4 flex w-full flex-col items-center justify-center rounded-full bg-[#0F1B3D] px-6 py-4 text-white disabled:opacity-60"
            >
              <span className="flex items-center gap-2 text-sm font-bold">
                <Lock className="h-4 w-4" aria-hidden />
                Secure Checkout
              </span>
              <span className="mt-0.5 text-[11px] font-semibold text-[#FFD76A]">🐝 LIMITED-TIME DEAL</span>
            </button>
            <div className="mt-4 flex flex-wrap items-center gap-1.5" aria-label="Payment methods">
              {PAYMENTS.map((name) => (
                <span key={name} className="rounded-md border border-[#F0DFB0] bg-white px-2 py-1 text-[10px] font-bold tracking-wide text-[#0F1B3D]">{name}</span>
              ))}
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[#8A91A3] sm:text-xs">
              <span>🔒 Secure checkout</span>
              <span>Free Shipping</span>
              <span>30-Day Guarantee</span>
            </p>
            <p data-testid="bee-description" className="mt-4 text-sm leading-relaxed text-[#8A91A3]">{offer.description}</p>
          </div>
        </section>

        <div data-bp69="wave" className="bg-[#FBF7EE]" aria-hidden>
          <svg viewBox="0 0 1440 64" preserveAspectRatio="none" className="block h-12 w-full sm:h-16">
            <path fill="#0F1B3D" d="M0,28 C240,64 480,0 720,28 C960,56 1200,4 1440,32 L1440,64 L0,64 Z" />
          </svg>
        </div>

        <section data-bp69="videos" className="bg-[#FBF7EE]">
          <div className="mx-auto max-w-6xl px-4 py-12 lg:py-16">
            <h2 className="text-center text-3xl font-extrabold sm:text-5xl">See it in action</h2>
            <p className="mt-3 text-center text-base text-[#8A91A3] sm:text-lg">Plug it in, switch it on and watch the stomping start.</p>
            <div className="mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] lg:grid lg:grid-cols-4 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
              {BEE_VIDEOS.map((src) => (
                <video
                  key={src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  src={src}
                  className="aspect-[9/16] w-[72%] max-w-[260px] shrink-0 snap-center rounded-2xl bg-[#0A1430] object-cover lg:w-full lg:max-w-none"
                />
              ))}
            </div>
          </div>
        </section>

        <section data-bp69="features" className="bg-[#FBF7EE]">
          <div className="mx-auto max-w-6xl px-4 pb-14 lg:pb-20">
            <h2 className="text-center text-3xl font-extrabold sm:text-5xl">Made for little stompers</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {BEE_FEATURES.map((card) => (
                <article key={card.title} className="min-w-0 overflow-hidden rounded-[20px] bg-[#FFF8E6]">
                  <img src={card.image} alt={card.alt} className="aspect-[4/3] w-full object-cover" />
                  <div className="p-5">
                    <h3 className="text-lg font-bold">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#8A91A3]">{card.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section data-bp69="faq" className="bg-[#FBF7EE]">
          <div className="mx-auto max-w-3xl px-4 pb-16 lg:pb-24">
            <h2 className="text-center text-3xl font-extrabold sm:text-5xl">Frequently asked questions</h2>
            <Accordion type="single" collapsible className="mt-6">
              {faqs.map(([question, answer]) => (
                <AccordionItem key={question} value={question} className="border-[#F0DFB0]">
                  <AccordionTrigger className="text-left text-sm font-semibold sm:text-base">{question}</AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-[#8A91A3]">{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>
      </main>
      <MaisonFooter isolated />
    </div>
  );
}

function PackCard({
  pack,
  selected,
  price,
  compareAt,
  money,
  mystery,
  onSelect,
  onToggleMystery,
}: {
  pack: BeePack;
  selected: boolean;
  price: number;
  compareAt: number | null;
  money: (usd: number) => string;
  mystery: boolean;
  onSelect: () => void;
  onToggleMystery: () => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border-2" style={{ borderColor: selected ? "#F5B521" : "#F0DFB0", background: "#fff" }}>
      <label className="flex cursor-pointer items-center gap-3 px-3 py-3 sm:px-4">
        <input type="radio" name="bp69-pack" value={pack.key} checked={selected} onChange={onSelect} className="h-4 w-4 shrink-0 accent-[#F5B521]" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 text-sm font-bold sm:text-base">
            {pack.name}
            {pack.badge && <span className="rounded-full bg-[#B7743B] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">{pack.badge}</span>}
          </span>
          <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-wide text-[#8A91A3]">{pack.note}</span>
          {pack.warranty && (
            <span className="mt-1 block text-[11px] font-semibold leading-snug">
              + FREE 30-Day Warranty {money(0)} <span className="font-medium text-[#8A91A3] line-through">{money(BEE_WARRANTY_PRICE)}</span>
            </span>
          )}
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-sm font-extrabold sm:text-base">{money(price)}</span>
          {compareAt != null && compareAt > price && <span className="block text-xs text-[#8A91A3] line-through">{money(compareAt)}</span>}
        </span>
      </label>
      {selected && (
        <div className="border-t border-[#FDE7AE] bg-[#FFF4D6] px-3 py-3 sm:px-4">
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" checked={mystery} onChange={onToggleMystery} className="h-4 w-4 shrink-0 accent-[#0F1B3D]" />
            <GiftIcon />
            <span className="min-w-0 flex-1 text-sm font-semibold">+ Surprise Mystery Box</span>
            <span className="text-sm font-bold">{money(BEE_MYSTERY.price)}</span>
          </label>
        </div>
      )}
    </div>
  );
}
