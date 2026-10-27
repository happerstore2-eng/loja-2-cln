import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, ShieldCheck, Truck, RotateCcw, Lock } from "lucide-react";
import { useAllBags } from "@/hooks/useAllBags";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LuxuryCartDrawer } from "@/components/LuxuryCartDrawer";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import {
  DEFAULT_BAG_IMAGE_CLASS,
  BAG_SURFACE,
  BAG_IMAGE_BLEND,
} from "@/lib/luxuryBagsCatalog";

const TRUST = [
  { icon: Truck, label: "Complimentary Shipping" },
  { icon: ShieldCheck, label: "Secure Checkout" },
  { icon: RotateCcw, label: "30-Day Returns" },
];

const isKitProduct = (name: string) => /\bkit\b|earrings|heels/i.test(name);

const WhiteBagsLandingPage = () => {
  const bags = useAllBags();
  const addItem = useLuxuryCart((s) => s.addItem);
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);
  const [addedKey, setAddedKey] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Boutique — Luxury Handbags";
  }, []);

  const visibleBags = bags.filter((b) => !isKitProduct(b.name));

  const handleAdd = (bag: (typeof visibleBags)[number]) => {
    addItem({
      key: bag.key,
      name: bag.name,
      image: bag.image,
      price: bag.price,
      compare: bag.compare,
    });
    setAddedKey(String(bag.key));
    setTimeout(() => setAddedKey(null), 1500);
  };

  return (
    <div className="min-h-screen bg-white text-neutral-900" data-no-translate>
      {/* Minimal header — no logo, no external links */}
      <header className="border-b border-neutral-100 bg-white sticky top-0 z-40">
        <div className="container mx-auto px-5 py-4 flex items-center justify-between">
          <Link to="/wht-bags" className="text-sm tracking-[0.35em] uppercase font-medium">
            Boutique
          </Link>
          <span className="text-[10px] tracking-[0.2em] uppercase text-neutral-400 hidden sm:inline">
            Luxury Handbags
          </span>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="container mx-auto px-5 pt-14 pb-10 text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-4">
            Curated Collection
          </p>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl tracking-tight mb-5">
            Luxury Handbags
          </h1>
          <p className="text-sm text-neutral-500 max-w-md mx-auto leading-relaxed">
            A refined edit of timeless silhouettes. Each piece selected for craftsmanship and enduring style.
          </p>
        </section>

        {/* Trust bar */}
        <section className="border-y border-neutral-100">
          <div className="container mx-auto px-5 py-4">
            <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
              {TRUST.map((t) => (
                <div key={t.label} className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  <t.icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                  {t.label}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Product grid */}
        <section className="container mx-auto px-5 py-14">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {visibleBags.map((bag) => (
              <div key={bag.key} className="group flex flex-col h-full">
                <Link to={bag.href} className="flex flex-col flex-1">
                  <div
                    className={`aspect-square overflow-hidden ${BAG_SURFACE} rounded-xl mb-4 relative flex items-center justify-center`}
                  >
                    <img
                      src={bag.image}
                      alt={bag.name}
                      loading="lazy"
                      className={`w-full h-full ${bag.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND} group-hover:scale-105 transition-transform duration-500`}
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500 mb-1">
                    {bag.brand}
                  </p>
                  <h3 className="font-serif text-base lg:text-lg tracking-tight mb-2 flex-1 leading-snug">
                    {bag.name}
                  </h3>
                  <div className="flex items-center gap-2 text-sm mb-4">
                    <span className="font-medium">{fmt(bag.price)}</span>
                    <span className="text-neutral-400 line-through text-xs">
                      {fmt(bag.compare)}
                    </span>
                  </div>
                </Link>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleAdd(bag);
                  }}
                  className={`w-full mt-auto inline-flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.2em] px-4 py-3 transition ${
                    addedKey === String(bag.key)
                      ? "bg-neutral-900 text-white"
                      : "bg-neutral-900 text-white hover:bg-neutral-700"
                  }`}
                >
                  {addedKey === String(bag.key) ? (
                    "Added"
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      Add to Cart
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="bg-neutral-50">
          <div className="container mx-auto px-5 py-20 text-center">
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-4">
              The Collection
            </p>
            <h2 className="font-serif text-3xl md:text-4xl tracking-tight mb-4">
              Timeless by design.
            </h2>
            <p className="text-sm text-neutral-500 max-w-md mx-auto mb-8">
              Complimentary shipping and 30-day returns on every order.
            </p>
            <div className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
              Secure checkout powered by Shopify
            </div>
          </div>
        </section>
      </main>

      {/* Minimal footer */}
      <footer className="border-t border-neutral-100">
        <div className="container mx-auto px-5 py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-neutral-400 uppercase tracking-[0.15em]">
          <span>© {new Date().getFullYear()} Boutique</span>
          <a
            href="mailto:contact@storepanthari.com"
            className="hover:text-neutral-900 transition"
          >
            contact@storepanthari.com
          </a>
        </div>
      </footer>

      <LuxuryCartDrawer />
    </div>
  );
};

export default WhiteBagsLandingPage;
