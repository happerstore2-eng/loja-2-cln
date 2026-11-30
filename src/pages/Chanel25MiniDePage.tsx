import { CHANEL_25_PRICE_USD, CHANEL_25_COMPARE_USD } from "@/lib/productMarketPrices";
import { usePublishedOffer } from "@/hooks/usePublishedCatalog";
import { convertPrice, ensureLiveRates } from "@/lib/currency";
import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState, useEffect } from "react";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { useReviewOverrides } from "@/hooks/useReviewOverrides";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import { YouMayAlsoLikeCarousel } from "@/components/YouMayAlsoLikeCarousel";
import { CHANEL_25_IMAGES } from "@/components/ChanelColorSelector";
import { ShieldCheck, Truck, RotateCcw, Star, ChevronDown, Gift, Lock } from "lucide-react";
import { useLocaleStore } from "@/stores/localeStore";
import { buildLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { TopBar, MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import earrings from "@/assets/chanel25black/earrings.png";
import review1 from "@/assets/chanel25black/review-1.png";
import review2 from "@/assets/chanel25black/review-2.png";
import review3 from "@/assets/chanel25black/review-3.png";
import review4 from "@/assets/chanel25black/review-4.png";
import review5 from "@/assets/chanel25black/review-5.png";
import review6 from "@/assets/chanel25black/review-6.png";
import review7 from "@/assets/chanel25black/review-7.png";
import review8 from "@/assets/chanel25black/review-8.png";
import review9 from "@/assets/chanel25black/review-9.png";
import review10 from "@/assets/chanel25black/review-10.png";
import { navigateSameTab } from "@/lib/navigateSameTab";


const CHECKOUT_KEY = "chanel-25-mini-de";

const formatEur = (amount: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }).format(amount);

const REVIEWS = [
  { name: "Sophia M.", time: "vor 2 Tagen", image: review1, text: "Ich bin absolut begeistert! Die kostenlosen Ohrringe sind wunderschön und passen perfekt zur Tasche. Alles kam viel schneller an als erwartet." },
  { name: "Emma R.", time: "vor 5 Tagen", image: review2, text: "Die Tasche ist live noch schöner. Die Qualität hat mich überrascht und das Geschenk war ein toller Bonus." },
  { name: "Olivia K.", time: "vor 1 Woche", image: review3, text: "Ich hätte nicht gedacht, dass die Ohrringe so hübsch sind. Das ganze Paket wirkt hochwertig. Definitiv sein Geld wert." },
  { name: "Isabella T.", time: "vor 1 Woche", image: review4, text: "Der Versand war unglaublich schnell. Die Tasche kam perfekt verpackt an und die Ohrringe waren traumhaft." },
  { name: "Charlotte W.", time: "vor 2 Wochen", image: review5, text: "So eine schöne Tasche für diesen Preis. Ich habe schon viele Komplimente bekommen." },
  { name: "Ava P.", time: "vor 2 Wochen", image: review6, text: "Alles kam in weniger als einer Woche an. Die Tasche sieht fantastisch aus und die Ohrringe machen es noch besonderer." },
  { name: "Mia D.", time: "vor 3 Wochen", image: review7, text: "Die Verarbeitung ist wunderschön und die kostenlosen Ohrringe waren das perfekte Finish." },
  { name: "Harper L.", time: "vor 1 Monat", image: review9, text: "Die Präsentation war grandios. Schöne Tasche, schöne Ohrringe und superschnelle Lieferung. Ich bestelle wieder." },
];

const PRESS_PHOTOS = [review2, review8, review10, review4];

const TEXT_REVIEWS = [
  { name: "Victoria H.", time: "vor 1 Tag", text: "Einfach makellos. Die Nähte, die Kette, das Gewicht in der Hand — alles wirkt hochwertig." },
  { name: "Natalie B.", time: "vor 3 Tagen", text: "Bei diesem Preis war ich skeptisch, aber ich bin wirklich beeindruckt. Das Leder ist butterweich." },
  { name: "Grace M.", time: "vor 4 Tagen", text: "Beim Brunch bekam ich so viele Komplimente. Jeden Cent wert." },
  { name: "Lily F.", time: "vor 6 Tagen", text: "Der Kundenservice war top. Und die Tasche? Noch besser als auf den Fotos." },
  { name: "Hannah O.", time: "vor 1 Woche", text: "Ehrlich der beste Kauf des Jahres. Klare Empfehlung." },
  { name: "Zoe C.", time: "vor 1 Woche", text: "Die Verpackung war sehr edel — wie im Boutique-Erlebnis. Die Ohrringe waren ein schöner Bonus." },
  { name: "Madison E.", time: "vor 2 Wochen", text: "Ich trage sie jeden Tag. Sie passt zu allem und fasst mehr, als man denkt." },
  { name: "Aria S.", time: "vor 2 Wochen", text: "Die Qualität hat mich echt überrascht. Ich finde keinen einzigen Makel." },
  { name: "Chloe N.", time: "vor 3 Wochen", text: "Fünf Sterne reichen nicht. Meine meistgenutzte Tasche im Schrank." },
  { name: "Stella K.", time: "vor 3 Wochen", text: "Eine für mich, eine für meine Schwester. Wir sind beide verliebt. Blitzschneller Versand." },
  { name: "Ruby V.", time: "vor 1 Monat", text: "Ich werde auf der Straße angesprochen. Alle wollen wissen, woher sie ist." },
  { name: "Penelope J.", time: "vor 1 Monat", text: "Die Mini-Größe ist perfekt — Handy, Lippenstift, Karten, Schlüssel. Passt alles rein." },
];

const faqs = [
  { q: "Aus welchem Material ist die Tasche?", a: "Weiches gestepptes Lammleder mit weißer Kontrastpaspel und polierten goldfarbenen Beschlägen. Vollständig gefüttertes Innenleben." },
  { q: "Welche Maße hat die Tasche?", a: "Mini-Größe: ca. 18 × 18 × 9 cm. Perfekt für die täglichen Essentials." },
  { q: "Wie lange dauert der Versand?", a: "Versand innerhalb von 24 Stunden. Standardlieferung in 5–7 Werktagen, inklusive Sendungsverfolgung." },
  { q: "Wie funktioniert die Rückgabe?", a: "Kostenlose Rückgabe innerhalb von 30 Tagen. Wenn Sie nicht restlos begeistert sind, erhalten Sie den vollen Kaufpreis zurück." },
  { q: "Ist das Geschenk wirklich inklusive?", a: "Ja — jede Bestellung enthält heute ein Paar CC Kristall-Ohrringe gratis, solange der Vorrat reicht." },
];

const FAQItem = ({ q, a }: { q: string; a: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <button onClick={() => setOpen(!open)} className="w-full text-left border-b border-border py-4">
      <div className="flex justify-between items-center gap-4">
        <span className="text-sm font-medium">{q}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </div>
      {open && <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </button>
  );
};

const Chanel25MiniDePage = () => {
  const [active, setActive] = useState(0);
  const IMAGES = CHANEL_25_IMAGES["chanel-25-mini"];
  const [qty, setQty] = useState(1);
  const [redirecting, setRedirecting] = useState(false);
  const [showStickyCta, setShowStickyCta] = useState(false);
  const reviewPhotos = useReviewOverrides("chanel-25-mini", REVIEWS.map((r) => r.image));
  const localeCountry = useLocaleStore((s) => s.country);

  useEffect(() => {
    const onScroll = () => {
      const buySection = document.getElementById("buy-section");
      if (buySection) setShowStickyCta(buySection.getBoundingClientRect().bottom < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Follows the USD price, converted like every other market; re-renders when rates refresh.
  useLocaleStore((s) => s.ratesVersion);
  useEffect(() => { ensureLiveRates("DE"); }, []);
  const published = usePublishedOffer("chanel-25-mini", {
    title: "CHANEL 25 Mini Tasche",
    vendor: "Chanel",
    description: "",
    price: CHANEL_25_PRICE_USD,
    compareAt: CHANEL_25_COMPARE_USD,
    images: [],
  });
  const PRICE_EUR = Math.round(convertPrice(published.price, "EUR") * 100) / 100;
  const COMPARE_EUR = published.compareAt == null ? 0 : Math.round(convertPrice(published.compareAt, "EUR"));
  const priceLabel = formatEur(PRICE_EUR);
  const totalLabel = formatEur(PRICE_EUR * qty);

  const handleBuy = async () => {
    setRedirecting(true);
    const countryCode = localeCountry || "DE";
    const url = await buildLuxuryCheckoutUrl(CHECKOUT_KEY, qty, "EUR", countryCode);
    navigateSameTab(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground" lang="de" translate="no" data-no-translate>
      <MaisonHeader />

      {/* Produkt */}
      <section id="buy-section" className="container mx-auto px-4 lg:px-8 py-5 lg:py-12 grid lg:grid-cols-2 gap-6 lg:gap-16">
        <div>
          <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
            <img src={IMAGES[active]} alt="CHANEL 25 Mini Tasche" className="w-full h-full object-contain p-1 sm:p-3" />
          </div>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {IMAGES.map((src, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className={`aspect-square rounded-lg overflow-hidden border-2 bg-neutral-100 ${active === i ? "border-foreground" : "border-transparent"}`}
              >
                <img src={src} alt="" className="w-full h-full object-contain p-0.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">CHANEL</p>
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-2 leading-[1.05]">CHANEL 25 Mini Tasche</h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">Die Ikone, neu interpretiert. Lammleder, goldfarbene Beschläge, zeitlose Silhouette.</p>

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">4,9/5 · 2.847 Bewertungen</span>
          </div>

          <div className="flex items-baseline gap-3 mt-4 flex-wrap">
            <span className="text-xl sm:text-2xl text-muted-foreground line-through">{formatEur(COMPARE_EUR)}</span>
            <span className="text-4xl sm:text-5xl font-semibold text-foreground">{priceLabel}</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1.5 flex items-center gap-1">
            <Truck className="w-3 h-3" /> Kostenloser Versand nach Deutschland
          </p>

          {/* Menge */}
          <div className="mt-6 flex items-center gap-4">
            <span className="text-xs uppercase tracking-wider">Menge</span>
            <div className="flex items-center border border-border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9">−</button>
              <span className="w-9 text-center text-sm">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9">+</button>
            </div>
          </div>

          {/* Gratis-Geschenk */}
          <div className="mt-5 border-2 border-foreground rounded-2xl p-3 bg-foreground/5 flex items-center gap-3">
            <div className="w-16 h-16 rounded-xl bg-background overflow-hidden flex-shrink-0 border border-border">
              <img src={earrings} alt="Gratis CHANEL CC Ohrringe" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5" />
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold">Gratis-Geschenk inklusive</p>
              </div>
              <p className="font-serif text-base mt-0.5 leading-tight">CHANEL CC Kristall-Ohrringe</p>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">Gratis zu jeder Tasche — nur heute.</p>
            </div>
          </div>

          <ProductPurchaseButton showBenefits
            onClick={handleBuy}
            disabled={redirecting}
            className=" disabled:opacity-70 mt-5 w-full py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Weiterleitung..." : `Sicher bezahlen — ${totalLabel}`}
          </ProductPurchaseButton>

          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] text-muted-foreground">
            <Lock className="w-3 h-3" /> Verschlüsselte Zahlung · SSL-geschützt
          </div>
          <TrustpilotStrip />

          <div className="grid grid-cols-3 gap-3 mt-6 pt-5 border-t border-border">
            <div className="text-center">
              <Truck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Gratis Versand</p>
            </div>
            <div className="text-center">
              <RotateCcw className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">30 Tage Rückgabe</p>
            </div>
            <div className="text-center">
              <ShieldCheck className="w-4 h-4 mx-auto mb-1" />
              <p className="text-[10px] uppercase tracking-wider">Geprüfte Qualität</p>
            </div>
          </div>
        </div>
      </section>

      {/* Aktion */}
      <section className="py-10 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Unsere Auswahl</p>
          <div className="bg-campaign-soft border border-campaign-accent/20 rounded-lg p-4 mt-2">
            <div className="flex items-center justify-center gap-2 text-campaign-accent text-xs font-bold uppercase tracking-wider">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full rounded-full bg-campaign-accent/20"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-campaign-accent"></span>
              </span>
              Jetzt entdecken
            </div>
          </div>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Unsere Kollektion</p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            Entdecken Sie unsere Auswahl und finden Sie Ihr nächstes Lieblingsstück.
          </p>
        </div>
      </section>

      {/* Lifestyle */}
      <section className="container mx-auto px-4 lg:px-8 pb-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
          {PRESS_PHOTOS.map((src, i) => (
            <div key={i} className="aspect-square bg-neutral-100 rounded-xl overflow-hidden">
              <img src={src} alt="" className="w-full h-full object-cover" />
            </div>
          ))}
        </div>
      </section>

      {/* Details */}
      <section className="py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Das Detail</p>
          <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.1]">Gemacht für die Ikone im Alltag</h3>
          <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Für die Frau, die weiß, dass leiser Luxus lauter spricht. Die CHANEL 25 Mini verbindet eine klassische Silhouette mit Alltagstauglichkeit — weiches Lammleder, feine weiße Paspeln und diese unverwechselbare Kette. Vom Morgenkaffee bis zum Abendcocktail.
          </p>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            Jedes Detail von Hand veredelt. Jede Naht mit Absicht gesetzt.
          </p>

          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-10">Darum werden Sie sie lieben</p>
          <ul className="mt-4 space-y-2.5 text-sm sm:text-base text-muted-foreground text-left inline-block">
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Weiches Premium-Lammleder</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Elegante weiße Paspel-Akzente</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Charakteristische Kettendetails</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Geräumiges, übersichtliches Innenleben</li>
            <li className="flex items-start gap-2"><span className="mt-2 w-1.5 h-1.5 rounded-full bg-foreground/60 shrink-0" /> Zeitloses Design für jeden Tag</li>
          </ul>
        </div>
      </section>

      {/* Bewertungen */}
      <section className="bg-secondary/40 py-12 lg:py-20">
        <div className="container mx-auto px-4 lg:px-8 max-w-3xl">
          <div className="text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Echte Kundinnen · Echte Fotos</p>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl mt-3 leading-[1.05]">Von Tausenden geliebt</h2>
            <div className="flex items-center justify-center gap-2 mt-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4,9/5 · 2.847 Bewertungen</span>
            </div>
          </div>

          <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-8" style={{ scrollbarWidth: "none" }}>
            {REVIEWS.map((r, i) => (
              <div key={i} className="snap-start shrink-0 w-[78%] sm:w-[46%] bg-background rounded-3xl border border-border overflow-hidden shadow-sm">
                <img src={reviewPhotos[i] || r.image} alt={`${r.name} mit der CHANEL 25 Mini`} loading="lazy" className="w-full aspect-[4/5] object-cover" />
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-base font-bold">{r.name}</p>
                    <span className="text-[11px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-sm tracking-tight">★★★★★</p>
                    <span className="text-[10px] uppercase tracking-wider text-green-700 font-semibold">Verifizierter Kauf</span>
                  </div>
                  <p className="text-sm sm:text-base text-foreground/80 leading-relaxed mt-2">"{r.text}"</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12">
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground text-center">Weitere Bewertungen</p>
            <h3 className="font-serif text-2xl sm:text-3xl text-center mt-2">Tausende lieben sie ebenfalls</h3>
            <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-hide -mx-4 px-4 pb-3 mt-6" style={{ scrollbarWidth: "none" }}>
              {TEXT_REVIEWS.map((r, i) => (
                <div key={i} className="snap-start shrink-0 w-[75%] sm:w-[40%] bg-background rounded-2xl border border-border p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{r.name}</p>
                    <span className="text-[10px] text-muted-foreground shrink-0">{r.time}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-amber-500 text-xs tracking-tight">★★★★★</p>
                    <span className="text-[9px] uppercase tracking-wider text-green-700 font-semibold">Verifiziert</span>
                  </div>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-2">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Versand & Garantie */}
      <section className="container mx-auto px-4 lg:px-8 py-10 lg:py-16 max-w-3xl">
        <div className="grid sm:grid-cols-3 gap-3">
          {[
            { icon: Truck, t: "Kostenloser Versand", d: "Versand in 24 Std. mit Sendungsverfolgung." },
            { icon: RotateCcw, t: "30 Tage Rückgabe", d: "Nicht begeistert? Zurücksenden, volle Erstattung." },
            { icon: ShieldCheck, t: "Qualitätsgarantie", d: "Jede Tasche wird vor Versand geprüft." },
          ].map((b) => (
            <div key={b.t} className="bg-secondary/40 rounded-2xl p-4 text-center">
              <b.icon className="w-5 h-5 mx-auto mb-2" />
              <p className="text-sm font-semibold">{b.t}</p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="container mx-auto px-4 lg:px-8 pb-12 max-w-2xl">
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-center mb-6 leading-tight">Häufige Fragen</h2>
        {faqs.map((f) => <FAQItem key={f.q} {...f} />)}
      </section>

      {/* Abschluss-CTA */}
      <section className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 lg:px-8 text-center max-w-xl">
          <p className="text-[10px] uppercase tracking-[0.3em] opacity-70">Limitierte Edition</p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-6xl mt-3 leading-[1.05]">Heute für<br/>{priceLabel}</h2>
          <p className="mt-3 text-base sm:text-lg opacity-80">Gratis CC Kristall-Ohrringe zu jeder Bestellung, solange der Vorrat reicht.</p>
          <ProductPurchaseButton
            onClick={handleBuy}
            disabled={redirecting}
            className=" disabled:opacity-70 mt-6 w-full sm:w-auto px-8 py-4 rounded-full uppercase tracking-[0.2em] text-xs sm:text-sm font-semibold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
          >
            <Lock className="w-4 h-4" />
            {redirecting ? "Weiterleitung..." : "Sicher bezahlen"}
          </ProductPurchaseButton>
          <div className="flex items-center justify-center gap-1.5 mt-3 text-[11px] opacity-70">
            <Lock className="w-3 h-3" /> Sichere, verschlüsselte Kasse
          </div>
        </div>
      </section>

      {showStickyCta && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-background border-t border-border shadow-[0_-4px_20px_rgba(0,0,0,0.08)] px-4 py-3">
          <div className="container mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="text-xs font-semibold">CHANEL 25 Mini Tasche</p>
              <p className="text-xs text-muted-foreground">{priceLabel}</p>
            </div>
            <ProductPurchaseButton
              onClick={handleBuy}
              disabled={redirecting}
              className=" disabled:opacity-70 flex-1 sm:flex-none py-3 px-6 rounded-full uppercase tracking-[0.2em] text-xs font-semibold transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {redirecting ? "Weiterleitung..." : `Kasse — ${totalLabel}`}
            </ProductPurchaseButton>
          </div>
        </div>
      )}
      <YouMayAlsoLikeCarousel excludeKey={CHECKOUT_KEY} />
      <LuxuryInstagramSection />
      <MaisonFooter />
    </div>
  );
};

export default Chanel25MiniDePage;
