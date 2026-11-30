import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, House, Laugh, Lock, PersonStanding, Truck, Users } from "lucide-react";
import { toast } from "sonner";
import { MaisonFooter, MaisonHeader } from "@/components/MaisonLayout";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useLocalShippingLabel } from "@/components/LocalShippingLabel";
import { usePublishedOffer } from "@/hooks/usePublishedCatalog";
import { useGeoCountry } from "@/hooks/useGeoCountry";
import { withCheckoutLocale } from "@/lib/geoPriceTiers";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { buildFamilyGameProjectorCheckoutUrl } from "@/lib/familyGameProjectorCheckout";
import {
  FAMILY_GAME_PROJECTOR_DESCRIPTION,
  FAMILY_GAME_PROJECTOR_HANDLE,
  FAMILY_GAME_PROJECTOR_TITLE,
  PROJECTOR_BOX,
  PROJECTOR_BULLETS,
  PROJECTOR_GALLERY,
  PROJECTOR_GAMES,
  PROJECTOR_MEET_IMAGE,
  PROJECTOR_PACKS,
  PROJECTOR_RETURNS,
  PROJECTOR_SHIPPING,
  PROJECTOR_UPSELLS,
  projectorArrivalLabel,
  projectorMarket,
  projectorMoney,
  projectorSavePercent,
  projectorSumMoney,
  type ProjectorPack,
} from "@/lib/familyGameProjectorOffer";

const GALLERY = [
  { src: PROJECTOR_GALLERY[0], alt: "Family Game Projector GP-59 gift packaging" },
  { src: PROJECTOR_GALLERY[1], alt: "Family Game Projector GP-59 retail box" },
  { src: PROJECTOR_GALLERY[2], alt: "Four games included with the Family Game Projector GP-59" },
  { src: PROJECTOR_GALLERY[3], alt: "Family playing with the Family Game Projector GP-59" },
];

const TOP_TICKER = [
  "🔥 LIMITED-TIME SALE · 40% OFF · ENDS SOON",
  "👟 MORE MOVEMENT. MORE LAUGHS. MORE TIME TOGETHER.",
  "📦 MAKE ROOM FOR PLAY",
  "🍓 FRUIT SMASH · 🫧 POP PARTY · 🛸 SPACE JUMP · 🟢 COLOR TWIST",
  "👨‍👩‍👧‍👦 BIG PLAY. TOGETHER.",
];

const MID_TICKER = [
  "🎮 FAMILY GAME PROJECTOR",
  "👟 ACTIVE INDOOR PLAY",
  "👨‍👩‍👧 PLAY TOGETHER",
  "🛸 SPACE JUMP · 🟢 COLOR TWIST",
  "🍓 FRUIT SMASH · 🫧 POP PARTY",
];

const SETUP = [
  ["Place the projector", "Set it facing an open area of floor."],
  ["Power on", "Turn it on and aim it at the floor."],
  ["Pick a game and play", "Choose a game and start moving together."],
];

const WHY = [
  { title: "More movement", text: "Active play that gets everyone off the couch.", icon: PersonStanding },
  { title: "More laughs", text: "Games that bring the whole family into the same moment.", icon: Laugh },
  { title: "More time together", text: "A reason to play together at home, any day.", icon: Users },
  { title: "Make room for play", text: "A compact, arcade-style design that tucks into the living room.", icon: House },
];

const MEET = [
  ["Projects a game onto your floor", "Point it at an open area and a colorful playfield appears on the floor."],
  ["Gets everyone up and moving", "Active play for kids and parents together — jumping, dodging, and laughing."],
  ["Made for family game night", "Arcade-style design that fits in the living room and brings everyone into the same game."],
];

const PAGE_STYLE = `
.gp59-page { font-family: Poppins, sans-serif; }
.gp59-accent { font-family: Assistant, sans-serif; font-style: italic; font-weight: 500; }
@keyframes gp59-marquee { from { transform: translate3d(0,0,0); } to { transform: translate3d(-50%,0,0); } }
.gp59-marquee { display: flex; width: max-content; animation: gp59-marquee 36s linear infinite; }
@media (prefers-reduced-motion: reduce) { .gp59-marquee { animation: none; } }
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
  return parts.map((part) => String(part).padStart(2, "0")).join(":");
}

function Ticker({ items, bg, color, label }: { items: readonly string[]; bg: string; color: string; label: string }) {
  const line = (copy: "a" | "b") => (
    <div className="flex shrink-0 items-center" aria-hidden={copy === "b" ? true : undefined}>
      {items.map((item) => (
        <span key={`${copy}-${item}`} className="whitespace-nowrap px-8 text-[11px] font-semibold uppercase tracking-[0.14em] sm:text-xs" style={{ color }}>
          {item}
        </span>
      ))}
    </div>
  );
  return (
    <div data-gp59={label} className="overflow-hidden" style={{ background: bg }}>
      <div className="gp59-marquee py-3">{line("a")}{line("b")}</div>
    </div>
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
        className="relative aspect-square overflow-hidden rounded-3xl bg-[#EAF4FD]"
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
            <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#14224F] shadow">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => go(1)} className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#14224F] shadow">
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
            style={{ outline: i === index ? "2px solid #1E9BF0" : "2px solid #DCE7F5", outlineOffset: 0 }}
          >
            <img src={item.src} alt="" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

function SplitHeading({ lead, accent, className = "" }: { lead: string; accent: string; className?: string }) {
  return (
    <h2 className={`text-4xl font-bold leading-[1.05] sm:text-5xl ${className}`}>
      {lead} <span className="gp59-accent">{accent}</span>
    </h2>
  );
}

export default function FamilyGameProjectorPage() {
  const country = useGeoCountry();
  const market = projectorMarket(country);
  const shippingLabel = useLocalShippingLabel();
  const offer = usePublishedOffer(FAMILY_GAME_PROJECTOR_HANDLE, {
    title: FAMILY_GAME_PROJECTOR_TITLE,
    vendor: null,
    description: FAMILY_GAME_PROJECTOR_DESCRIPTION,
    price: PROJECTOR_PACKS[0].price,
    compareAt: PROJECTOR_PACKS[0].compareAt,
    images: [...PROJECTOR_GALLERY],
  });
  const photos = offer.images.map((src, index) => ({ src, alt: GALLERY[index]?.alt ?? offer.title }));
  const [packKey, setPackKey] = useState<string>(PROJECTOR_PACKS[0].key);
  const [upsells, setUpsells] = useState<Record<string, boolean>>(() => Object.fromEntries(PROJECTOR_UPSELLS.map((item) => [item.key, true])));
  const [busy, setBusy] = useState(false);
  const [sticky, setSticky] = useState(false);
  const buying = useRef(false);
  const buySection = useRef<HTMLElement>(null);
  const countdown = useMidnightCountdown();
  const arrival = projectorArrivalLabel();

  const selected = PROJECTOR_PACKS.find((pack) => pack.key === packKey) ?? PROJECTOR_PACKS[0];
  const packPrice = selected.key === PROJECTOR_PACKS[0].key ? offer.price : selected.price;
  const packCompare = selected.key === PROJECTOR_PACKS[0].key ? offer.compareAt : selected.compareAt;
  const checked = PROJECTOR_UPSELLS.filter((item) => upsells[item.key]);
  const totalLabel = projectorSumMoney([packPrice, ...checked.map((item) => item.price)], market.currency);
  const savePercent = projectorSavePercent(packPrice, packCompare);
  const money = (usd: number) => projectorMoney(usd, market.currency);

  const faqs = useMemo(() => [
    ["How does it work?", "Place the Family Game Projector GP-59 facing an open area of floor, turn it on, and pick a game. A colorful playfield appears on the floor so everyone can jump, move, and play together."],
    ["What games can we play?", "Fruit Smash, Pop Party, Space Jump, and Color Twist."],
    ["How do we set it up?", "Set the projector facing an open area, power it on, aim it at the floor, then pick a game and play."],
    ["Is it suitable for young children?", "It is made for families to play together. Younger children should play with a grown-up."],
    ["What's in the box?", PROJECTOR_BOX.join(" ")],
    ["Shipping & returns", `${PROJECTOR_SHIPPING} ${PROJECTOR_RETURNS}`],
  ], []);

  useEffect(() => {
    const id = "gp59-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?family=Assistant:ital,wght@1,500&family=Poppins:wght@400;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setSticky((buySection.current?.getBoundingClientRect().bottom ?? 1) < 0);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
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
      const url = await buildFamilyGameProjectorCheckoutUrl(
        selected.key,
        checked.map((item) => item.key),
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

  const checkoutButton = (className: string) => (
    <button type="button" onClick={buy} disabled={busy} aria-busy={busy} className={className} style={{ background: "linear-gradient(90deg, #1E9BF0, #2F6FD6)" }}>
      <Lock className="h-4 w-4" aria-hidden />
      {busy ? "Opening checkout…" : "Secure Checkout"}
    </button>
  );

  const scrollToPacks = () => document.getElementById("pack-selector")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="gp59-page min-h-screen overflow-x-clip bg-[#FBF6EC] text-[#14224F] pb-24" lang="en-US" dir="ltr" data-no-translate>
      <style>{PAGE_STYLE}</style>
      <MaisonHeader hideNav hideTopBar />
      <Ticker items={TOP_TICKER} bg="#14224F" color="#FBF6EC" label="ticker-top" />
      <main>
        <section ref={buySection} id="buy-section" data-gp59="buy" className="mx-auto grid max-w-6xl gap-8 px-4 py-6 lg:grid-cols-2 lg:gap-12 lg:py-12">
          <Gallery photos={photos} />
          <div className="min-w-0">
            <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{offer.title}</h1>
            <p className="mt-2 text-sm font-semibold text-[#F5C518]">★★★★★ <span className="text-[#14224F]">4.9/5</span></p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FD] px-3 py-1 text-xs font-semibold text-[#14224F]">
              <Truck className="h-3.5 w-3.5 text-[#1E9BF0]" aria-hidden />{shippingLabel}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <strong className="text-4xl font-bold">{money(packPrice)}</strong>
              {packCompare != null && packCompare > packPrice && <span className="text-lg text-[#6B7794] line-through">{money(packCompare)}</span>}
              {savePercent > 0 && <span className="rounded-full bg-[#FF424E] px-2.5 py-1 text-xs font-bold text-white">Save {savePercent}%</span>}
            </div>
            <ul className="mt-5 space-y-2">
              {PROJECTOR_BULLETS.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1E9BF0]" aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 rounded-xl bg-[#14224F] px-4 py-3 text-center text-xs font-semibold text-white sm:text-sm">
              🔥 Limited-Time Sale — 40% Off · Ends in {countdown}
            </p>
            <fieldset id="pack-selector" className="mt-5 min-w-0 space-y-3">
              <legend className="mb-2 text-sm font-semibold">Choose your pack</legend>
              {PROJECTOR_PACKS.map((pack) => (
                <PackCard
                  key={pack.key}
                  pack={pack}
                  selected={pack.key === selected.key}
                  price={pack.key === PROJECTOR_PACKS[0].key ? offer.price : pack.price}
                  compareAt={pack.key === PROJECTOR_PACKS[0].key ? offer.compareAt : pack.compareAt}
                  money={money}
                  upsells={upsells}
                  onSelect={() => setPackKey(pack.key)}
                  onToggle={(key) => setUpsells((current) => ({ ...current, [key]: !current[key] }))}
                />
              ))}
            </fieldset>
            <div className="mt-4 flex items-center justify-between border-t border-[#DCE7F5] pt-4">
              <span className="text-sm font-semibold">Total</span>
              <strong data-testid="projector-total" className="text-2xl font-bold">{totalLabel}</strong>
            </div>
            <div className="mt-4">{checkoutButton("flex w-full items-center justify-center gap-2 rounded-full px-6 py-4 text-sm font-bold text-white disabled:opacity-60")}</div>
            <div className="mt-4 flex flex-wrap items-center gap-1.5" aria-label="Payment methods">
              {["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay", "Google Pay", "Shop Pay"].map((name) => (
                <span key={name} className="rounded-md border border-[#DCE7F5] bg-white px-2 py-1 text-[10px] font-bold tracking-wide text-[#14224F]">{name}</span>
              ))}
            </div>
            <Accordion type="single" collapsible className="mt-4">
              <AccordionItem value="description"><AccordionTrigger className="text-sm">Description</AccordionTrigger><AccordionContent className="text-sm leading-relaxed text-[#6B7794]">{offer.description}</AccordionContent></AccordionItem>
              <AccordionItem value="games"><AccordionTrigger className="text-sm">What games does it play?</AccordionTrigger><AccordionContent className="space-y-2 text-sm leading-relaxed text-[#6B7794]">{PROJECTOR_GAMES.map((game) => <p key={game.name}><strong className="text-[#14224F]">{game.name}.</strong> {game.text}</p>)}</AccordionContent></AccordionItem>
              <AccordionItem value="box"><AccordionTrigger className="text-sm">What&apos;s in the box?</AccordionTrigger><AccordionContent><ul className="space-y-2 text-sm text-[#6B7794]">{PROJECTOR_BOX.map((item) => <li key={item}>{item}</li>)}</ul></AccordionContent></AccordionItem>
              <AccordionItem value="shipping"><AccordionTrigger className="text-sm">Shipping & returns</AccordionTrigger><AccordionContent className="space-y-2 text-sm leading-relaxed text-[#6B7794]"><p>{PROJECTOR_SHIPPING}</p><p>{PROJECTOR_RETURNS}</p></AccordionContent></AccordionItem>
            </Accordion>
          </div>
        </section>

        <section data-gp59="meet" className="bg-[#14224F] text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 lg:grid-cols-2 lg:py-20">
            <div className="min-w-0">
              <SplitHeading lead="Meet" accent="the Projector" />
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#DCEEFC] sm:text-base">A floor projector that turns an open space at home into a colorful game the whole family can play together.</p>
              <div className="mt-8 rounded-3xl bg-[#1E9BF0] p-6 sm:p-8">
                <ul className="space-y-5">
                  {MEET.map(([title, text]) => (
                    <li key={title} className="flex gap-3">
                      <Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                      <div>
                        <p className="font-semibold">{title}</p>
                        <p className="mt-1 text-sm leading-relaxed text-white/90">{text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <img src={PROJECTOR_MEET_IMAGE} alt="Family Game Projector GP-59 in a living room" className="w-full rounded-3xl object-cover" />
          </div>
        </section>

        <section data-gp59="games" className="bg-[#FBF6EC]">
          <div className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
            <SplitHeading lead="See it" accent="in action" />
            <p className="mt-3 text-lg text-[#6B7794]">Four ways to play</p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PROJECTOR_GAMES.map((game) => (
                <article key={game.name} className="min-w-0 overflow-hidden rounded-3xl bg-white">
                  <video autoPlay muted loop playsInline src={game.video} className="aspect-[3/4] w-full object-cover" />
                  <div className="p-4">
                    <h3 className="font-semibold">{game.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#6B7794]">{game.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section data-gp59="setup" style={{ background: "linear-gradient(135deg, #1E9BF0, #2F6FD6)" }}>
          <div className="mx-auto max-w-6xl px-4 py-14 text-white lg:py-20">
            <SplitHeading lead="Set up" accent="in minutes" />
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {SETUP.map(([title, text], index) => (
                <article key={title} className="rounded-3xl bg-[#FBF6EC] p-6 text-[#14224F]">
                  <p className="text-sm font-bold text-[#1E9BF0]">{index + 1}</p>
                  <h3 className="mt-2 text-xl font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7794]">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section data-gp59="why" style={{ background: "linear-gradient(180deg, #EAF4FD, #DCEEFC)" }}>
          <div className="mx-auto max-w-6xl px-4 py-14 lg:py-20">
            <SplitHeading lead="Why families" accent="love it" />
            <p className="mt-3 text-[#6B7794]">More movement, more laughs, more time together.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {WHY.map(({ title, text, icon: Icon }) => (
                <article key={title} className="rounded-3xl bg-white p-6">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full text-[#14224F]" style={{ background: "linear-gradient(135deg, #FFB067, #FFD3A3)" }} aria-hidden>
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B7794]">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section data-gp59="box" style={{ background: "linear-gradient(180deg, #EAF4FD, #FBF6EC)" }}>
          <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 lg:grid-cols-2 lg:py-20">
            <div>
              <SplitHeading lead="In" accent="the box" />
              <ul className="mt-6 space-y-4">
                {PROJECTOR_BOX.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm sm:text-base">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-[#1E9BF0]" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <img src={photos[0]?.src ?? PROJECTOR_GALLERY[0]} alt="Family Game Projector GP-59 gift packaging" className="w-full rounded-3xl object-cover" />
          </div>
        </section>

        <section data-gp59="faq" className="bg-[#FBF6EC]">
          <div className="mx-auto max-w-3xl px-4 py-14 lg:py-20">
            <h2 className="text-4xl font-bold">FAQ</h2>
            <Accordion type="single" collapsible className="mt-6">
              {faqs.map(([question, answer]) => (
                <AccordionItem key={question} value={question}>
                  <AccordionTrigger className="text-left text-sm sm:text-base">{question}</AccordionTrigger>
                  <AccordionContent className="text-sm leading-relaxed text-[#6B7794]">{answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <Ticker items={MID_TICKER} bg="#1E9BF0" color="#FBF6EC" label="ticker-mid" />

        <section data-gp59="final" style={{ background: "linear-gradient(160deg, #1E9BF0, #2F6FD6)" }}>
          <div className="mx-auto max-w-3xl px-4 py-16 text-center text-white lg:py-24">
            <h2 className="text-4xl font-bold leading-tight sm:text-5xl">Make room <span className="gp59-accent">for play.</span></h2>
            <p className="mt-4 text-base text-white/90 sm:text-lg">More movement. More laughs. More time together.</p>
            <button type="button" onClick={scrollToPacks} className="mt-8 inline-flex items-center justify-center rounded-full bg-[#FBF6EC] px-8 py-4 text-sm font-bold text-[#14224F]">
              Secure Checkout
            </button>
          </div>
        </section>
      </main>
      <MaisonFooter isolated />
      {sticky && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#DCE7F5] bg-white px-4 py-3">
          <div className="mx-auto flex max-w-6xl items-center gap-3">
            <img src={photos[0]?.src} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold sm:text-sm">{offer.title}</p>
              <p className="truncate text-[11px] text-[#6B7794]">Arrives {arrival}</p>
            </div>
            {checkoutButton("inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-4 py-3 text-xs font-bold text-white sm:px-6 sm:text-sm")}
          </div>
        </div>
      )}
    </div>
  );
}

function PackCard({
  pack,
  selected,
  price,
  compareAt,
  money,
  upsells,
  onSelect,
  onToggle,
}: {
  pack: ProjectorPack;
  selected: boolean;
  price: number;
  compareAt: number | null;
  money: (usd: number) => string;
  upsells: Record<string, boolean>;
  onSelect: () => void;
  onToggle: (key: string) => void;
}) {
  const save = compareAt != null && compareAt > price ? compareAt - price : 0;
  return (
    <div className="overflow-hidden rounded-2xl border-2 bg-white" style={{ borderColor: selected ? "#1E9BF0" : "#DCE7F5" }}>
      <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
        <input type="radio" name="gp59-pack" value={pack.key} checked={selected} onChange={onSelect} className="h-4 w-4 shrink-0 accent-[#1E9BF0]" />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-2 font-semibold">
            {pack.name}
            {pack.badge && <span className="rounded-full bg-[#EAF4FD] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2F6FD6]">{pack.badge}</span>}
          </span>
          <span className="mt-0.5 block text-xs text-[#6B7794]">
            {pack.each != null && <span>{money(pack.each)} each · </span>}
            {save > 0 && <span>Save {money(save)}</span>}
          </span>
        </span>
        <span className="text-right">
          <span className="block font-bold">{money(price)}</span>
          {compareAt != null && compareAt > price && <span className="block text-xs text-[#6B7794] line-through">{money(compareAt)}</span>}
        </span>
      </label>
      {selected && (
        <div className="space-y-2 border-t border-[#DCE7F5] px-4 py-3">
          {PROJECTOR_UPSELLS.map((item) => (
            <label key={item.key} className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#FBF6EC] px-3 py-2">
              <input type="checkbox" checked={Boolean(upsells[item.key])} onChange={() => onToggle(item.key)} className="h-4 w-4 shrink-0 accent-[#1E9BF0]" />
              <img src={item.image} alt="" width={22} height={22} className="h-[22px] w-[22px] shrink-0 object-contain" />
              <span className="min-w-0 flex-1 text-sm font-semibold">{item.title}</span>
              <span className="text-sm font-semibold">{money(item.price)}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}
