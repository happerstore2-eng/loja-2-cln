import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { fetchAdminProductsPublic, type AdminProduct } from "@/lib/adminProducts";
import { BAG_SURFACE, BAG_IMAGE_BLEND, DEFAULT_BAG_IMAGE_CLASS } from "@/lib/luxuryBagsCatalog";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";

export function AdminProductsHomeGrid() {
  const [items, setItems] = useState<AdminProduct[]>([]);
  const addItem = useLuxuryCart((s) => s.addItem);
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);

  useEffect(() => {
    let cancelled = false;
    fetchAdminProductsPublic().then((rows) => {
      if (!cancelled) setItems(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="container mx-auto px-6 lg:px-10 py-16 lg:py-24">
      <div className="text-center mb-10">
        <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">
          New Arrivals
        </p>
        <h2 className="font-serif text-3xl lg:text-5xl tracking-tight">
          Just In
        </h2>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
        {items.map((p) => (
          <div key={p.id} className="group">
            <Link
              to={`/shop/${p.handle}`}
              className={`block aspect-square ${BAG_SURFACE} rounded-2xl overflow-hidden mb-4 flex items-center justify-center`}
            >
              {p.images[0] ? (
                <img
                  src={p.images[0]}
                  alt={p.title}
                  loading="lazy"
                  className={`w-full h-full ${DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND} group-hover:scale-105 transition-transform duration-500`}
                />
              ) : (
                <div className="w-full h-full grid place-items-center text-neutral-400 text-xs">
                  No image
                </div>
              )}
            </Link>
            <Link to={`/shop/${p.handle}`}>
              {p.vendor && (
                <p className="text-[9px] uppercase tracking-[0.3em] text-neutral-500 mb-1">
                  {p.vendor}
                </p>
              )}
              <h3 className="text-sm font-medium mb-1 leading-tight">{p.title}</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{fmt(p.price)}</span>
                {p.compare_at && p.compare_at > p.price && (
                  <span className="text-xs text-neutral-400 line-through">
                    {fmt(p.compare_at)}
                  </span>
                )}
              </div>
            </Link>
            <button
              onClick={() =>
                addItem({
                  key: `admin:${p.handle}`,
                  name: p.title,
                  image: p.images[0] || "",
                  price: p.price,
                  compare: p.compare_at ?? p.price,
                })
              }
              className="mt-3 w-full inline-flex items-center justify-center gap-2 bg-black text-white text-[10px] uppercase tracking-[0.25em] py-2.5 hover:bg-neutral-800 transition"
            >
              <ShoppingBag className="w-3.5 h-3.5" /> Add to Cart
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
