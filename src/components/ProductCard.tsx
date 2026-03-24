import { Heart, ShoppingCart, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";
import { toast } from "sonner";

interface Props {
  product: ShopifyProduct;
}

export const ProductCard = ({ product }: Props) => {
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const { node } = product;
  const firstVariant = node.variants.edges[0]?.node;
  const image = node.images.edges[0]?.node;
  const price = firstVariant?.price;
  const compareAtPrice = firstVariant?.compareAtPrice;
  const salePrice = parseFloat(price?.amount || "0");
  const displayCompareAt = compareAtPrice
    ? parseFloat(compareAtPrice.amount)
    : Math.ceil((salePrice * 1.45) / 10) * 10;
  const isOnSale = displayCompareAt > salePrice;

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!firstVariant) return;
    await addItem({
      product,
      variantId: firstVariant.id,
      variantTitle: firstVariant.title,
      price: firstVariant.price,
      quantity: 1,
      selectedOptions: firstVariant.selectedOptions || [],
    });
    toast.success("Added to cart", { description: node.title, position: "top-center" });
  };

  return (
    <Link to={`/product/${node.handle}`} className="group block">
      <div className="relative aspect-square bg-secondary overflow-hidden mb-3 rounded-2xl">
        {image ? (
          <img
            src={image.url}
            alt={image.altText || node.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground text-sm">No image</div>
        )}
        {/* Sale badge */}
        {isOnSale && (
          <span className="absolute top-3 left-3 bg-sale text-sale-foreground text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
            -{Math.round(((displayCompareAt - salePrice) / displayCompareAt) * 100)}%
          </span>
        )}
        {/* Wishlist */}
        <button
          className="absolute top-3 right-3 p-2.5 bg-background/70 backdrop-blur-md rounded-full hover:bg-background transition-all shadow-sm"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
          aria-label="Add to wishlist"
        >
          <Heart className="h-4 w-4" />
        </button>
        {/* Quick Add */}
        <button
          onClick={handleAddToCart}
          disabled={isLoading || !firstVariant?.availableForSale}
          className="absolute bottom-3 left-3 right-3 bg-primary text-primary-foreground py-3 text-xs uppercase tracking-[0.15em] font-semibold rounded-xl translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
        >
          {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <ShoppingCart className="h-3 w-3" />}
          {firstVariant?.availableForSale ? "QUICK ADD" : "SOLD OUT"}
        </button>
      </div>
      <div className="px-1">
        {node.vendor && (
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">{node.vendor}</p>
        )}
        <h3 className="text-sm font-semibold leading-tight mb-1.5 group-hover:underline">{node.title}</h3>
        <div className="flex items-center gap-2">
          {isOnSale && (
            <span className="text-xs text-muted-foreground line-through">${displayCompareAt.toFixed(2)}</span>
          )}
          {price && <span className="text-sm font-bold text-sale">${salePrice.toFixed(2)}</span>}
        </div>
      </div>
    </Link>
  );
};