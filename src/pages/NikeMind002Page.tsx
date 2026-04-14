import { useState } from "react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader2, ChevronLeft, ChevronRight, Star, Shield, Award, Gem, Truck, Check, ShieldCheck, Clock, Zap } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { mnd002Products, mnd002ToShopifyFormat } from "@/data/externalProductsMnd002";
import { LowStockBadge } from "@/components/LowStockBadge";
import soleDetail from "@/assets/mnd002/sole-detail.png";

/* ── Image Carousel ── */
const ProductImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [current, setCurrent] = useState(0);
  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div className="flex h-full transition-transform duration-350 ease-out" style={{ transform: `translateX(-${current * 100}%)` }}>
          {images.map((img, i) => (
            <img key={i} src={img} alt={`${title} - ${i + 1}`} className="w-full h-full object-cover flex-shrink-0" loading={i === 0 ? "eager" : "lazy"} />
          ))}
        </div>
      </div>
      <button onClick={() => setCurrent(c => (c === 0 ? images.length - 1 : c - 1))} className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"><ChevronLeft className="w-4 h-4" /></button>
      <button onClick={() => setCurrent(c => (c === images.length - 1 ? 0 : c + 1))} className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"><ChevronRight className="w-4 h-4" /></button>
      {images.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-background/75 backdrop-blur-sm rounded-full px-2.5 py-1.5 z-10">
          {images.map((_, i) => <button key={i} onClick={() => setCurrent(i)} className={`w-2 h-2 rounded-full transition-all ${current === i ? "bg-foreground scale-110" : "bg-foreground/25"}`} />)}
        </div>
      )}
    </div>
  );
};

/* ── Star Row ── */
const StarRow = ({ rating, count }: { rating: string; count: string }) => (
  <div className="flex items-center gap-2">
    <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
    <span className="text-sm font-semibold">{rating}</span>
    <span className="text-xs text-muted-foreground">({count})</span>
  </div>
);

/* ── Benefits ── */
const benefits = [
  { icon: Gem, label: "Premium Materials" },
  { icon: Shield, label: "Authentic Guaranteed" },
  { icon: Award, label: "Top Quality" },
  { icon: Truck, label: "Free Shipping" },
];

/* ── Reviews ── */
const reviews = [
  { name: "Rachel M.", text: "The 002 is a massive upgrade. The orange-dot outsole grips everything, and the silhouette is incredibly sleek. Already my daily wear.", rating: 5, verified: true },
  { name: "Marcus D.", text: "Way better than what I expected at this price point. The materials feel premium and the comfort is on another level. Ordering the black pair next.", rating: 5, verified: true },
  { name: "Sofia K.", text: "Got the pink ones and I'm obsessed. They look even better in person. So many compliments on every outing.", rating: 5, verified: true },
  { name: "James T.", text: "The grey colorway is perfection. Clean, versatile, and incredibly comfortable. The cushioning system rivals shoes twice the price.", rating: 5, verified: true },
  { name: "Aisha N.", text: "I was hesitant buying sneakers online but these exceeded expectations. The build quality is exceptional and they fit true to size.", rating: 4, verified: true },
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
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 overflow-hidden">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-10 lg:py-16">
            <div className="grid lg:grid-cols-2 gap-8 items-center">
              <div className="text-white space-y-4">
                <span className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white text-[11px] font-bold uppercase tracking-[0.2em] px-4 py-2 rounded-full">
                  🔥 New Drop — {discount}% OFF
                </span>
                <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight font-extrabold leading-[0.95]">
                  NIKE MIND 002
                </h1>
                <p className="text-white/60 text-sm lg:text-base max-w-md leading-relaxed">
                  Next-generation comfort meets iconic design. Featuring the revolutionary orange-dot traction system for unmatched grip and style.
                </p>
                <div className="flex items-baseline gap-3 pt-2">
                  <span className="text-3xl font-extrabold">${mnd002Products[0].price}.00</span>
                  <span className="text-lg text-white/40 line-through">${mnd002Products[0].compareAt}.00</span>
                  <span className="bg-red-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">{discount}% OFF</span>
                </div>
                <a href="#products" className="inline-flex items-center gap-2 bg-white text-black font-bold text-sm px-8 py-3.5 rounded-full hover:bg-white/90 transition-colors mt-2">
                  <Zap className="w-4 h-4" /> Shop Now
                </a>
              </div>
              <div className="relative aspect-square max-w-[480px] mx-auto lg:ml-auto">
                <img src={soleDetail} alt="Nike Mind 002 — Signature Orange-Dot Outsole" className="w-full h-full object-contain drop-shadow-2xl" />
              </div>
            </div>
          </div>
        </div>

        {/* Trust bar */}
        <div className="border-b border-border">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-4">
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
              {benefits.map((b, i) => (
                <div key={i} className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-secondary border border-border text-xs font-semibold tracking-wide">
                  <b.icon className="w-4 h-4 text-muted-foreground" />
                  <span>{b.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Products */}
        <div id="products" className="max-w-[1280px] mx-auto px-4 lg:px-8 py-10 lg:py-14">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">Choose Your Mind 002</h2>
            <p className="text-muted-foreground text-sm mt-2">3 colorways. Limited stock. Free shipping worldwide.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 max-w-5xl mx-auto">
            {mnd002Products.map((product, idx) => (
              <div key={idx} className="bg-card rounded-3xl overflow-hidden border border-border transition-all duration-300 flex flex-col shadow-[0_18px_50px_rgba(0,0,0,0.05)]">
                <div className="relative aspect-square bg-secondary overflow-hidden">
                  <ProductImageCarousel images={product.images} title={product.title} />
                  <span className="absolute top-4 left-4 bg-foreground text-background text-[13px] font-bold px-3.5 py-2 rounded-full shadow-lg z-20">{discount}% OFF</span>
                </div>
                <div className="p-5 flex flex-col flex-1 gap-3">
                  <StarRow rating="4.9" count={`${1200 + idx * 400}+ Reviews`} />
                  <h3 className="text-[22px] font-extrabold leading-tight">{product.colorName}</h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[28px] font-extrabold leading-none">${product.price}.00</span>
                    <span className="text-[17px] text-muted-foreground line-through font-medium">${product.compareAt}.00</span>
                  </div>
                  <div className="mt-auto space-y-3 pt-3">
                    <div>
                      <label className="text-[13px] font-bold tracking-wide block mb-2">Choose your size</label>
                      <div className="relative">
                        <select
                          value={selectedVariants[idx] || ""}
                          onChange={(e) => setSelectedVariants(prev => ({ ...prev, [idx]: Number(e.target.value) }))}
                          className="w-full h-[52px] rounded-2xl border border-border bg-background px-4 pr-12 text-[15px] font-bold appearance-none cursor-pointer focus:outline-none focus:border-foreground transition-all"
                        >
                          <option value="" disabled>Select size</option>
                          {product.variants.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-[65%] w-2.5 h-2.5 border-r-2 border-b-2 border-foreground rotate-45 pointer-events-none" />
                      </div>
                    </div>
                    <button
                      onClick={() => handleAddToCart(idx)}
                      disabled={!selectedVariants[idx] || loadingIdx === idx}
                      className="w-full h-[52px] rounded-2xl bg-foreground text-background font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_16px_35px_rgba(0,0,0,0.16)]"
                    >
                      {loadingIdx === idx ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add To Cart"}
                    </button>
                    <LowStockBadge seed1={idx + 10} seed2={selectedVariants[idx] || product.variants[0].id} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Feature — Orange-Dot Outsole */}
        <div className="bg-zinc-900 text-white">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-14 lg:py-20">
            <div className="grid lg:grid-cols-2 gap-10 items-center">
              <div className="order-2 lg:order-1">
                <span className="text-orange-400 text-[11px] font-bold uppercase tracking-[0.2em]">Signature Technology</span>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mt-2 mb-4">Orange-Dot Traction System</h2>
                <p className="text-white/60 text-sm leading-relaxed mb-6">
                  Engineered with strategically placed high-grip pods, the Mind 002's outsole delivers exceptional traction on any surface. Each orange dot is individually tuned for maximum ground contact and energy return.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Multi-Surface Grip", desc: "Optimized for urban & trail" },
                    { label: "Energy Return", desc: "Responsive cushioning system" },
                    { label: "Durable Build", desc: "Engineered to last 1000+ miles" },
                    { label: "Lightweight", desc: "Featherlight at just 285g" },
                  ].map((f, i) => (
                    <div key={i} className="bg-white/5 rounded-2xl p-4">
                      <p className="text-sm font-bold">{f.label}</p>
                      <p className="text-[11px] text-white/50 mt-0.5">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="order-1 lg:order-2 flex justify-center">
                <img src={soleDetail} alt="Orange-Dot Outsole Technology" className="max-w-[400px] w-full drop-shadow-[0_20px_60px_rgba(249,115,22,0.25)]" />
              </div>
            </div>
          </div>
        </div>

        {/* Comparison */}
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-14 lg:py-20">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-center tracking-tight mb-10">Why Mind 002?</h2>
          <div className="max-w-3xl mx-auto">
            <div className="grid grid-cols-3 text-center text-xs font-bold border-b border-border pb-3 mb-1">
              <span></span>
              <span className="text-foreground">Mind 002</span>
              <span className="text-muted-foreground">Competitors</span>
            </div>
            {[
              { feat: "Price", us: "$149", them: "$250–$400" },
              { feat: "Orange-Dot Traction", us: "✓", them: "✗" },
              { feat: "Premium Materials", us: "✓", them: "✓" },
              { feat: "Free Shipping", us: "✓", them: "Varies" },
              { feat: "30-Day Guarantee", us: "✓", them: "Varies" },
              { feat: "Weight", us: "285g", them: "310–380g" },
            ].map((row, i) => (
              <div key={i} className={`grid grid-cols-3 text-center text-sm py-3 ${i % 2 === 0 ? "bg-secondary/50" : ""} rounded-lg`}>
                <span className="font-semibold text-left pl-4">{row.feat}</span>
                <span className="font-bold text-green-600">{row.us}</span>
                <span className="text-muted-foreground">{row.them}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews */}
        <div className="bg-secondary/30 border-y border-border">
          <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-14">
            <div className="text-center mb-8">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">What Customers Say</h2>
              <div className="flex items-center justify-center gap-2 mt-2">
                <div className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}</div>
                <span className="text-sm font-semibold">4.9</span>
                <span className="text-xs text-muted-foreground">(4,800+ Reviews)</span>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {reviews.map((r, i) => (
                <div key={i} className="bg-card rounded-2xl p-5 border border-border shadow-sm">
                  <div className="flex gap-0.5 mb-2">{Array.from({ length: r.rating }).map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />)}</div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">"{r.text}"</p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{r.name}</span>
                    {r.verified && <span className="flex items-center gap-0.5 text-[10px] text-green-600 font-semibold"><Check className="w-3 h-3" /> Verified</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Final CTA */}
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-14 lg:py-20 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">Don't Miss Out</h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">Limited stock available. Get the Mind 002 at {discount}% off before they're gone.</p>
          <a href="#products" className="inline-flex items-center gap-2 bg-foreground text-background font-bold text-sm px-8 py-3.5 rounded-full hover:opacity-90 transition-opacity">
            <Zap className="w-4 h-4" /> Shop Now — ${mnd002Products[0].price}.00
          </a>
          <div className="flex items-center justify-center gap-4 mt-5 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Authentic</span>
            <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Free Shipping</span>
            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> 30-Day Guarantee</span>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NikeMind002Page;
