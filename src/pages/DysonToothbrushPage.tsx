import { useState } from "react";
import { ShieldCheck, Truck, RotateCcw, Star, Lock, Sparkles, Check } from "lucide-react";
import { buildLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import img1 from "@/assets/dyson/dyson-244.png.asset.json";
import img2 from "@/assets/dyson/dyson-245.png.asset.json";
import img3 from "@/assets/dyson/dyson-246.png.asset.json";
import img4 from "@/assets/dyson/dyson-247.png.asset.json";

const GALLERY = [img1.url, img2.url, img3.url, img4.url];

const BENEFITS = [
  {
    title: "Visibly whiter teeth",
    text: "The AI-guided brush head lifts coffee, tea and wine stains from enamel, fading yellowing week after week.",
  },
  {
    title: "AI plaque detection",
    text: "A built-in camera and sensor read every surface in real time and adjust power where plaque is hiding.",
  },
  {
    title: "Healthier gums",
    text: "Micro-jet water bursts flush between teeth and along the gumline, reducing bleeding and inflammation.",
  },
  {
    title: "Fresher breath all day",
    text: "Deep interdental cleaning removes the bacteria that ordinary brushes leave behind.",
  },
];

const REVIEWS = [
  {
    name: "Verified Buyer",
    text: "My teeth look genuinely whiter after three weeks. The yellow film on my front teeth is gone and I stopped being shy about smiling in photos.",
  },
  {
    name: "Verified Buyer",
    text: "The live view on the app is unreal. It showed me exactly where I was missing plaque every single day. My dentist noticed the difference at my last check-up.",
  },
  {
    name: "Verified Buyer",
    text: "My gums used to bleed every morning. Two weeks in, that stopped completely. Worth every penny at this launch price.",
  },
  {
    name: "Verified Buyer",
    text: "I've used premium electric brushes before, nothing comes close. It feels like a professional cleaning at home, and breath stays fresh all day.",
  },
];

const FAQ = [
  {
    q: "How fast will I see whiter teeth?",
    a: "Most people notice less surface yellowing within 10 to 14 days of twice-daily use, with the clearest results at around four weeks.",
  },
  {
    q: "Is it safe for sensitive teeth and gums?",
    a: "Yes. Soft mode lowers intensity automatically and the AI stops you from over-brushing any area.",
  },
  {
    q: "What's in the box?",
    a: "The brush handle, brush head, charging dock and travel case, plus access to the companion app.",
  },
  {
    q: "How long does delivery take?",
    a: "Orders ship within 24 hours with free tracked express delivery.",
  },
];

export default function DysonToothbrushPage() {
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);

  const checkout = async () => {
    setLoading(true);
    try {
      const url = await buildLuxuryCheckoutUrl("dyson-ai-toothbrush", 1);
      window.open(url, "_blank");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="bg-primary text-primary-foreground text-center text-[11px] uppercase tracking-[0.2em] py-2.5 font-medium">
        Launch offer · 70% off · Free express shipping
      </div>

      <header className="border-b border-border">
        <div className="container mx-auto px-4 py-4 text-center">
          <span className="font-display text-lg tracking-[0.3em] uppercase">Dyson Care</span>
        </div>
      </header>

      <main>
        {/* Hero / buy box */}
        <section className="container mx-auto px-4 py-8 lg:py-14 grid lg:grid-cols-2 gap-10 items-start">
          <div>
            <div className="rounded-3xl overflow-hidden bg-secondary aspect-square">
              <img
                src={GALLERY[active]}
                alt="Dyson AI electric toothbrush"
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
            <div className="grid grid-cols-4 gap-3 mt-3">
              {GALLERY.map((src, i) => (
                <button
                  key={src}
                  onClick={() => setActive(i)}
                  className={`rounded-2xl overflow-hidden aspect-square bg-secondary border-2 transition-colors ${
                    active === i ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img src={src} alt={`Dyson AI toothbrush view ${i + 1}`} className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">4.9 · 2,184 reviews</span>
            </div>

            <h1 className="font-display text-3xl lg:text-5xl tracking-tight leading-[1.05] mb-3">
              Dyson AI Electric Toothbrush
            </h1>
            <p className="text-muted-foreground text-sm lg:text-base leading-relaxed mb-6">
              Whiter teeth, healthier gums and fresher breath — guided by artificial intelligence that sees the plaque
              you can't.
            </p>

            <div className="flex items-end gap-3 mb-1">
              <span className="text-4xl font-semibold">$149</span>
              <span className="text-lg text-muted-foreground line-through mb-1">$499</span>
              <span className="text-xs uppercase tracking-[0.15em] bg-primary text-primary-foreground rounded-full px-3 py-1 mb-2">
                Save 70%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mb-6">Launch price · one price, no bundles, while stock lasts.</p>

            <button
              onClick={checkout}
              disabled={loading}
              className="w-full rounded-full bg-primary text-primary-foreground uppercase tracking-[0.15em] text-sm font-semibold py-4 hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {loading ? "Loading…" : "Buy now — $149"}
            </button>
            <p className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground mt-3">
              <Lock className="h-3 w-3" /> Secure checkout · Encrypted payment
            </p>

            <ul className="grid grid-cols-2 gap-3 mt-7">
              {[
                { icon: Truck, label: "Free express shipping" },
                { icon: RotateCcw, label: "30-day returns" },
                { icon: ShieldCheck, label: "2-year warranty" },
                { icon: Sparkles, label: "Whitening results in 14 days" },
              ].map((b) => (
                <li key={b.label} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <b.icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                  {b.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Benefits */}
        <section className="bg-secondary py-14">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-2xl lg:text-4xl tracking-tight text-center mb-10">
              Say goodbye to yellow teeth
            </h2>
            <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {BENEFITS.map((b) => (
                <div key={b.title} className="bg-background rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="h-4 w-4" />
                    <h3 className="font-semibold text-sm uppercase tracking-[0.1em]">{b.title}</h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{b.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature image */}
        <section className="container mx-auto px-4 py-14 grid lg:grid-cols-2 gap-10 items-center">
          <img src={img3.url} alt="Micro-jet cleaning technology" className="rounded-3xl w-full object-cover" loading="lazy" />
          <div>
            <h2 className="font-display text-2xl lg:text-4xl tracking-tight mb-4">
              A dentist-level clean, twice a day
            </h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              Ordinary brushes clean the surface. Micro-jet bursts of water reach between teeth and under the gumline
              where stains and bacteria build up — the exact places that make teeth look dull and yellow.
            </p>
            <p className="text-muted-foreground text-sm leading-relaxed">
              The onboard sensor tracks pressure, angle and coverage, so you never scrub too hard or miss a tooth again.
            </p>
          </div>
        </section>

        {/* Reviews */}
        <section className="bg-secondary py-14">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-2xl lg:text-4xl tracking-tight text-center mb-10">What customers say</h2>
            <div className="grid sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {REVIEWS.map((r, i) => (
                <div key={i} className="bg-background rounded-2xl p-6">
                  <div className="flex mb-3">
                    {[...Array(5)].map((_, s) => (
                      <Star key={s} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{r.text}"</p>
                  <p className="text-xs uppercase tracking-[0.15em] font-medium">{r.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="container mx-auto px-4 py-14 max-w-3xl">
          <h2 className="font-display text-2xl lg:text-4xl tracking-tight text-center mb-8">Questions</h2>
          <div className="divide-y divide-border">
            {FAQ.map((f) => (
              <details key={f.q} className="py-4 group">
                <summary className="cursor-pointer text-sm font-medium list-none flex justify-between items-center">
                  {f.q}
                  <span className="text-muted-foreground group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-sm text-muted-foreground leading-relaxed mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="container mx-auto px-4 pb-16">
          <div className="bg-primary text-primary-foreground rounded-3xl p-10 text-center max-w-3xl mx-auto">
            <h2 className="font-display text-2xl lg:text-4xl tracking-tight mb-3">Launch offer ends soon</h2>
            <p className="text-sm text-primary-foreground/70 mb-6">$499 $149 — one price, free express shipping.</p>
            <button
              onClick={checkout}
              disabled={loading}
              className="bg-primary-foreground text-primary uppercase tracking-[0.15em] font-semibold text-sm px-10 py-4 rounded-full hover:opacity-90 transition-opacity disabled:opacity-60"
            >
              {loading ? "Loading…" : "Claim my brush — $149"}
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center">
        <p className="text-[11px] text-muted-foreground">© {new Date().getFullYear()} Dyson Care. All rights reserved.</p>
      </footer>
    </div>
  );
}
