import { useEffect } from "react";
import { Link } from "react-router-dom";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { WHITE_BAGS } from "@/lib/whiteBags";

const WhiteShopPage = () => {
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);

  useEffect(() => {
    document.title = "Pre–Black Friday · Shop All Bags — Panthari";
  }, []);

  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader />

      <main className="container mx-auto px-5 lg:px-10 py-12 lg:py-16">
        <header className="mb-10">
          <p className="text-[10px] uppercase tracking-[0.16em] text-campaign-accent font-semibold mb-3">Pre–Black Friday · Early Access</p>
          <h1 className="font-serif text-3xl lg:text-5xl tracking-tight">Shop All Bags</h1>
          <p className="text-sm text-neutral-600 mt-4 max-w-md leading-relaxed">
            Start your gifting season early with timeless silhouettes. Free shipping and 30-day returns on every order.
          </p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {WHITE_BAGS.map((b) => (
            <Link key={b.slug} to={`/b/${b.slug}`} className="group flex flex-col">
              <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden mb-3">
                <img src={b.images[0]} alt={b.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <h2 className="font-serif text-base lg:text-lg tracking-tight mb-1">{b.name}</h2>
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium">{fmt(b.price)}</span>
                <span className="text-neutral-400 line-through text-xs">{fmt(b.compare)}</span>
              </div>
            </Link>
          ))}
        </div>
      </main>

      <MaisonFooter />
    </div>
  );
};

export default WhiteShopPage;
