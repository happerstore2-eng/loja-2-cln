import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useCartStore } from "@/stores/cartStore";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TrustBadges } from "@/components/TrustBadges";
import { ProductGrid } from "@/components/ProductGrid";
import { TrustpilotBadge, SizeGuideButton } from "@/components/ProductTrustElements";
import { Minus, Plus, ChevronDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { getExternalProductByHandle, externalProductToShopifyFormat } from "@/data/externalProducts";
import { LowStockBadge } from "@/components/LowStockBadge";

const ExternalProductPage = () => {
  const { handle } = useParams<{ handle: string }>();
  const product = handle ? getExternalProductByHandle(handle) : undefined;
  const shopifyFormat = product ? externalProductToShopifyFormat(product) : null;

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    product?.variants[0]?.id ?? null
  );
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");

  const addItem = useCartStore((s) => s.addItem);
  const isCartLoading = useCartStore((s) => s.isLoading);

  if (!product || !shopifyFormat) {
    return (
      <div className="min-h-screen bg-background">
        <AnnouncementBar /><Header />
        <div className="container mx-auto px-4 py-32 text-center">
          <p className="text-lg text-muted-foreground">Product not found</p>
          <Link to="/" className="btn-primary inline-block mt-6">Back to Shop</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const selectedVariant = product.variants.find(v => v.id === selectedVariantId);
  const isOnSale = product.compareAt > product.price;
  const discount = Math.round(((product.compareAt - product.price) / product.compareAt) * 100);

  const handleAddToCart = async () => {
    if (!selectedVariant) return;
    await addItem({
      product: shopifyFormat,
      variantId: `gid://shopify/ProductVariant/${selectedVariant.id}`,
      variantTitle: selectedVariant.title,
      price: { amount: String(product.price), currencyCode: "USD" },
      quantity,
      selectedOptions: [{ name: "Size", value: selectedVariant.title }],
    });
    // toast removed: ("Added to cart", { description: product.title, position: "top-center" });
    if (window.innerWidth < 768) useCartStore.getState().setIsOpen(true);
  };

  const accordions = [
    { key: "description", title: "Description", content: product.description },
    { key: "sizing", title: "Sizing", content: "We recommend ordering your usual size. Our sneakers follow standard US sizing. If you're between sizes, we suggest going half a size up for the best fit." },
    { key: "shipping", title: "Shipping", content: "All orders ship free via express delivery. Orders are processed within 24 hours and typically delivered within 3-5 business days." },
    { key: "returns", title: "Returns", content: "We offer hassle-free 30-day returns on all unworn items in original packaging. Contact our support team to initiate a return." },
  ];

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main>
        <div className="container mx-auto px-4 lg:px-8 py-8 lg:py-16">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-8">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <span className="text-foreground">{product.title}</span>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
            {/* Images */}
            <div className="space-y-4">
              <div className="aspect-square bg-secondary overflow-hidden rounded-2xl">
                <img
                  src={product.images[selectedImage]}
                  alt={product.title}
                  className="w-full h-full object-cover"
                />
              </div>
              {product.images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`aspect-square bg-secondary overflow-hidden rounded-xl border-2 transition-colors ${
                        i === selectedImage ? "border-foreground" : "border-transparent"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">{product.vendor}</p>
              <h1 className="font-display text-3xl lg:text-4xl tracking-tight mb-4">{product.title}</h1>

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                {isOnSale && (
                  <span className="text-lg text-muted-foreground line-through">${product.compareAt.toFixed(2)}</span>
                )}
                <span className="text-2xl font-bold text-sale">${product.price.toFixed(2)}</span>
                {isOnSale && (
                  <span className="bg-sale text-sale-foreground text-xs px-2 py-1 font-semibold uppercase tracking-wider">
                    -{discount}%
                  </span>
                )}
              </div>

              {/* Size selector */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs uppercase tracking-[0.15em] font-semibold">Size</p>
                  <SizeGuideButton />
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-4 py-2.5 border text-xs uppercase tracking-[0.1em] font-medium transition-all rounded-full ${
                        selectedVariantId === v.id
                          ? "border-foreground bg-foreground text-background"
                          : "border-border hover:border-foreground"
                      }`}
                    >
                      {v.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="mb-6">
                <p className="text-xs uppercase tracking-[0.15em] font-semibold mb-3">Quantity</p>
                <div className="flex items-center bg-secondary rounded-full w-fit">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="px-4 py-3 text-sm font-semibold">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Button */}
              <div className="space-y-3 mb-4">
                <ProductPurchaseButton showBenefits
                  onClick={handleAddToCart}
                  disabled={isCartLoading || !selectedVariant}
                  className=" btn-primary w-full flex items-center justify-center gap-2"
                >
                  {isCartLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "ADD TO CART"}
                </ProductPurchaseButton>
                {selectedVariant && (
                  <LowStockBadge seed1={product.variants.indexOf(selectedVariant)} seed2={selectedVariant.id} />
                )}
              </div>

              {/* Trust badges */}
              <div className="mb-4">
              </div>

              {/* Trustpilot */}
              <div className="mb-4">
                <TrustpilotBadge />
              </div>

              <TrustBadges />

              {/* Accordions */}
              <div className="mt-8 border-t border-border">
                {accordions.map((acc) => (
                  <div key={acc.key} className="border-b border-border">
                    <button
                      onClick={() => setOpenAccordion(openAccordion === acc.key ? null : acc.key)}
                      className="flex items-center justify-between w-full py-4 text-sm font-semibold uppercase tracking-[0.1em]"
                    >
                      {acc.title}
                      <ChevronDown className={`h-4 w-4 transition-transform ${openAccordion === acc.key ? "rotate-180" : ""}`} />
                    </button>
                    {openAccordion === acc.key && (
                      <div className="pb-4 text-sm text-muted-foreground leading-relaxed">{acc.content}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ProductGrid title="YOU MAY ALSO LIKE" limit={4} />
      </main>
      <Footer />
    </div>
  );
};

export default ExternalProductPage;
