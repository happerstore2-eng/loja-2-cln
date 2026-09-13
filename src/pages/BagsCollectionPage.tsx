import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Gift, ArrowRight, ShoppingBag } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { LuxuryInstagramSection } from "@/components/LuxuryInstagramSection";
import collectionHeroBanner from "@/assets/collection-hero-banner-v2.png.asset.json";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { LUXURY_BAGS, DEFAULT_BAG_IMAGE_CLASS, BAG_SURFACE, BAG_IMAGE_BLEND, applyAdminOverrides, adminOnlyProducts } from "@/lib/luxuryBagsCatalog";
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

const EDIT = [
  { title: "The Everyday Icon", text: "A quiet silhouette. Considered proportions. The one bag that finishes every look." },
  { title: "Crafted Slowly", text: "Cut, stitched and finished by hand. Each piece is inspected before it leaves our atelier." },
  { title: "Timeless By Design", text: "Neutral palettes and clean lines — pieces made to outlive a season." },
];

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
    ...adminOnlyProducts(adminBags, LUXURY_BAGS).map((p) => ({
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
        {/* HERO — main collection banner (no link) */}
        <section className="relative">
          <img
            src={collectionHeroBanner.url}
            alt="Panthari Last Pieces. Factory Pricing. Limited availability on luxury bags and heels."
            className="w-full h-auto object-cover"
            width={1920}
            height={800}
            loading="eager"
          />
        </section>

        {/* PROMO — GIFT */}
        <section className="bg-black text-white">
          <div className="container mx-auto px-6 lg:px-10 py-3 flex items-center justify-center text-center">
            <span className="inline-flex items-center gap-2 text-[10px] md:text-[11px] uppercase tracking-[0.25em]">
              <Gift className="w-3.5 h-3.5" strokeWidth={1.5} /> On Your Second Bag — Receive an Exclusive Gift
            </span>
          </div>
        </section>


        <section className="container mx-auto px-6 lg:px-10 pt-6 pb-6 text-center">
          <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">The Collection</p>
          <h1 className="font-serif text-4xl lg:text-6xl tracking-tight mb-4">All Bags</h1>
          <p className="text-sm text-neutral-600 max-w-xl mx-auto">
            The complete Panthari edit — timeless silhouettes, crafted with intention.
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
                    <span className="font-medium">{fmt(b.price)}</span>
                    <span className="text-neutral-400 line-through text-xs">{fmt(b.compare)}</span>
                  </div>
                </Link>
                {String(b.key).includes("chanel-25-mini") ? (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(b.href);
                    }}
                    className="bg-[#CFB178] text-black hover:bg-[#b89a63] w-full mt-auto inline-flex items-center justify-center gap-2 text-[10px] uppercase tracking-[0.25em] px-4 py-3 transition"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Secure Checkout
                  </button>
                ) : (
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
                )}
              </div>
            ))}
          </div>
        </section>

        {/* THREE PILLARS */}
        <section className="container mx-auto px-6 lg:px-10 py-20">
          <div className="grid md:grid-cols-3 gap-10 md:gap-16">
            {EDIT.map((e) => (
              <div key={e.title}>
                <div className="w-8 h-px bg-black mb-5" />
                <h3 className="font-serif text-xl mb-3 tracking-tight">{e.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{e.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="bg-black text-white">
          <div className="container mx-auto px-6 lg:px-10 py-24 text-center">
            <p className="text-[10px] uppercase tracking-[0.5em] opacity-70 mb-4">The Collection</p>
            <h2 className="font-serif text-4xl lg:text-6xl tracking-tight mb-5">Find your icon.</h2>
            <p className="text-sm opacity-75 max-w-md mx-auto mb-9">Complimentary shipping and 30-day returns on every order.</p>
            <Link to="/bags" className="inline-flex items-center gap-2 bg-white text-black text-[11px] uppercase tracking-[0.3em] px-9 py-4 hover:opacity-90 transition">
              Shop the Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      </main>

      <LuxuryInstagramSection />
      <MaisonFooter />

</div>
  );
};

export default BagsCollectionPage;
