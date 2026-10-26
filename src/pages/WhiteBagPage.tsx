import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { Check, Lock, RotateCcw, ShieldCheck, ShoppingBag, Star, Truck } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { TrustpilotStrip } from "@/components/TrustpilotStrip";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { buildLuxuryCheckoutUrl } from "@/lib/luxuryCheckout";
import { navigateSameTab } from "@/lib/navigateSameTab";
import { WHITE_BAGS, getWhiteBag } from "@/lib/whiteBags";

const REVIEWS = [
  { name: "Emily R.", text: "Beautiful bag — the finish looks far more expensive than it is. Wearing it every day." },
  { name: "Sophia M.", text: "Arrived in a week, perfectly packaged. Exactly like the photos." },
  { name: "Isabella G.", text: "Great size. Fits my phone, wallet and keys with room to spare." },
];

const WhiteBagPage = () => {
  const { slug } = useParams();
  const bag = getWhiteBag(slug);
  const addItem = useLuxuryCart((s) => s.addItem);
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);
  const [img, setImg] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (bag) document.title = `${bag.name} — Panthari`;
    setImg(0);
  }, [bag?.slug]);

  if (!bag) return <Navigate to="/" replace />;

  const related = WHITE_BAGS.filter((b) => b.slug !== bag.slug).slice(0, 4);

  const checkout = async () => {
    setLoading(true);
    try {
      const url = await buildLuxuryCheckoutUrl(bag.checkoutKey, 1);
      navigateSameTab(url);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader />

      <main>
        <div className="container mx-auto px-5 lg:px-10 py-8 lg:py-14 grid lg:grid-cols-2 gap-10">
          {/* Gallery */}
          <div>
            <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden">
              <img src={bag.images[img]} alt={bag.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex gap-3 mt-3 overflow-x-auto snap-x">
              {bag.images.map((src, i) => (
                <button
                  key={src + i}
                  onClick={() => setImg(i)}
                  className={`shrink-0 w-20 h-20 rounded-xl overflow-hidden snap-start border ${
                    i === img ? "border-black" : "border-transparent"
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </div>

          {/* Info */}
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">{bag.tagline}</p>
            <h1 className="font-serif text-3xl lg:text-4xl tracking-tight mb-3">{bag.name}</h1>
            <div className="flex items-center gap-2 mb-5">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-black" />)}</div>
              <span className="text-xs text-neutral-500">4.9 · 1,204 reviews</span>
            </div>

            <div className="flex items-end gap-3 mb-6">
              <span className="text-2xl font-medium">{fmt(bag.price)}</span>
              <span className="text-neutral-400 line-through text-sm mb-0.5">{fmt(bag.compare)}</span>
            </div>

            <p className="text-sm text-neutral-600 leading-relaxed mb-6">{bag.description}</p>

            <ul className="space-y-2 mb-8">
              {bag.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2 text-sm text-neutral-700">
                  <Check className="w-4 h-4 mt-0.5 shrink-0" strokeWidth={1.6} />
                  {h}
                </li>
              ))}
            </ul>

            <div className="space-y-3">
              <ProductPurchaseButton showBenefits
                onClick={checkout}
                disabled={loading}
                className="w-full text-white text-[12px] uppercase tracking-[0.25em] py-4 rounded-full hover:opacity-90 transition disabled:opacity-60"
              >
                {loading ? "Loading…" : `Secure Checkout`}
              </ProductPurchaseButton>
              <button
                onClick={() =>
                  addItem({
                    key: bag.checkoutKey,
                    name: bag.name,
                    image: bag.images[0],
                    price: bag.price,
                    compare: bag.compare,
                  })
                }
                className="w-full bg-black text-white text-[12px] uppercase tracking-[0.25em] py-4 rounded-full inline-flex items-center justify-center gap-2 hover:opacity-80 transition"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Cart
              </button>
              <p className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-neutral-500 pt-1">
                <Lock className="w-3 h-3" /> Secure SSL checkout
              </p>
              <TrustpilotStrip />
            </div>

            <div className="grid grid-cols-3 gap-3 mt-8 border-t border-black/10 pt-6">
              {[
                { icon: Truck, label: "Free Shipping" },
                { icon: RotateCcw, label: "30-Day Returns" },
                { icon: ShieldCheck, label: "2-Year Warranty" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="text-center">
                  <Icon className="w-4 h-4 mx-auto mb-2" strokeWidth={1.3} />
                  <p className="text-[9px] uppercase tracking-[0.15em] text-neutral-600">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews */}
        <section className="border-t border-black/10">
          <div className="container mx-auto px-5 lg:px-10 py-14">
            <h2 className="font-serif text-2xl tracking-tight mb-8">What customers say</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {REVIEWS.map((r) => (
                <div key={r.name} className="border border-black/10 rounded-2xl p-5">
                  <div className="flex mb-3">{[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-black" />)}</div>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-3">{r.text}</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">{r.name} · Verified Buyer</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Related */}
        <section className="border-t border-black/10">
          <div className="container mx-auto px-5 lg:px-10 py-14">
            <h2 className="font-serif text-2xl tracking-tight mb-8">You may also like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {related.map((b) => (
                <Link key={b.slug} to={`/b/${b.slug}`} className="group">
                  <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden mb-3">
                    <img src={b.images[0]} alt={b.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <h3 className="font-serif text-base tracking-tight mb-1">{b.name}</h3>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium">{fmt(b.price)}</span>
                    <span className="text-neutral-400 line-through text-xs">{fmt(b.compare)}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <MaisonFooter />
    </div>
  );
};

export default WhiteBagPage;
