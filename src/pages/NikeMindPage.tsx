import { useState } from "react";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Loader2 } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";

const EXTERNAL_STORE_DOMAIN = "ptgbrg-4e.myshopify.com";

interface Variant {
  id: number;
  title: string;
}

interface MindProduct {
  name: string;
  color: string;
  dotColor: string;
  price: number;
  compareAt: number;
  image: string;
  variants: Variant[];
}

const products: MindProduct[] = [
  {
    name: "Sneaker MND-OO1",
    color: "Black Chrome",
    dotColor: "#111",
    price: 119,
    compareAt: 199,
    image: "https://cdn.shopify.com/s/files/1/0681/4194/0826/files/ChatGPT_Image_24_de_fev._de_2026_23_33_46.png?v=1773832426",
    variants: [
      { id: 43074570780762, title: "US 4 | UK 3" },
      { id: 43074570813530, title: "US 5 | UK 4" },
      { id: 43074570846298, title: "US 6 | UK 5" },
      { id: 43074570879066, title: "US 7 | UK 6" },
      { id: 43074570911834, title: "US 8 | UK 7" },
      { id: 43074570944602, title: "US 9 | UK 8" },
      { id: 43074570977370, title: "US 10 | UK 9" },
      { id: 43074571010138, title: "US 11 | UK 10" },
      { id: 43074571042906, title: "US 12 | UK 11" },
    ],
  },
  {
    name: "Sneaker MND-OO1",
    color: "Solar Red",
    dotColor: "#d62828",
    price: 119,
    compareAt: 199,
    image: "https://cdn.shopify.com/s/files/1/0681/4194/0826/files/ChatGPT_Image_24_de_fev._de_2026_23_34_24.png?v=1773832426",
    variants: [
      { id: 43065497092186, title: "US 4 | UK 3" },
      { id: 43065497124954, title: "US 5 | UK 4" },
      { id: 43065497157722, title: "US 6 | UK 5" },
      { id: 43065497190490, title: "US 7 | UK 6" },
      { id: 43065497223258, title: "US 8 | UK 7" },
      { id: 43065497256026, title: "US 9 | UK 8" },
      { id: 43065497288794, title: "US 10 | UK 9" },
      { id: 43065497321562, title: "US 11 | UK 10" },
      { id: 43065497354330, title: "US 12 | UK 11" },
    ],
  },
  {
    name: "Sneaker MND-OO1",
    color: "Light Smoke Grey",
    dotColor: "#e5e5e5",
    price: 119,
    compareAt: 199,
    image: "https://cdn.shopify.com/s/files/1/0681/4194/0826/files/ChatGPT_Image_24_de_fev._de_2026_23_28_51.png?v=1773832426",
    variants: [
      { id: 43074569601114, title: "US 4 | UK 3" },
      { id: 43074569633882, title: "US 5 | UK 4" },
      { id: 43074569666650, title: "US 6 | UK 5" },
      { id: 43074569699418, title: "US 7 | UK 6" },
      { id: 43074569732186, title: "US 8 | UK 7" },
      { id: 43074569764954, title: "US 9 | UK 8" },
      { id: 43074569797722, title: "US 10 | UK 9" },
      { id: 43074569830490, title: "US 11 | UK 10" },
      { id: 43074569863258, title: "US 12 | UK 11" },
    ],
  },
];

const NikeMindPage = () => {
  const [activeColor, setActiveColor] = useState(0);
  const [selectedVariants, setSelectedVariants] = useState<Record<number, number>>({});
  const [loadingIdx, setLoadingIdx] = useState<number | null>(null);

  const addItem = useCartStore((s) => s.addItem);
  const isCartLoading = useCartStore((s) => s.isLoading);

  const handleAddToCart = async (productIdx: number) => {
    const variantId = selectedVariants[productIdx];
    if (!variantId) return;
    const product = products[productIdx];
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return;

    setLoadingIdx(productIdx);
    await addItem({
      product: {
        node: {
          id: `gid://external/${productIdx}`,
          title: `${product.name} ${product.color}`,
          description: "",
          handle: "",
          vendor: "Nike",
          productType: "Sneakers",
          tags: [],
          priceRange: { minVariantPrice: { amount: String(product.price), currencyCode: "USD" } },
          images: { edges: [{ node: { url: product.image, altText: product.color } }] },
          variants: { edges: [] },
          options: [],
        },
      },
      variantId: `external-${variantId}`,
      variantTitle: variant.title,
      price: { amount: String(product.price), currencyCode: "USD" },
      quantity: 1,
      selectedOptions: [{ name: "Size", value: variant.title }],
      externalStore: EXTERNAL_STORE_DOMAIN,
      externalVariantNumericId: variantId,
    });
    toast.success("Added to cart", { description: `${product.name} ${product.color} — ${variant.title}`, position: "top-center" });
    setLoadingIdx(null);
  };

  const discount = Math.round(((products[0].compareAt - products[0].price) / products[0].compareAt) * 100);

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="container mx-auto px-4 lg:px-8 py-10 lg:py-20">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 bg-secondary text-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-4">
            🔥 Collection
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight">
            Choose Your Nike Mind 001
          </h1>
        </div>

        {/* Color selector */}
        <div className="flex items-center justify-center gap-4 mb-10">
          {products.map((p, i) => (
            <button
              key={i}
              onClick={() => setActiveColor(i)}
              className={`w-7 h-7 rounded-full transition-all ${
                activeColor === i ? "ring-2 ring-foreground ring-offset-2 scale-110" : "hover:scale-105"
              }`}
              style={{
                background: p.dotColor,
                border: p.dotColor === "#e5e5e5" ? "2px solid hsl(var(--border))" : "none",
              }}
              aria-label={p.color}
            />
          ))}
        </div>

        {/* Products grid */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {products.map((product, idx) => (
            <div
              key={idx}
              className={`bg-card rounded-3xl overflow-hidden shadow-sm border border-border transition-all duration-300 flex flex-col ${
                activeColor === idx ? "ring-2 ring-foreground" : ""
              }`}
            >
              {/* Image */}
              <div className="relative aspect-square bg-secondary overflow-hidden">
                <img
                  src={product.image}
                  alt={`${product.name} ${product.color}`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 bg-foreground text-background text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                  {discount}% OFF
                </span>
              </div>

              {/* Body */}
              <div className="p-5 flex flex-col flex-1 gap-3">
                <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                  <span>5.0 (1,400+ Reviews)</span>
                </div>
                <h3 className="text-xl font-bold">{product.color}</h3>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-extrabold">${product.price}.00</span>
                  <span className="text-base text-muted-foreground line-through">${product.compareAt}.00</span>
                </div>

                {/* Variant select + Add to Cart */}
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
      </main>
      <Footer />
    </div>
  );
};

export default NikeMindPage;