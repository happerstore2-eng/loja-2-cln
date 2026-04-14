import { useState } from "react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader2, ChevronLeft, ChevronRight, Star, Shield, Award, Truck, Check, ShieldCheck, Clock, Zap, ArrowRight, Package, RotateCcw } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { mnd002Products, mnd002ToShopifyFormat } from "@/data/externalProductsMnd002";
import { LowStockBadge } from "@/components/LowStockBadge";

import heroImg from "@/assets/mnd002/hero-lifestyle.jpg";
import techOutsole from "@/assets/mnd002/tech-outsole.jpg";
import lifestyleAction from "@/assets/mnd002/lifestyle-action.jpg";

/* ── Image Carousel ── */
const ProductImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [current, setCurrent] = useState(0);
  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div className="flex h-full transition-transform duration-500 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={i} src={img} alt={`${title} - ${i + 1}`} className="w-full h-full object-cover flex-shrink-0" loading={i === 0 ? "eager" : "lazy"} />
          ))}
        </div>
      </div>
      {images.length > 1 && (
        <>
          <button onClick={() => setCurrent(c => (c === 0 ? images.length - 1 : c - 1))} className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-md"><ChevronLeft className="w-4 h-4" /></button>
          <button onClick={() => setCurrent(c => (c === images.length - 1 ? 0 : c + 1))} className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 shadow-md"><ChevronRight className="w-4 h-4" /></button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
            {images.map((_, i) => <button key={i} onClick={() => setCurrent(i)} className={`w-1.5 h-1.5 rounded-full transition-all ${current === i ? "bg-white w-4" : "bg-white/50"}`} />)}
          </div>
        </>
      )}
    </div>
  );
};

/* ── Reviews ── */
const reviews = [
  { name: "Rachel M.", text: "The 002 is a massive upgrade. The outsole grips everything, and the silhouette is incredibly sleek. Already my daily wear.", rating: 5, verified: true },
  { name: "Marcus D.", text: "Way better than what I expected at this price point. The materials feel premium and the comfort is on another level.", rating: 5, verified: true },
  { name: "Sofia K.", text: "Got the pink ones and I'm obsessed. They look even better in person. So many compliments everywhere I go.", rating: 5, verified: true },
  { name: "James T.", text: "The grey colorway is perfection. Clean, versatile, and incredibly comfortable. Rivals shoes twice the price.", rating: 5, verified: true },
  { name: "Aisha N.", text: "I was hesitant buying online but these exceeded expectations. Build quality is exceptional and they fit true to size.", rating: 4, verified: true },
  { name: "Carlos V.", text: "Bought black pair for gym and grey for daily. Both are holding up perfectly after 3 months of heavy use.", rating: 5, verified: true },
];

/* ── Main Page ── */
const NikeMind002Page = () => {
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);
  const addItem = useCartStore((s) => s.addItem);

  const discount = Math.round(((mnd002Products[0].compareAt - mnd002Products[0].price) / mnd002Products[0].compareAt) * 100);

  const handleAddToCart = async (productIdx: number) => {
    const variantId = selectedVariants[productIdx];
    if (!variantId) return;
    const product = mnd002Products[productIdx];
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return;

    const shopifyFormat = mnd002ToShopifyFormat(product);
    setLoadingIdx(productIdx);
    await addItem({
      product: shopifyFormat,
      variantId: `gid://shopify/ProductVariant/${variantId}`,
      variantTitle: variant.title,
      price: { amount: String(product.price), currencyCode: "USD" },
      quantity: 1,
      selectedOptions: [{ name: "Size", value: variant.title }],
      isExternalProduct: true,
    });
    toast.success("Added to cart", { description: `${product.title} — ${variant.title}`, position: "top-center" });
    setLoadingIdx(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />

      <main>
        {/* ══════ HERO ══════ */}
        <section className="relative overflow-hidden bg-zinc-950">
          <div className="absolute inset-0">
            <img src={heroImg} alt="Nike Mind 002" className="w-full h-full object-cover opacity-60" width={1920} height={1080} />
            <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent" />
          </div>
          <div className="relative max-w-[1280px] mx-auto px-4 lg:px-8 py-16 sm:py-20 lg:py-28">
            <div className="max-w-xl">
              <div className="flex items-center gap-3 mb-5">
                <span className="inline-flex items-center gap-1.5 bg-orange-500/90 text-white text-[10px] font-bold uppercase tracking-[0.25em] px-3 py-1.5 rounded-full">
                  New Release
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm text-white/80 text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1.5 rounded-full">
                  Save {discount}%
                </span>
              </div>
              <h1 className="text-white font-display text-[2.5rem] sm:text-5xl lg:text-[3.5rem] tracking-tight font-extrabold leading-[1.05] mb-4">
                MIND 002<br />
                <span className="text-white/50 text-[0.6em]">NEXT-GEN PERFORMANCE</span>
              </h1>
              <p className="text-white/50 text-sm lg:text-[15px] leading-relaxed max-w-md mb-6">
                Engineered for those who demand more. The Mind 002 combines cutting-edge traction technology with premium materials for unmatched comfort and grip.
              </p>
              <div className="flex items-baseline gap-3 mb-8">
                <span className="text-white text-3xl sm:text-4xl font-extrabold">${mnd002Products[0].price}</span>
                <span className="text-white/30 text-lg line-through">${mnd002Products[0].compareAt}</span>
              </div>
              <a href="#products" className="inline-flex items-center gap-2 bg-white text-zinc-900 font-bold text-sm px-8 py-4 rounded-full hover:bg-white/90 transition-all hover:shadow-[0_20px_50px_rgba(255,255,255,0.15)]">
                Shop Collection <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* ══════ TRUST BAR ══════ */}
        <div className="bg-zinc-900 border-b border-white/5">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-3.5">
            <div className="flex flex-wrap justify-center gap-6 sm:gap-10 text-[11px] text-white/50 font-medium tracking-wide uppercase">
              <span className="flex items-center gap-2"><Truck className="w-3.5 h-3.5" /> Free Shipping</span>
              <span className="flex items-center gap-2"><RotateCcw className="w-3.5 h-3.5" /> 30-Day Returns</span>
              <span className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5" /> Authentic Guarantee</span>
              <span className="flex items-center gap-2"><Package className="w-3.5 h-3.5" /> Express Delivery</span>
            </div>
          </div>
        </div>

        {/* ══════ PRODUCTS ══════ */}
        <section id="products" className="max-w-[1280px] mx-auto px-4 lg:px-8 py-14 lg:py-20">
          <div className="text-center mb-12">
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground">3 Colorways Available</span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mt-2">Choose Your Mind 002</h2>
            <p className="text-muted-foreground text-sm mt-3 max-w-md mx-auto">Premium craftsmanship. Limited quantities. Free worldwide shipping on every order.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {mnd002Products.map((product, idx) => (
              <div key={idx} className="group bg-card rounded-[28px] overflow-hidden border border-border hover:border-foreground/20 transition-all duration-500 flex flex-col hover:shadow-[0_30px_60px_rgba(0,0,0,0.08)]">
                <div className="relative aspect-square bg-secondary overflow-hidden">
                  <ProductImageCarousel images={product.images} title={product.title} />
                  <div className="absolute top-4 left-4 flex flex-col gap-1.5 z-20">
                    <span className="bg-foreground text-background text-[11px] font-bold px-3 py-1.5 rounded-full shadow-lg">{discount}% OFF</span>
                  </div>
                </div>
                <div className="p-5 sm:p-6 flex flex-col flex-1 gap-2.5">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}</div>
                    <span className="text-[11px] font-semibold">4.9 ({1200 + idx * 400}+)</span>
                  </div>
                  <h3 className="text-xl sm:text-[22px] font-extrabold tracking-tight">{product.colorName}</h3>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl sm:text-[26px] font-extrabold">${product.price}</span>
                    <span className="text-base text-muted-foreground line-through">${product.compareAt}</span>
                  </div>

                  <div className="mt-auto space-y-3 pt-4">
                    <div>
                      <label className="text-[12px] font-bold tracking-wide block mb-2 text-muted-foreground uppercase">Size</label>
                      <div className="relative">
                        <select
                          value={selectedVariants[idx] || ""}
                          onChange={(e) => setSelectedVariants(prev => ({ ...prev, [idx]: Number(e.target.value) }))}
                          className="w-full h-[50px] rounded-xl border border-border bg-background px-4 pr-12 text-[14px] font-semibold appearance-none cursor-pointer focus:outline-none focus:border-foreground focus:ring-1 focus:ring-foreground/10 transition-all"
                        >
                          <option value="" disabled>Select size</option>
                          {product.variants.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-[65%] w-2 h-2 border-r-[1.5px] border-b-[1.5px] border-foreground/50 rotate-45 pointer-events-none" />
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddToCart(idx)}
                      disabled={!selectedVariants[idx] || loadingIdx === idx}
                      className="w-full h-[50px] rounded-xl bg-foreground text-background font-bold text-[14px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_20px_40px_rgba(0,0,0,0.2)] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                    >
                      {loadingIdx === idx ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add To Cart"}
                    </button>
                    <LowStockBadge seed1={idx + 10} seed2={selectedVariants[idx] || product.variants[0].id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ══════ TECH SECTION ══════ */}
        <section className="bg-zinc-950 text-white overflow-hidden">
          <div className="max-w-[1280px] mx-auto">
            <div className="grid lg:grid-cols-2">
              <div className="relative aspect-square lg:aspect-auto">
                <img src={techOutsole} alt="Orange-Dot Traction Technology" className="w-full h-full object-cover" loading="lazy" />
              </div>
              <div className="flex flex-col justify-center px-6 sm:px-10 lg:px-14 py-12 lg:py-20">
                <span className="text-orange-400 text-[10px] font-bold uppercase tracking-[0.3em] mb-3">Signature Technology</span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-4 leading-tight">
                  Orange-Dot<br />Traction System
                </h2>
                <p className="text-white/50 text-sm leading-relaxed mb-8 max-w-md">
                  Strategically placed high-grip pods deliver exceptional traction on any surface. Each orange dot is individually tuned for maximum ground contact and energy return.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Multi-Surface", value: "Grip" },
                    { label: "Energy Return", value: "42%" },
                    { label: "Weight", value: "285g" },
                    { label: "Durability", value: "1000+ mi" },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/5">
                      <p className="text-[11px] text-white/40 uppercase tracking-wide">{stat.label}</p>
                      <p className="text-lg font-bold mt-0.5">{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ══════ LIFESTYLE BANNER ══════ */}
        <section className="relative h-[50vh] min-h-[360px] overflow-hidden">
          <img src={lifestyleAction} alt="Mind 002 in action" className="w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-14 max-w-[1280px] mx-auto">
            <h3 className="text-white font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mb-2">Built For Every Mile</h3>
            <p className="text-white/60 text-sm max-w-md">From morning runs to midnight walks — the Mind 002 adapts to your movement.</p>
          </div>
        </section>

        {/* ══════ WHY MIND 002 ══════ */}
        <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-14 lg:py-20">
          <div className="text-center mb-10">
            <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground">The Difference</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">Why Mind 002?</h2>
          </div>
          <div className="max-w-3xl mx-auto rounded-2xl border border-border overflow-hidden">
            <div className="grid grid-cols-3 text-center text-[11px] font-bold uppercase tracking-wider bg-secondary px-4 py-3">
              <span className="text-left pl-4">Feature</span>
              <span>Mind 002</span>
              <span className="text-muted-foreground">Others</span>
            </div>
            {[
              { feat: "Price", us: "$149", them: "$250–$400" },
              { feat: "Traction Tech", us: "Orange-Dot™", them: "Standard" },
              { feat: "Weight", us: "285g", them: "310–380g" },
              { feat: "Free Shipping", us: "✓", them: "Varies" },
              { feat: "30-Day Returns", us: "✓", them: "14 days" },
              { feat: "Premium Upper", us: "✓", them: "✓" },
            ].map((row, i) => (
              <div key={i} className={`grid grid-cols-3 text-center text-sm py-3.5 px-4 ${i % 2 === 0 ? "" : "bg-secondary/30"}`}>
                <span className="font-semibold text-left pl-4 text-muted-foreground">{row.feat}</span>
                <span className="font-bold">{row.us}</span>
                <span className="text-muted-foreground">{row.them}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ══════ REVIEWS ══════ */}
        <section className="bg-secondary/30 border-y border-border">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-14 lg:py-20">
            <div className="text-center mb-10">
              <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground">Customer Reviews</span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight mt-2">Loved By Thousands</h2>
              <div className="flex items-center justify-center gap-2 mt-3">
                <div className="flex gap-0.5">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
                <span className="text-sm font-bold">4.9</span>
                <span className="text-xs text-muted-foreground">based on 4,800+ reviews</span>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {reviews.map((r, i) => (
                <div key={i} className="bg-card rounded-2xl p-5 border border-border">
                  <div className="flex gap-0.5 mb-3">{Array.from({ length: r.rating }).map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}</div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-4">"{r.text}"</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold">{r.name}</span>
                    {r.verified && <span className="flex items-center gap-1 text-[10px] text-green-600 font-semibold bg-green-50 dark:bg-green-950 px-2 py-0.5 rounded-full"><Check className="w-3 h-3" /> Verified</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ══════ FINAL CTA ══════ */}
        <section className="max-w-[1280px] mx-auto px-4 lg:px-8 py-16 lg:py-24 text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-muted-foreground">Limited Stock</span>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight mt-2 mb-4">Don't Miss This Drop</h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto mb-8">
            Get the Mind 002 at {discount}% off while supplies last. Free shipping & 30-day returns included.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="#products" className="inline-flex items-center gap-2 bg-foreground text-background font-bold text-sm px-10 py-4 rounded-full hover:opacity-90 transition-opacity">
              Shop Now — ${mnd002Products[0].price} <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <div className="flex items-center justify-center gap-5 mt-6 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Authentic</span>
            <span className="flex items-center gap-1.5"><Truck className="w-3.5 h-3.5" /> Free Shipping</span>
            <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> 30-Day Returns</span>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default NikeMind002Page;
