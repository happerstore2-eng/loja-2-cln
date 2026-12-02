import { formatProductMarketPrice } from "@/lib/productMarketPrices";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LUXURY_BAGS, DEFAULT_BAG_IMAGE_CLASS, BAG_SURFACE, BAG_IMAGE_BLEND, applyAdminOverrides, collectionAdminProducts } from "@/lib/luxuryBagsCatalog";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { fetchAdminProductsAll, type AdminProduct } from "@/lib/adminProducts";



const EXCLUDED_BAG_KEYS = new Set([
  'chanel-25-mini-kit',
  'admin:chanel-25-mini-kit',
  'ysl-heels-bag',
  'admin:ysl-heels-bag',
]);
/** Kits (bag + gift bundles) never show in the /bags collection. */
const isKitProduct = (name: string) => /\bkit\b|earrings|heels/i.test(name);


const BagsCollectionPage = () => {
  const addItem = useLuxuryCart((s) => s.addItem);
  const navigate = useNavigate();
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);
  const [adminBags, setAdminBags] = useState<AdminProduct[]>([]);
  useEffect(() => {
    fetchAdminProductsAll().then(setAdminBags);
  }, []);
  const merged = [
    ...collectionAdminProducts(adminBags, LUXURY_BAGS).map((p) => ({
      key: `admin:${p.handle}` as any,
      name: p.title,
      brand: p.vendor || "Panthari",
      price: p.price,
      compare: p.compare_at ?? p.price,
      image: p.images[0] || "",
      href: `/s/${p.handle}`,
      imageClass: undefined as string | undefined,
    })),
    ...applyAdminOverrides(LUXURY_BAGS, adminBags),
  ].sort((a, b) => {
    const isChanelA = /chanel/i.test(a.brand);
    const isChanelB = /chanel/i.test(b.brand);
    if (isChanelA && !isChanelB) return -1;
    if (!isChanelA && isChanelB) return 1;
    return a.name.localeCompare(b.name);
  }).filter((b) => !EXCLUDED_BAG_KEYS.has(String(b.key)) && !isKitProduct(b.name));



  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader />

      <main>
        <section id="collection" className="container mx-auto px-6 lg:px-10 pt-6 pb-6 text-center scroll-mt-44">
          <p className="text-[10px] uppercase tracking-[0.16em] text-campaign-accent font-semibold mb-3">The Bag Selection</p>
          <h2 className="font-serif text-4xl lg:text-6xl mb-4">All Bags</h2>
          <p className="text-sm text-neutral-600 max-w-xl mx-auto">
            The early edit — timeless silhouettes for your gifting season.
          </p>
        </section>

        <section className="container mx-auto px-6 lg:px-10 pb-24">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-6 items-stretch">
            {merged.map((b) => (
              <div key={b.key} className="group flex flex-col h-full">
                <Link to={b.href} className="flex flex-col flex-1">
                  <div className={`aspect-square overflow-hidden ${BAG_SURFACE} rounded-2xl mb-4 relative flex items-center justify-center`}>
                    <img
                      src={b.image}
                      alt={b.name}
                      loading="lazy"
                      className={`w-full h-full ${b.imageClass ?? DEFAULT_BAG_IMAGE_CLASS} ${BAG_IMAGE_BLEND} group-hover:scale-105 transition-transform duration-500`}
                    />
                  </div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-neutral-500 mb-1">{b.brand}</p>
                  <h3 className="font-serif text-base lg:text-lg tracking-tight mb-1 flex-1">{b.name}</h3>
                  <div className="flex items-center gap-2 text-sm mb-3">
                    <span className="font-medium">{formatProductMarketPrice(b.key, b.price, currency)}</span>
                    {b.compare > b.price && (
                      <span className="text-neutral-400 line-through text-xs">{fmt(b.compare)}</span>
                    )}
                  </div>
                </Link>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    addItem({
                      key: b.key,
                      name: b.name,
                      image: b.image,
                      price: b.price,
                      compare: b.compare,
                    });
                  }}
                  className="bg-black text-white hover:bg-neutral-800 w-full mt-auto inline-flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.25em] px-4 py-3 transition"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Add to Cart
                </button>
              </div>
            ))}
          </div>
        </section>

      </main>

      <MaisonFooter />

</div>
  );
};

export default BagsCollectionPage;
