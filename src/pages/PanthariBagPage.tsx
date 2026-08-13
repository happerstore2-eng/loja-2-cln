import { useEffect, useState } from "react";
import { ShoppingBag, ShieldCheck, Truck, Lock, Check, Star } from "lucide-react";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LuxuryCartDrawer } from "@/components/LuxuryCartDrawer";
import panthariBagAsset from "@/assets/panthari-bag.png.asset.json";

const TRUST = [
  { icon: Truck, label: "Complimentary Shipping" },
  { icon: ShieldCheck, label: "Secure Checkout" },
  { icon: Lock, label: "30-Day Returns" },
];

const HIGHLIGHTS = [
  "Quilted premium leather exterior",
  "Gold-tone chain-link handles",
  "Drawstring closure with signature hardware",
  "Spacious interior with pocket organizer",
  "Lightweight design for day-to-evening wear",
];

const PanthariBagPage = () => {
  const addItem = useLuxuryCart((s) => s.addItem);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    document.title = "Panthari Bag — Luxury Quilted Tote";
  }, []);

  const handleAdd = () => {
    addItem({
      key: "panthari-bag",
      name: "Panthari Bag",
      image: panthariBagAsset.url,
      price: 249,
      compare: 4900,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900" data-no-translate>
      {/* Minimal header — no logo, no external navigation */}
      <header className="border-b border-neutral-100">
        <div className="container mx-auto px-5 py-4 flex items-center justify-center">
          <span className="text-sm tracking-[0.35em] uppercase font-medium">
            Panthari
          </span>
        </div>
      </header>

      <main>
        {/* Product hero */}
        <section className="container mx-auto px-5 py-10 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
            {/* Image */}
            <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden flex items-center justify-center">
              <img
                src={panthariBagAsset.url}
                alt="Panthari Bag — black quilted leather tote with gold chain handles"
                className="w-full h-full object-contain p-6 md:p-10"
              />
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">
                Limited Edition
              </p>
              <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl tracking-tight mb-4">
                Panthari Bag
              </h1>

              <div className="flex items-center gap-1.5 mb-5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className="w-3.5 h-3.5 fill-neutral-900 text-neutral-900"
                  />
                ))}
                <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 ml-2">
                  4.9 — 127 Verified Reviews
                </span>
              </div>

              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl md:text-4xl font-semibold tracking-tight">
                  $249
                </span>
                <span className="text-lg text-neutral-400 line-through">
                  $4,900
                </span>
              </div>

              <p className="text-sm text-neutral-600 leading-relaxed mb-6">
                A refined everyday tote crafted from quilted leather with polished
                gold-tone chain handles. Designed to move effortlessly from day to
                evening, the Panthari Bag offers a structured silhouette, soft
                drawstring closure, and a surprisingly spacious interior.
              </p>

              <ul className="space-y-2 mb-8">
                {HIGHLIGHTS.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-neutral-600">
                    <Check className="w-4 h-4 text-neutral-900 mt-0.5 flex-shrink-0" strokeWidth={2} />
                    {item}
                  </li>
                ))}
              </ul>

              <button
                onClick={handleAdd}
                className={`w-full md:w-auto inline-flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] px-8 py-4 transition ${
                  added
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-900 text-white hover:bg-neutral-700"
                }`}
              >
                {added ? (
                  "Added to Cart"
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart — $249
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center gap-4 mt-6 text-[10px] uppercase tracking-[0.15em] text-neutral-500">
                {TRUST.map((t) => (
                  <div key={t.label} className="flex items-center gap-1.5">
                    <t.icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                    {t.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Full description */}
        <section className="bg-neutral-50">
          <div className="container mx-auto px-5 py-14 md:py-20">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-4">
                Craft & Detail
              </p>
              <h2 className="font-serif text-2xl md:text-3xl tracking-tight mb-4">
                Designed to stand out.
              </h2>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Every panel is precision-quilted, every seam reinforced, and every
                hardware piece finished in warm gold. The result is a bag that
                feels as considered as it looks.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <h3 className="font-medium text-sm mb-2">Premium Materials</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Soft, durable leather with a subtle grain and quilted padding for
                  structure and touch.
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-sm mb-2">Signature Hardware</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Gold-tone chain-link handles and drawstring eyelets add a refined
                  finishing touch.
                </p>
              </div>
              <div className="text-center">
                <h3 className="font-medium text-sm mb-2">Day-to-Night Size</h3>
                <p className="text-xs text-neutral-500 leading-relaxed">
                  Roomy enough for daily essentials, compact enough for an evening
                  out.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="container mx-auto px-5 py-16 md:py-24 text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-4">
            Limited Stock
          </p>
          <h2 className="font-serif text-2xl md:text-4xl tracking-tight mb-6">
            Panthari Bag — $249
          </h2>
          <button
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-2 bg-neutral-900 text-white text-[11px] uppercase tracking-[0.2em] px-10 py-4 hover:bg-neutral-700 transition"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </button>
        </section>
      </main>

      {/* Minimal footer */}
      <footer className="border-t border-neutral-100">
        <div className="container mx-auto px-5 py-8 text-center text-[10px] text-neutral-400 uppercase tracking-[0.15em]">
          <span>© {new Date().getFullYear()} Panthari</span>
        </div>
      </footer>

      <LuxuryCartDrawer />
    </div>
  );
};

export default PanthariBagPage;
