import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState } from "react";
import { Link } from "react-router-dom";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { MindHeader } from "@/components/mind/MindHeader";
import { Footer } from "@/components/Footer";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { externalProducts, externalProductToShopifyFormat } from "@/data/externalProducts";
import { MindSizeGuide } from "@/components/mind/MindSizeGuide";
import { MindBenefits } from "@/components/mind/MindBenefits";
import { MindInfoSection } from "@/components/mind/MindInfoSection";
import { MindReviews } from "@/components/mind/MindReviews";
import { MindGallery } from "@/components/mind/MindGallery";

import { MindLookbook } from "@/components/mind/MindLookbook";
import { MindFAQ } from "@/components/mind/MindFAQ";
import { MindNewsletter } from "@/components/mind/MindNewsletter";
import { LowStockBadge } from "@/components/LowStockBadge";

const ProductImageCarousel = ({ images, title }: { images: string[]; title: string }) => {
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent((c) => (c === 0 ? images.length - 1 : c - 1));
  const next = () => setCurrent((c) => (c === images.length - 1 ? 0 : c + 1));

  return (
    <div className="relative w-full h-full group">
      <div className="w-full h-full overflow-hidden">
        <div
          className="flex h-full transition-transform duration-350 ease-out"
          style={{ transform: `translateX(-${current * 100}%)` }}
        >
          {images.map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`${title} - ${i + 1}`}
              className="w-full h-full object-cover flex-shrink-0"
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>
      </div>

      {/* Nav buttons */}
      <button
        onClick={prev}
        className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-foreground/90"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={next}
        className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-foreground/75 text-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-foreground/90"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 bg-background/75 backdrop-blur-sm rounded-full px-2.5 py-1.5 z-10">
        {images.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              current === i ? "bg-foreground scale-110" : "bg-foreground/25"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

const NikeMindPage = () => {
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});
  // selectedVariants stores the VARIANT INDEX (not id) so half-sizes that share an id with whole sizes keep distinct titles.
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);

  const addItem = useCartStore((s) => s.addItem);

  const reviewCounts = ["(+892 Reviews)", "(+1,472 Reviews)", "(+2,583 Reviews)", "(+3,445 Reviews)", "(+612 Reviews)", "(+1,108 Reviews)"];
  const ratings = ["5.0", "5.0", "4.9", "4.9", "5.0", "4.9"];

  const handleAddToCart = async (productIdx: number) => {
    const product = externalProducts[productIdx];
    const variantIdx = selectedVariants[productIdx] ?? 0;
    const variant = product.variants[variantIdx];
    if (!variant) return;
    const variantId = variant.id;


    const shopifyFormat = externalProductToShopifyFormat(product);
    setLoadingIdx(productIdx);
    const normalizedSize = variant.title.replace(/^US\s*/i, '').trim();
    await addItem({
      product: shopifyFormat,
      variantId: `gid://shopify/ProductVariant/${variantId}::${normalizedSize}`,
      variantTitle: normalizedSize,
      price: { amount: String(product.price), currencyCode: "USD" },
      quantity: 1,
      selectedOptions: [{ name: "Size", value: normalizedSize }],
      isExternalProduct: true,
    });
    
    setLoadingIdx(null);
  };

  const computeDiscount = (p: typeof externalProducts[number]) =>
    Math.round(((p.compareAt - p.price) / p.compareAt) * 100);

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <MindHeader />
      <main className="max-w-[1280px] mx-auto px-3 sm:px-4 lg:px-8 pt-5 sm:pt-8">
        {/* Section heading */}
        <div className="flex flex-col items-center text-center gap-2.5 sm:gap-4 mb-4 sm:mb-6">
          <span className="inline-flex items-center gap-1.5 sm:gap-2 bg-secondary text-foreground text-[10px] sm:text-xs font-bold uppercase tracking-wider px-3 py-1 sm:px-4 sm:py-2 rounded-full">
            🔥 The Collection
          </span>
          <h2 className="font-display text-xl sm:text-4xl lg:text-5xl tracking-tight font-extrabold">
            Choose Your Mind 001
          </h2>
        </div>

        {/* Size guide button */}
        <div id="sizes" className="flex justify-center mb-5 sm:mb-10 scroll-mt-24">
          <MindSizeGuide />
        </div>

        {/* Products grid */}
        <div id="shop" className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 max-w-5xl mx-auto scroll-mt-24">
          {externalProducts.map((product, idx) => (
            <div
              key={idx}
              id={product.handle}
              className="bg-card rounded-2xl sm:rounded-3xl overflow-hidden border border-border transition-all duration-300 flex flex-col shadow-[0_18px_50px_rgba(0,0,0,0.05)] scroll-mt-24"
            >
              {/* Image carousel */}
              <div className="relative aspect-square bg-secondary overflow-hidden">
                <ProductImageCarousel images={product.images} title={product.title} />
                <span className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-foreground text-background text-[10px] sm:text-[13px] font-bold px-2 py-1 sm:px-3.5 sm:py-2 rounded-full shadow-lg z-20">
                  {computeDiscount(product)}% OFF
                </span>
                {product.badge && (
                  <span className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-sale text-sale-foreground text-[9px] sm:text-[11px] font-extrabold uppercase tracking-wider px-2 py-0.5 sm:px-3 sm:py-1.5 rounded-full shadow-lg z-20 animate-pulse">
                    {product.badge}
                  </span>
                )}
              </div>

              {/* Card body */}
              <div className="p-2.5 sm:p-5 flex flex-col flex-1 gap-1.5 sm:gap-3">
                <a href="#reviews" className="flex items-center gap-1 sm:gap-1.5 text-muted-foreground text-[10px] sm:text-sm font-medium hover:text-foreground transition-colors cursor-pointer w-fit">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" className="text-amber-500 sm:w-[13px] sm:h-[13px]"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  <span className="underline-offset-2 hover:underline">{ratings[idx]} {reviewCounts[idx]}</span>
                </a>
                <Link to={`/nike-mind-001/product/${product.handle}`} className="hover:underline underline-offset-4">
                  <h3 className="text-[13px] sm:text-[22px] font-extrabold leading-tight">{product.title.replace("Sneaker MND-001 ", "")}</h3>
                </Link>
                <div className="flex flex-wrap items-baseline gap-x-1.5 sm:gap-x-2 gap-y-0.5">
                  <span className="text-[17px] sm:text-[28px] font-extrabold leading-none">${product.price}.00</span>
                  <span className="text-[11px] sm:text-[17px] text-muted-foreground line-through font-medium">${product.compareAt}.00</span>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-[11px] font-bold bg-sale/10 text-sale rounded-full px-3 py-1.5 w-fit">
                  🎁 Bundle & save up to 30%
                </div>

                <div className="mt-auto space-y-2 sm:space-y-3 pt-2 sm:pt-3">
                  <div>
                    <label className="text-[11px] sm:text-[13px] font-bold tracking-wide block mb-1.5 sm:mb-2">Choose your size</label>
                    <div className="relative">
                      <select
                        value={selectedVariants[idx] ?? ""}
                        onChange={(e) =>
                          setSelectedVariants((prev) => ({ ...prev, [idx]: Number(e.target.value) }))
                        }
                        className="w-full h-[40px] sm:h-[52px] rounded-xl sm:rounded-2xl border border-border bg-background px-3 pr-9 sm:px-4 sm:pr-12 text-[12px] sm:text-[15px] font-bold appearance-none cursor-pointer focus:outline-none focus:border-foreground transition-all"
                      >
                        <option value="" disabled>Select size</option>
                        {product.variants.map((v, vi) => (
                          <option key={vi} value={vi}>{v.title}</option>
                        ))}
                      </select>
                      <div className="absolute right-3 sm:right-4 top-1/2 -translate-y-[65%] w-2 h-2 sm:w-2.5 sm:h-2.5 border-r-2 border-b-2 border-foreground rotate-45 pointer-events-none" />
                    </div>
                  </div>
                  <ProductPurchaseButton showBenefits
                    onClick={() => handleAddToCart(idx)}
                    disabled={loadingIdx === idx}
                    className=" w-full h-[40px] sm:h-[52px] rounded-xl sm:rounded-2xl font-bold text-[12px] sm:text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] disabled:opacity-65 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(0,0,0,0.12)] sm:shadow-[0_16px_35px_rgba(0,0,0,0.16)]"
                  >
                    {loadingIdx === idx ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Add To Cart"
                    )}
                  </ProductPurchaseButton>
                  <LowStockBadge productKey={product.handle} />
                  <Link
                    to={`/nike-mind-001/product/${product.handle}`}
                    className="block w-full text-center h-[36px] leading-[36px] sm:h-[44px] sm:leading-[44px] rounded-xl sm:rounded-2xl border-2 border-border font-bold text-[11px] sm:text-[13px] hover:border-foreground transition-all"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Promotional value prop */}
        <div className="max-w-5xl mx-auto mt-16 mb-10">
          <div className="bg-card rounded-3xl border border-border p-8 sm:p-10 text-center">
            <h3 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight mb-1">Mind 001.</h3>
            <p className="text-muted-foreground text-lg sm:text-xl font-medium mb-4">Built to walk on clouds.</p>
            <p className="text-foreground/80 text-[15px] max-w-xl mx-auto mb-8">
              The sneaker engineered for all-day comfort. Sculpted EVA midsole, signature massage nodes, four iconic colorways.
            </p>

            <a
              href="#shop"
              className="inline-flex items-center justify-center h-[52px] px-8 rounded-full bg-foreground text-background font-bold text-[15px] tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_rgba(0,0,0,0.2)] shadow-[0_16px_35px_rgba(0,0,0,0.16)] mb-8"
            >
              Shop the Collection
            </a>

            <a href="#reviews" className="bg-[#049006] text-white hover:bg-[#037504] inline-flex items-center gap-2 text-sm font-bold px-4 py-2 rounded-full mb-10 transition-colors cursor-pointer">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              <span>4.9 · 8,392 reviews</span>
            </a>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                </div>
                <div>
                  <p className="text-sm font-extrabold">Free shipping</p>
                  <p className="text-xs text-muted-foreground font-medium">On orders over $75</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                </div>
                <div>
                  <p className="text-sm font-extrabold">30-day returns</p>
                  <p className="text-xs text-muted-foreground font-medium">Risk-free trial</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </div>
                <div>
                  <p className="text-sm font-extrabold">Secure checkout</p>
                  <p className="text-xs text-muted-foreground font-medium">256-bit encryption</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                </div>
                <div>
                  <p className="text-sm font-extrabold">Top rated</p>
                  <p className="text-xs text-muted-foreground font-medium">4.9 / 5 by buyers</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <MindBenefits />

        {/* Lookbook */}
        <MindLookbook />

        {/* Info section */}
        <MindInfoSection />

        {/* Reviews */}
        <div id="reviews" className="scroll-mt-24"><MindReviews /></div>

        {/* FAQ */}
        <MindFAQ />

        {/* Newsletter */}
        <MindNewsletter />
      </main>

      {/* Gallery */}
      <MindGallery />

      <Footer />
    </div>
  );
};

export default NikeMindPage;
