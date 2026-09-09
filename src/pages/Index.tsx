import { Truck, ShieldCheck, RotateCcw, Sparkles } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";

/* ============================ SERVICE PROMISES ============================ */
const PROMISES = [
  { icon: Truck, title: "Complimentary Shipping", text: "Free worldwide delivery on every order." },
  { icon: RotateCcw, title: "30-Day Returns", text: "Free returns and exchanges, no questions asked." },
  { icon: ShieldCheck, title: "Secure Payment", text: "SSL-encrypted checkout with trusted providers." },
  { icon: Sparkles, title: "Crafted With Care", text: "Made by hand in our atelier." },
];

/* ============================ EDIT PILLARS ============================ */
const EDIT = [
  { title: "The Everyday Icon", text: "A quiet silhouette. Considered proportions. The one piece that finishes every look." },
  { title: "Crafted Slowly", text: "Cut, stitched and finished by hand. Each piece is inspected before it leaves our atelier." },
  { title: "Timeless By Design", text: "Neutral palettes and clean lines — pieces made to outlive a season." },
];

const Index = () => {
  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader staticNav />

      <main className="bg-white">
        {/* HERO */}
        <section className="container mx-auto px-6 lg:px-10 py-24 lg:py-36 text-center">
          <p className="text-[10px] uppercase tracking-[0.5em] text-neutral-500 mb-5">Maison Panthari</p>
          <h1 className="font-serif text-4xl lg:text-6xl tracking-tight mb-6">Quiet luxury, made to last.</h1>
          <p className="text-sm lg:text-base text-neutral-600 max-w-xl mx-auto leading-relaxed">
            Considered design, honest materials and a calm palette. Everything we make is built to be worn for years, not seasons.
          </p>
        </section>

        {/* PROMISES */}
        <section className="border-t border-black/10">
          <div className="container mx-auto px-6 lg:px-10 py-16 grid grid-cols-2 lg:grid-cols-4 gap-10">
            {PROMISES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="text-center">
                <Icon className="w-5 h-5 mx-auto mb-4" strokeWidth={1.2} />
                <h3 className="text-[11px] uppercase tracking-[0.25em] mb-2">{title}</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* THREE PILLARS */}
        <section className="border-t border-black/10">
          <div className="container mx-auto px-6 lg:px-10 py-20 grid md:grid-cols-3 gap-10 md:gap-16">
            {EDIT.map((e) => (
              <div key={e.title}>
                <div className="w-8 h-px bg-black mb-5" />
                <h3 className="font-serif text-xl mb-3 tracking-tight">{e.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{e.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <MaisonFooter staticNav />
    </div>
  );
};

export default Index;
