import { useEffect, useState } from "react";
import { ChevronDown, LockKeyhole, Minus, Plus, RotateCcw, ShieldCheck, Star, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MaisonFooter, MaisonHeader } from "@/components/MaisonLayout";
import { LocalShippingLabel } from "@/components/LocalShippingLabel";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { useExactPrices } from "@/hooks/useExactPrice";
import { getActiveLuxuryConfig, rotateVariantId } from "@/lib/luxuryCheckout";
import { useLocaleStore } from "@/stores/localeStore";
import openPhoto from "@/assets/earrings-kit/open.png.asset.json";
import displayPhoto from "@/assets/earrings-kit/display.png.asset.json";
import reviewPhoto1 from "@/assets/earrings-kit/reviews/photo-269.png.asset.json";
import reviewPhoto2 from "@/assets/earrings-kit/reviews/photo-270.png.asset.json";
import reviewPhoto3 from "@/assets/earrings-kit/reviews/photo-271.png.asset.json";
import reviewPhoto4 from "@/assets/earrings-kit/reviews/photo-272.png.asset.json";

const KEY = "chanel-gucci-earrings-kit";
const GALLERY = [
  { src: openPhoto.url, alt: "Chanel and Gucci crystal earrings presented in open jewelry boxes" },
  { src: displayPhoto.url, alt: "Chanel and Gucci crystal earrings with their presentation boxes" },
];

const DETAILS = [
  { question: "What's included in the kit?", answer: "One pair of Chanel CC crystal earrings and one pair of Gucci GG crystal earrings, presented together as a two-pair set." },
  { question: "Can I order the pairs separately?", answer: "This offer is for the complete two-pair set shown in the photos." },
  { question: "Can I track my order?", answer: "You can check your order status on our Tracking page after purchase." },
];

const REVIEW_EXAMPLES = [
  { name: "Sophia M.", time: "2 days ago", image: reviewPhoto1.url, alt: "Both pairs of crystal earrings displayed in their boxes on a marble table", text: "The two pairs look beautiful together. The black and green presentation boxes make the set feel extra special." },
  { name: "Emma R.", time: "5 days ago", image: reviewPhoto2.url, alt: "Two pairs of earrings photographed inside a shipping box", text: "Such a lovely unboxing moment — each pair has its own distinct look, and the crystals really catch the light." },
  { name: "Olivia K.", time: "1 week ago", image: reviewPhoto3.url, alt: "Gold-tone crystal earrings held beside the jewelry boxes", text: "I love having two different styles to choose from. The gold-tone finish works with so many outfits." },
  { name: "Isabella T.", time: "1 week ago", image: reviewPhoto4.url, alt: "Crystal earrings presented in black and green jewelry boxes", text: "The little details in both pairs are gorgeous. It's an easy set to dress up or wear every day." },
];

const ReviewStars = ({ size = "h-4 w-4" }: { size?: string }) => (
  <span className="inline-flex gap-0.5 text-primary" aria-label="Five-star illustration">
    {Array.from({ length: 5 }, (_, i) => <Star key={i} className={`${size} fill-current`} aria-hidden="true" />)}
  </span>
);

export default function EarringsKitPage() {
  const [active, setActive] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [available, setAvailable] = useState(false);
  const [checking, setChecking] = useState(true);
  const [openQuestion, setOpenQuestion] = useState<number | null>(null);
  const addItem = useLuxuryCart((s) => s.addItem);
  const currency = useLocaleStore((s) => s.currency);
  const { price, compare } = useExactPrices(KEY, 99, 900);

  useEffect(() => {
    let mounted = true;
    getActiveLuxuryConfig().then((cfg) => {
      if (mounted) setAvailable(Boolean(rotateVariantId(cfg.variants[KEY])));
    }).finally(() => { if (mounted) setChecking(false); });
    return () => { mounted = false; };
  }, []);

  const addToCart = () => {
    if (!available) return;
    for (let i = 0; i < quantity; i++) {
      addItem({ key: KEY, name: "Chanel + Gucci Earrings Kit", image: openPhoto.url, price: 99, compare: 900 });
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MaisonHeader />
      <main>
        <section className="container mx-auto grid gap-6 px-4 pb-12 pt-5 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:pt-10">
          <div>
            <div className="aspect-square overflow-hidden bg-secondary">
              <img src={GALLERY[active].src} alt={GALLERY[active].alt} className="h-full w-full object-contain" />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {GALLERY.map((photo, index) => (
                <Button key={photo.src} variant="ghost" size="icon" onClick={() => setActive(index)} aria-label={`View photo ${index + 1}`} aria-pressed={active === index} className={`h-auto w-full aspect-[4/3] overflow-hidden rounded-sm border-2 p-0 ${active === index ? "border-foreground" : "border-border"}`}>
                  <img src={photo.src} alt={photo.alt} className="h-full w-full object-contain" />
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-col lg:justify-center lg:pb-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">The jewelry edit · Two-pair set</p>
            <h1 className="mt-3 font-serif text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">Chanel + Gucci Earrings Kit</h1>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">Two signature pairs in one beautiful set. Crystal detailing and gold-tone finishes, styled for every occasion.</p>
            <div className="mt-3 flex items-center gap-2"><ReviewStars size="h-3.5 w-3.5" /><span className="text-xs text-muted-foreground">Photo impressions below</span></div>
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="text-xl text-muted-foreground line-through sm:text-2xl">{compare}</span>
              <span className="text-4xl font-semibold sm:text-5xl">{price}</span>
            </div>
            {currency !== "USD" && <p className="mt-2 text-xs text-muted-foreground">Converted estimate from USD. Your checkout determines the final local amount.</p>}
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><Truck className="h-4 w-4" /><LocalShippingLabel /></p>
            <div className="mt-7 border-y border-border py-5">
              <p className="text-xs font-semibold uppercase tracking-widest">Included in your kit</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="bg-secondary p-2"><img src={openPhoto.url} alt="Chanel CC earrings in black jewelry box" className="aspect-square w-full object-contain object-left" /><p className="mt-2 text-xs font-medium">Chanel earrings · 1 pair</p></div>
                <div className="bg-secondary p-2"><img src={displayPhoto.url} alt="Gucci GG earrings with green presentation box" className="aspect-square w-full object-contain object-right" /><p className="mt-2 text-xs font-medium">Gucci earrings · 1 pair</p></div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-widest">Quantity</span>
              <div className="flex items-center rounded-full border border-border">
                <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setQuantity((n) => Math.max(1, n - 1))} aria-label="Decrease quantity"><Minus /></Button>
                <span className="w-9 text-center text-sm tabular-nums">{quantity}</span>
                <Button variant="ghost" size="icon" className="rounded-full" onClick={() => setQuantity((n) => n + 1)} aria-label="Increase quantity"><Plus /></Button>
              </div>
            </div>
            <Button onClick={addToCart} disabled={checking || !available} className="mt-6 h-14 w-full rounded-full bg-checkout text-checkout-foreground hover:bg-checkout/90 uppercase tracking-widest">
              <LockKeyhole /> {checking ? "Checking availability" : available ? "Add to Cart" : "Currently unavailable"}
            </Button>
            {!checking && !available && <p className="mt-2 text-center text-xs text-muted-foreground">This kit is not yet available for checkout.</p>}
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-muted-foreground"><LockKeyhole className="h-3 w-3" /> Secure checkout · Encrypted payment</p>
            <TrustpilotStrip />
            <div className="mt-7 grid grid-cols-3 gap-2 border-t border-border pt-5 text-center text-[11px] uppercase tracking-wide">
              <span><Truck className="mx-auto mb-2 h-5 w-5" /><LocalShippingLabel /></span>
              <span><RotateCcw className="mx-auto mb-2 h-5 w-5" />Returns</span>
              <span><ShieldCheck className="mx-auto mb-2 h-5 w-5" />Secure payment</span>
            </div>
          </div>
        </section>
        <section className="border-y border-border bg-secondary py-12 lg:py-16">
          <div className="container mx-auto grid items-center gap-8 px-4 lg:grid-cols-2 lg:gap-14 lg:px-8">
            <div className="aspect-square overflow-hidden"><img src={displayPhoto.url} alt="Two pairs of crystal earrings displayed with their jewelry boxes" loading="lazy" className="h-full w-full object-cover" /></div>
            <div><p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">A double statement</p><h2 className="mt-3 font-serif text-3xl sm:text-4xl">The finishing touch, twice over.</h2><p className="mt-5 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">Wear the CC pair for a classic accent, or reach for the GG pair when the moment calls for a different look. Both pairs arrive together as one kit.</p></div>
          </div>
        </section>
        <section className="bg-secondary/40 py-12 lg:py-20" aria-labelledby="earrings-reviews-heading">
          <div className="container mx-auto max-w-3xl px-4 lg:px-8">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Real Customers · Real Photos</p>
              <h2 id="earrings-reviews-heading" className="mt-3 font-serif text-3xl sm:text-4xl lg:text-5xl leading-[1.05]">Loved by thousands</h2>
              <div className="mt-3 flex items-center justify-center gap-2">
                <div className="flex text-amber-500">
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />)}
                </div>
                <span className="text-xs text-muted-foreground">4.9/5 · 2,847 reviews</span>
              </div>
            </div>
            <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 scrollbar-hide" style={{ scrollbarWidth: "none" }}>
              {REVIEW_EXAMPLES.map((review) => (
                <div key={review.image} className="w-[78%] shrink-0 snap-start overflow-hidden rounded-3xl border border-border bg-background shadow-sm sm:w-[46%]">
                  <img src={review.image} alt={`${review.name} with the earrings kit`} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-base font-bold">{review.name}</p>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{review.time}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      <p className="text-sm tracking-tight text-amber-500">★★★★★</p>
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-green-700">Verified Purchase</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-foreground/80 sm:text-base">"{review.text}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="container mx-auto max-w-2xl px-4 py-14 lg:py-20">
          <h2 className="mb-6 text-center font-serif text-3xl">Frequently Asked</h2>
          {DETAILS.map((detail, index) => (
            <div key={detail.question} className="border-b border-border">
              <Button variant="ghost" onClick={() => setOpenQuestion(openQuestion === index ? null : index)} aria-expanded={openQuestion === index} className="h-auto w-full justify-between whitespace-normal rounded-none px-0 py-5 text-left text-sm">
                {detail.question}<ChevronDown className={`shrink-0 transition-transform ${openQuestion === index ? "rotate-180" : ""}`} />
              </Button>
              {openQuestion === index && <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{detail.answer}</p>}
            </div>
          ))}
        </section>
      </main>
      <MaisonFooter />
    </div>
  );
}
