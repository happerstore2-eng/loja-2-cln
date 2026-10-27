import { ProductPurchaseButton } from "@/components/ProductPurchaseButton";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { storefrontApiRequest, PRODUCT_BY_HANDLE_QUERY } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TrustBadges } from "@/components/TrustBadges";
import { ProductGrid } from "@/components/ProductGrid";
import { TrustpilotBadge, StockStatus, SizeGuideButton } from "@/components/ProductTrustElements";
import { Loader2, Minus, Plus, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { trackInitiateCheckout } from "@/lib/fbPixel";
import { navigateSameTab } from "@/lib/navigateSameTab";

const ProductPage = () => {
  const { handle } = useParams<{ handle: string }>();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string | null>("description");
  const addItem = useCartStore((s) => s.addItem);
  const isCartLoading = useCartStore((s) => s.isLoading);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const data = await storefrontApiRequest(PRODUCT_BY_HANDLE_QUERY, { handle });
        const p = data?.data?.productByHandle;
        setProduct(p);
        if (p?.variants?.edges?.length > 0) setSelectedVariant(p.variants.edges[0].node);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (handle) fetch();
  }, [handle]);

  const handleAddToCart = async () => {
    if (!selectedVariant || !product) return;
    await addItem({
      product: { node: product },
      variantId: selectedVariant.id,
      variantTitle: selectedVariant.title,
      price: selectedVariant.price,
      quantity,
      selectedOptions: selectedVariant.selectedOptions || [],
    });
    // toast removed: ("Added to cart", { description: product.title, position: "top-center" });
    if (window.innerWidth < 768) useCartStore.getState().setIsOpen(true);
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    const state = useCartStore.getState();
    const checkoutUrl = state.getCheckoutUrl();
    if (checkoutUrl) {
      try {
        const totalItems = state.items.reduce((s, i) => s + i.quantity, 0);
        const totalValue = state.items.reduce((s, i) => s + parseFloat(i.price.amount) * i.quantity, 0);
        trackInitiateCheckout({
          value: totalValue,
          currency: state.items[0]?.price?.currencyCode || 'USD',
          numItems: totalItems,
          contentIds: state.items.map(i => i.checkoutVariantId || i.variantId),
        });
      } catch {}
      navigateSameTab(checkoutUrl);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <AnnouncementBar /><Header />
        <div className="flex justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        <Footer />
      </div>
    );
  }

  if (!product) {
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

  const images = product.images?.edges || [];
  const compareAtPrice = selectedVariant?.compareAtPrice;
  const price = selectedVariant?.price;
  const salePrice = parseFloat(price?.amount || "0");
  const displayCompareAt = compareAtPrice
    ? parseFloat(compareAtPrice.amount)
    : Math.ceil((salePrice * 1.45) / 10) * 10;
  const isOnSale = displayCompareAt > salePrice;

  const accordions = [
    { key: "description", title: "Description", content: product.description || "No description available." },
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
                {images[selectedImage] ? (
                  <img src={images[selectedImage].node.url} alt={images[selectedImage].node.altText || product.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground">No image</div>
                )}
              </div>
              {images.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {images.map((img: any, i: number) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`aspect-square bg-secondary overflow-hidden rounded-xl border-2 transition-colors ${
                        i === selectedImage ? "border-foreground" : "border-transparent"
                      }`}
                    >
                      <img src={img.node.url} alt={img.node.altText || ""} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              {product.vendor && (
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">{product.vendor}</p>
              )}
              <h1 className="font-display text-3xl lg:text-4xl tracking-tight mb-4">{product.title}</h1>

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                {isOnSale && (
                  <span className="text-lg text-muted-foreground line-through">${displayCompareAt.toFixed(2)}</span>
                )}
                {price && <span className="text-2xl font-bold text-sale">${salePrice.toFixed(2)}</span>}
                {isOnSale && (
                  <span className="bg-sale text-sale-foreground text-xs px-2 py-1 font-semibold uppercase tracking-wider">Sale</span>
                )}
              </div>

              {/* Size selector */}
              {product.options?.map((option: any) => (
                <div key={option.name} className="mb-6">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs uppercase tracking-[0.15em] font-semibold">{option.name}</p>
                    {option.name.toLowerCase() === "size" && <SizeGuideButton />}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {option.values.map((value: string) => {
                      const variant = product.variants.edges.find((v: any) =>
                        v.node.selectedOptions.some((o: any) => o.name === option.name && o.value === value)
                      );
                      const isSelected = selectedVariant?.selectedOptions?.some(
                        (o: any) => o.name === option.name && o.value === value
                      );
                      return (
                        <button
                          key={value}
                          onClick={() => variant && setSelectedVariant(variant.node)}
                          className={`px-4 py-2.5 border text-xs uppercase tracking-[0.1em] font-medium transition-all rounded-full ${
                            isSelected ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
                          }`}
                        >
                          {value}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}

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

              {/* Buttons */}
              <div className="space-y-3 mb-4">
                <ProductPurchaseButton showBenefits
                  onClick={handleAddToCart}
                  disabled={isCartLoading || !selectedVariant?.availableForSale}
                  className=" btn-primary w-full flex items-center justify-center gap-2"
                >
                  {isCartLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "ADD TO CART"}
                </ProductPurchaseButton>
                <ProductPurchaseButton
                  onClick={handleBuyNow}
                  disabled={isCartLoading || !selectedVariant?.availableForSale}
                  className="btn-outline w-full"
                >
                  BUY NOW
                </ProductPurchaseButton>
              </div>

              {/* Stock status */}
              <div className="mb-4">
                <StockStatus />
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

export default ProductPage;
