import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState } from "react";
import { FreeLocalShipping } from "@/components/LocalShippingLabel";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader2, ChevronLeft, ChevronRight, Star, Check, ArrowRight, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useLocaleStore } from "@/stores/localeStore";
import { useLiveCurrency } from "@/hooks/useLiveCurrency";
import { formatPrice } from "@/lib/currency";
import { toast } from "sonner";
import { mnd002Products, mnd002ToShopifyFormat } from "@/data/externalProductsMnd002";
import { LowStockBadge } from "@/components/LowStockBadge";

import greyDetail from "@/assets/mnd002/grey-detail.png";
import blackLifestyle from "@/assets/mnd002/black-lifestyle.png";
import reviewImg1 from "@/assets/mnd002/reviews/r1.jpg";
import reviewImg2 from "@/assets/mnd002/reviews/r2.webp";
import reviewImg3 from "@/assets/mnd002/reviews/r3.jpg";
import reviewImg4 from "@/assets/mnd002/reviews/r4.jpg";
import grey1 from "@/assets/mnd002/grey-1.jpg";
import black1 from "@/assets/mnd002/black-1.jpg";
import greyInbox from "@/assets/mnd002/grey-inbox.png";
import galleryG1 from "@/assets/mnd002/gallery/g1.jpg";
import galleryG10 from "@/assets/mnd002/gallery/g10.jpg";

/* ── Carousel ── */
const ImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [c, setC] = useState(0);
  const prev = () => setC(i => (i === 0 ? images.length - 1 : i - 1));
  const next = () => setC(i => (i === images.length - 1 ? 0 : i + 1));
  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${c * 100}%)` }}>
          {images.map((img, i) => <img key={i} src={img} alt={`${title} ${i + 1}`} className="w-full h-full object-cover flex-shrink-0" loading={i === 0 ? "eager" : "lazy"} />)}
        </div>
      </div>
      {images.length > 1 && (
        <>
          <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"><ChevronLeft className="w-4 h-4" /></button>
          <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"><ChevronRight className="w-4 h-4" /></button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 z-10">
            {images.map((_, i) => <button key={i} onClick={() => setC(i)} className={`h-[3px] rounded-full transition-all ${c === i ? "bg-white w-5" : "bg-white/40 w-2.5"}`} />)}
          </div>
        </>
      )}
    </div>
  );
};

/* ── Reviews ── */
const reviews = [
  { name: "Rachel M.", text: "These are insane. The orange dots on the sole are fire and the comfort is next level. Wear them every single day.", rating: 5, img: reviewImg1 },
  { name: "Marcus D.", text: "Got the black pair. Material quality is premium, fits true to size. Way better than what the price suggests.", rating: 5, img: reviewImg2 },
  { name: "Sofia K.", text: "The pink ones are gorgeous in person. Everyone asks me where I got them. Absolutely worth it.", rating: 5, img: reviewImg3 },
  { name: "James T.", text: "Grey colorway is clean af. Goes with literally everything. The grip on wet surfaces is also crazy good.", rating: 5, img: reviewImg4 },
  { name: "Aisha N.", text: "Bought these as a gift and ended up getting a pair for myself too. The quality surprised me honestly.", rating: 4 },
  { name: "Carlos V.", text: "Own both black and grey. After 3 months of daily use they still look brand new. Solid construction.", rating: 5 },
];

/* ── Gallery images ── */
const galleryImages = [reviewImg1, reviewImg3, grey1, blackLifestyle, reviewImg4, galleryG1, greyInbox, reviewImg2, black1, galleryG10, greyDetail];

/* ── Page ── */
const NikeMind002Page = () => {
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);
  const addItem = useCartStore((s) => s.addItem);
  const getCheckoutUrl = useCartStore((s) => s.getCheckoutUrl);
  const currency = useLiveCurrency();
  const isEuro = currency === 'EUR';
  const fmt = (usd: number) => formatPrice(usd, currency);
  const discount = Math.round(((mnd002Products[0].compareAt - mnd002Products[0].price) / mnd002Products[0].compareAt) * 100);

  const handleAddToCart = async (idx: number) => {
    const variantId = selectedVariants[idx];
    if (!variantId) return;
    const product = mnd002Products[idx];
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return;
    setLoadingIdx(idx);
    await addItem({
      product: mnd002ToShopifyFormat(product),
      variantId: `gid://shopify/ProductVariant/${variantId}`,
      variantTitle: variant.title,
      price: { amount: String(product.price), currencyCode: isEuro ? "EUR" : "USD" },
      quantity: 1,
      selectedOptions: [{ name: "Size", value: variant.title }],
      isExternalProduct: true,
    });
    // toast removed: ("Added to cart", { description: `${product.title} — ${variant.title}`, position: "top-center" });
    setLoadingIdx(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />

      <main>
        {/* ═══ HERO — Full-bleed editorial ═══ */}
        <section className="relative h-[28vh] min-h-[200px] max-h-[300px] overflow-hidden bg-black">
          <img src={greyDetail} alt="Mind 002 Detail" className="absolute inset-0 w-full h-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 px-5 sm:px-8 lg:px-12 pb-10 sm:pb-14 max-w-[1320px] mx-auto">
            <span className="inline-block text-orange-400 text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-[0.35em] mb-3">
              002 Collection — Limited Drop
            </span>
            <h1 className="text-white text-[2.8rem] sm:text-6xl lg:text-[4.5rem] font-extrabold tracking-tighter leading-[0.9] mb-3">
              MIND<br />002
            </h1>
            <p className="text-white/45 text-sm sm:text-base max-w-sm leading-relaxed mb-6 font-light">
              Redefining streetwear comfort. Orange-Dot traction. Premium build. Three distinct colorways.
            </p>
            <a href="#collection" className="bg-white text-black font-bold text-xs sm:text-sm uppercase tracking-[0.15em] px-7 py-3.5 hover:bg-white/90 transition-colors">
              Shop Now
            </a>
          </div>
        </section>

        {/* ═══ MARQUEE TRUST ═══ */}
        <div className="bg-zinc-950 border-y border-white/[0.06] overflow-hidden">
          <div className="flex animate-marquee whitespace-nowrap py-3">
            {Array.from({ length: 3 }).map((_, rep) => (
              <div key={rep} className="flex items-center gap-8 mx-8 text-[10px] uppercase tracking-[0.3em] text-white/35 font-medium">
                <span><FreeLocalShipping /></span>
                <span className="text-orange-500">●</span>
                <span>30-Day Returns</span>
                <span className="text-orange-500">●</span>
                <span>Authentic Guarantee</span>
                <span className="text-orange-500">●</span>
                <span>Premium Materials</span>
                <span className="text-orange-500">●</span>
                <span>Express Delivery</span>
                <span className="text-orange-500">●</span>
              </div>
            ))}
          </div>
        </div>

        {/* ═══ COLLECTION GRID ═══ */}
        <section id="collection" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-14 lg:py-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Mind 002</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">The Collection</h2>
            </div>
            <span className="text-[11px] text-muted-foreground">{mnd002Products.length} colorways</span>
          </div>

          <div className="grid md:grid-cols-3 gap-4 sm:gap-5">
            {mnd002Products.map((product, idx) => (
              <div key={idx} className="group flex flex-col">
                <div className="relative aspect-[4/5] bg-zinc-100 dark:bg-zinc-900 overflow-hidden mb-4">
                  <ImageCarousel images={product.images} title={product.title} />
                  <div className="absolute top-3 left-3 flex gap-1.5 z-20">
                    <span className="bg-black text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
                      -{discount}%
                    </span>
                  </div>
                </div>

                <div className="flex flex-col flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-base sm:text-lg font-bold tracking-tight">Nike Mind 002 — {product.colorName}</h3>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-[11px] font-semibold">4.9</span>
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2 mb-4">
                    <span className="text-lg font-extrabold">{fmt(product.price)}</span>
                    <span className="text-sm text-muted-foreground line-through">{fmt(product.compareAt)}</span>
                  </div>

                  <div className="mt-auto space-y-2.5">
                    <div className="relative">
                      <select
                        value={selectedVariants[idx] || ""}
                        onChange={(e) => setSelectedVariants(prev => ({ ...prev, [idx]: Number(e.target.value) }))}
                        className="w-full h-11 border border-border bg-background px-3 pr-10 text-[13px] font-semibold appearance-none cursor-pointer focus:outline-none focus:border-foreground transition-colors"
                      >
                        <option value="" disabled>Select Size</option>
                        {product.variants.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
                      </select>
                      <div className="absolute right-3 top-1/2 -translate-y-[65%] w-2 h-2 border-r-[1.5px] border-b-[1.5px] border-foreground/50 rotate-45 pointer-events-none" />
                    </div>
                    <ProductPurchaseButton showBenefits
                      onClick={() => handleAddToCart(idx)}
                      disabled={!selectedVariants[idx] || loadingIdx === idx}
                      className=" w-full h-11 font-bold text-[13px] uppercase tracking-[0.12em] transition-all hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {loadingIdx === idx ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add To Cart"}
                    </ProductPurchaseButton>
                    <LowStockBadge seed1={idx + 10} seed2={selectedVariants[idx] || product.variants[0].id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══ EDITORIAL SPLIT — Lifestyle ═══ */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pb-6">
          <div className="grid lg:grid-cols-2 gap-1">
            <div className="relative aspect-[3/4] lg:aspect-auto overflow-hidden bg-zinc-100 dark:bg-zinc-900">
              <img src={blackLifestyle} alt="Mind 002 Black on feet" className="w-full h-full object-cover" loading="lazy" />
            </div>
            <div className="bg-zinc-950 text-white flex flex-col justify-center px-8 sm:px-12 py-12 lg:py-0">
              <span className="text-orange-400 text-[10px] font-mono uppercase tracking-[0.35em] mb-4">Built Different</span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight mb-4">
                Street-Ready.<br />All Day Comfort.
              </h2>
              <p className="text-white/40 text-sm leading-relaxed mb-8 max-w-sm">
                The Mind 002 was designed for the streets — not the track. Featuring our proprietary Orange-Dot traction system for grip on any urban surface, wrapped in a premium upper that only gets better with wear.
              </p>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <p className="text-2xl font-extrabold">285g</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-wide mt-0.5">Weight</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold">42%</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-wide mt-0.5">Energy Return</p>
                </div>
                <div>
                  <p className="text-2xl font-extrabold">1K+</p>
                  <p className="text-[10px] text-white/30 uppercase tracking-wide mt-0.5">Miles Rated</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ FEATURES ROW ═══ */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: Truck, label: "Free Shipping", desc: "Express delivery in your country" },
              { icon: RotateCcw, label: "30-Day Returns", desc: "No questions asked" },
              { icon: ShieldCheck, label: "100% Authentic", desc: "Genuine guarantee" },
              { icon: Star, label: "4.9★ Rating", desc: "4,800+ happy customers" },
            ].map((f, i) => (
              <div key={i} className="border border-border p-5 flex flex-col items-start gap-3">
                <f.icon className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm font-bold">{f.label}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ═══ REVIEWS ═══ */}
        <section className="border-t border-border">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-14 lg:py-20">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Reviews</span>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">What People Say</h2>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}</div>
                <span className="text-xs font-bold">4.9</span>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {reviews.map((r, i) => (
                <div key={i} className="border border-border overflow-hidden">
                  {"img" in r && r.img && (
                    <img src={r.img} alt={`${r.name} review`} className="w-full h-48 object-cover" loading="lazy" />
                  )}
                  <div className="p-5">
                    <div className="flex gap-0.5 mb-3">{Array.from({ length: r.rating }).map((_, j) => <Star key={j} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}</div>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{r.text}"</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold">{r.name}</span>
                      <span className="flex items-center gap-1 text-[10px] text-green-600 font-semibold"><Check className="w-3 h-3" /> Verified</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ COMMUNITY GALLERY ═══ */}
        <section className="py-14 lg:py-20 overflow-hidden">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 mb-8">
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-muted-foreground">Community</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">Join The Mind 002 Movement</h2>
          </div>
          <div className="relative w-full overflow-hidden">
            <div className="flex gap-3 animate-marquee w-max">
              {[...galleryImages, ...galleryImages].map((img, i) => (
                <img key={i} src={img} alt={`Community ${i + 1}`} className="w-52 h-52 sm:w-64 sm:h-64 object-cover flex-shrink-0" loading="lazy" />
              ))}
            </div>
          </div>
        </section>

        {/* ═══ FINAL CTA ═══ */}
        <section className="bg-zinc-950 text-white">
          <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24 text-center">
            <span className="text-orange-400 text-[10px] font-mono uppercase tracking-[0.35em]">Limited Stock</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-3 mb-4">Get Yours Before They're Gone</h2>
            <p className="text-white/35 text-sm max-w-md mx-auto mb-8">
              The Mind 002 collection is a limited drop. Once they're sold out, they're gone.
            </p>
            <a href="#collection" className="inline-flex items-center gap-2 bg-white text-black font-bold text-xs uppercase tracking-[0.15em] px-10 py-4 hover:bg-white/90 transition-colors">
              Shop The Collection <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NikeMind002Page;
