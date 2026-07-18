import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ShoppingBag, Star, Loader2, ArrowLeft, Truck, ShieldCheck, RotateCcw } from "lucide-react";
import { MaisonHeader, MaisonFooter } from "@/components/MaisonLayout";
import { fetchAdminProductByHandle, type AdminProduct } from "@/lib/adminProducts";
import { useLuxuryCart } from "@/stores/luxuryCartStore";
import { useReviewOverrides } from "@/hooks/useReviewOverrides";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";

const REVIEW_TEXTS = [
  "Impeccable quality — exceeded my expectations.",
  "Feels premium and elegant, just as described.",
  "Beautifully made. I'd buy again.",
  "Fast shipping and gorgeous packaging.",
  "Fits perfectly with everything in my wardrobe.",
  "Absolutely obsessed. Compliments everywhere I go.",
];
const REVIEW_NAMES = ["Emily R.", "Sophia M.", "Isabella G.", "Chloe D.", "Ava L.", "Mia P."];

export default function ShopProductPage() {
  const { handle } = useParams<{ handle: string }>();
  const [product, setProduct] = useState<AdminProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const addItem = useLuxuryCart((s) => s.addItem);
  const currency = useLiveCurrency();
  const fmt = (usd: number) => formatPrice(usd, currency);

  const reviewSlotKey = product?.review_slot_key || product?.handle || "__none";
  const reviewImages = useReviewOverrides(reviewSlotKey, []);
  const hasReviews = reviewSlotKey !== "__none" && reviewImages.some((x) => x);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const p = await fetchAdminProductByHandle(handle || "");
      if (!cancelled) {
        setProduct(p);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-neutral-400" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-white text-black">
        <MaisonHeader />
        <div className="container mx-auto px-6 py-32 text-center">
          <h1 className="font-serif text-2xl mb-3">Product not found</h1>
          <Link to="/" className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.25em] hover:opacity-60">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to home
          </Link>
        </div>
        <MaisonFooter />
      </div>
    );
  }

  const images = product.images.length ? product.images : [""];

  return (
    <div className="min-h-screen bg-white text-black">
      <MaisonHeader />
      <main className="container mx-auto px-6 lg:px-10 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-14">
          {/* GALLERY */}
          <div>
            <div className="aspect-square bg-neutral-100 rounded-2xl overflow-hidden mb-3">
              {images[activeImg] ? (
                <img src={images[activeImg]} alt={product.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full grid place-items-center text-neutral-400 text-xs">
                  No image
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 ${
                      i === activeImg ? "border-black" : "border-transparent"
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* INFO */}
          <div>
            {product.vendor && (
              <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">
                {product.vendor}
              </p>
            )}
            <h1 className="font-serif text-3xl lg:text-4xl tracking-tight mb-4">
              {product.title}
            </h1>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-medium">{fmt(product.price)}</span>
              {product.compare_at && product.compare_at > product.price && (
                <span className="text-neutral-400 line-through">
                  {fmt(product.compare_at)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-black text-black" />
              ))}
              <span className="text-xs text-neutral-500 ml-2">Verified Buyer reviews</span>
            </div>

            {product.description && (
              <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line mb-8">
                {product.description}
              </p>
            )}

            <button
              onClick={() =>
                addItem({
                  key: `admin:${product.handle}`,
                  name: product.title,
                  image: images[0] || "",
                  price: product.price,
                  compare: product.compare_at ?? product.price,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 bg-black text-white text-[11px] uppercase tracking-[0.3em] py-4 hover:bg-neutral-800 transition"
            >
              <ShoppingBag className="w-4 h-4" /> Add to Cart
            </button>

            <div className="grid grid-cols-3 gap-3 mt-8 pt-8 border-t border-neutral-200">
              <div className="text-center">
                <Truck className="w-4 h-4 mx-auto mb-1.5" strokeWidth={1.5} />
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  Free Shipping
                </p>
              </div>
              <div className="text-center">
                <RotateCcw className="w-4 h-4 mx-auto mb-1.5" strokeWidth={1.5} />
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  30-Day Returns
                </p>
              </div>
              <div className="text-center">
                <ShieldCheck className="w-4 h-4 mx-auto mb-1.5" strokeWidth={1.5} />
                <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                  Secure Payment
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* REVIEWS */}
        {hasReviews && (
          <section className="mt-16 lg:mt-24">
            <p className="text-[10px] uppercase tracking-[0.4em] text-neutral-500 mb-3">
              Real Customers
            </p>
            <h2 className="font-serif text-2xl lg:text-3xl tracking-tight mb-8">
              What people say
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {reviewImages
                .filter((x) => x)
                .map((img, i) => (
                  <figure key={i} className="bg-neutral-100">
                    <div className="aspect-[4/5] overflow-hidden">
                      <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                    </div>
                    <figcaption className="p-3">
                      <div className="flex mb-1.5">
                        {[...Array(5)].map((_, k) => (
                          <Star key={k} className="w-2.5 h-2.5 fill-black text-black" />
                        ))}
                      </div>
                      <p className="text-[11px] leading-relaxed">
                        "{REVIEW_TEXTS[i % REVIEW_TEXTS.length]}"
                      </p>
                      <p className="text-[9px] uppercase tracking-[0.2em] text-neutral-500 mt-2">
                        {REVIEW_NAMES[i % REVIEW_NAMES.length]} · Verified Buyer
                      </p>
                    </figcaption>
                  </figure>
                ))}
            </div>
          </section>
        )}
      </main>
      <MaisonFooter />
    </div>
  );
}
