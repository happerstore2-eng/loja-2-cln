import { useState } from "react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";
import { externalProducts, externalProductToShopifyFormat } from "@/data/externalProducts";
import { MindSizeGuide } from "@/components/mind/MindSizeGuide";
import { MindBenefits } from "@/components/mind/MindBenefits";
import { MindInfoSection } from "@/components/mind/MindInfoSection";
import { MindReviews } from "@/components/mind/MindReviews";
import { MindGallery } from "@/components/mind/MindGallery";

const NikeMindPage = () => {
  const [activeColor, setActiveColor] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);

  const addItem = useCartStore((s) => s.addItem);

  const dotColors = ["#111", "#d62828", "#e5e5e5"];

  const handleAddToCart = async (productIdx: number) => {
    const variantId = selectedVariants[productIdx];
    if (!variantId) return;
    const product = externalProducts[productIdx];
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return;

    const shopifyFormat = externalProductToShopifyFormat(product);
    setLoadingIdx(productIdx);
    await addItem({
      product: shopifyFormat,
      variantId: `external-${variantId}`,
      variantTitle: variant.title,
      price: { amount: String(product.price), currencyCode: "USD" },
      quantity: 1,
      selectedOptions: [{ name: "Size", value: variant.title }],
      externalStore: product.externalStore,
      externalVariantNumericId: variantId,
    });
    toast.success("Added to cart", { description: `${product.title} — ${variant.title}`, position: "top-center" });
    setLoadingIdx(null);
  };

  const discount = Math.round(((externalProducts[0].compareAt - externalProducts[0].price) / externalProducts[0].compareAt) * 100);

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="container mx-auto px-4 lg:px-8">
        {/* Banner */}
        <div className="w-full max-w-[1000px] mx-auto rounded-2xl overflow-hidden mt-8 mb-6">
          <img
            src="https://i.pinimg.com/1200x/e2/47/88/e24788d42e4eff0fdf6503a44f2b851c.jpg"
            alt="Nike Mind 001 Collection Banner"
            className="w-full h-auto block"
          />
        </div>

        {/* Hero */}
        <div className="text-center pt-6 lg:pt-12 mb-6">
          <span className="inline-flex items-center gap-2 bg-secondary text-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-4">
            🔥 Collection
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight">
            Choose Your Nike Mind 001
          </h1>
        </div>

        {/* Color selector */}
        <div className="flex items-center justify-center gap-4 mb-4">
          {externalProducts.map((p, i) => (
            <button
              key={i}
              onClick={() => setActiveColor(i)}
              className={`w-7 h-7 rounded-full transition-all ${
                activeColor === i ? "ring-2 ring-foreground ring-offset-2 scale-110" : "hover:scale-105"
              }`}
              style={{
                background: dotColors[i],
                border: dotColors[i] === "#e5e5e5" ? "2px solid hsl(var(--border))" : "none",
              }}
              aria-label={p.title}
            />
          ))}
        </div>

        {/* Size guide */}
        <div className="flex justify-center mb-8">
          <MindSizeGuide />
        </div>

        {/* Products grid */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {externalProducts.map((product, idx) => (
            <div
              key={idx}
              className={`bg-card rounded-3xl overflow-hidden shadow-sm border border-border transition-all duration-300 flex flex-col ${
                activeColor === idx ? "ring-2 ring-foreground" : ""
              }`}
            >
              <div className="relative aspect-square bg-secondary overflow-hidden">
                <img
                  src={product.images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 bg-foreground text-background text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                  {discount}% OFF
                </span>
              </div>

              <div className="p-5 flex flex-col flex-1 gap-3">
                <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  <span>5.0 (1,400+ Reviews)</span>
                </div>
                <h3 className="text-xl font-bold">{product.title.replace("Sneaker MND-001 ", "")}</h3>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-extrabold">${product.price}.00</span>
                  <span className="text-base text-muted-foreground line-through">${product.compareAt}.00</span>
                </div>

                <div className="mt-auto space-y-3 pt-3">
                  <div>
                    <label className="text-xs font-bold tracking-wide block mb-2">Choose your size</label>
                    <select
                      value={selectedVariants[idx] || ""}
                      onChange={(e) =>
                        setSelectedVariants((prev) => ({ ...prev, [idx]: Number(e.target.value) }))
                      }
                      className="w-full h-12 rounded-xl border border-border bg-background px-4 text-sm font-semibold appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-foreground"
                    >
                      <option value="" disabled>Select size</option>
                      {product.variants.map((v) => (
                        <option key={v.id} value={v.id}>{v.title}</option>
                      ))}
                    </select>
                  </div>
                  <button
                    onClick={() => handleAddToCart(idx)}
                    disabled={!selectedVariants[idx] || loadingIdx === idx}
                    className="w-full h-12 rounded-xl bg-foreground text-background font-bold text-sm tracking-wide transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
                  >
                    {loadingIdx === idx ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Add To Cart"
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Benefits - after products */}
        <MindBenefits />

        {/* Info section */}
        <MindInfoSection />

        {/* Reviews */}
        <MindReviews />
      </main>

      {/* Gallery (full width) */}
      <MindGallery />

      <Footer />
    </div>
  );
};

export default NikeMindPage;
