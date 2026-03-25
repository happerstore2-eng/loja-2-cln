import { useState, useEffect, useRef } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingCart, Minus, Plus, Trash2, ExternalLink, Loader2, Tag, ChevronLeft, ChevronRight } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { storefrontApiRequest, PRODUCTS_QUERY, ShopifyProduct } from "@/lib/shopify";

/* ── Discount tiers ── */
const TIERS = [
  { items: 2, discount: 10, position: 50 },
  { items: 3, discount: 15, position: 75 },
  { items: 4, discount: 20, position: 100 },
];

function getDiscountInfo(totalItems: number) {
  let currentDiscount = 0;
  let nextTier: typeof TIERS[number] | null = null;
  for (const tier of TIERS) {
    if (totalItems >= tier.items) currentDiscount = tier.discount;
    else { nextTier = tier; break; }
  }
  if (!nextTier && totalItems < TIERS[TIERS.length - 1].items) {
    nextTier = TIERS.find(t => totalItems < t.items) || null;
  }
  const progress = totalItems >= 4 ? 100 : (totalItems / 4) * 100;
  return { currentDiscount, nextTier, progress };
}

/* ── Incentive Bar ── */
const IncentiveBar = ({ totalItems }: { totalItems: number }) => {
  const { currentDiscount, nextTier, progress } = getDiscountInfo(totalItems);
  const itemsNeeded = nextTier ? nextTier.items - totalItems : 0;

  return (
    <div className="bg-secondary rounded-xl px-4 py-3 mb-3">
      <p className="text-xs font-semibold text-center mb-2.5">
        {currentDiscount > 0 && !nextTier
          ? `🎉 You unlocked ${currentDiscount}% OFF!`
          : nextTier
            ? `You're ${itemsNeeded} away from Extra ${nextTier.discount}% OFF!`
            : "Add items to unlock discounts!"}
      </p>
      <div className="relative h-1.5 bg-border rounded-full">
        <div
          className="absolute inset-y-0 left-0 bg-foreground rounded-full transition-all duration-500"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
        {TIERS.map((tier) => (
          <div key={tier.discount} className="absolute" style={{ left: `${tier.position}%`, top: "50%", transform: "translate(-50%, -50%)" }}>
            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
              totalItems >= tier.items ? "bg-foreground border-foreground text-background" : "bg-background border-border text-muted-foreground"
            }`}>
              <Tag className="w-2.5 h-2.5" />
            </div>
            <span className={`absolute top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold whitespace-nowrap ${
              totalItems >= tier.items ? "text-foreground" : "text-muted-foreground"
            }`}>
              {tier.discount}% OFF
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ── Upsell Carousel ── */
const UpsellCarousel = () => {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [current, setCurrent] = useState(0);
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const cartItems = useCartStore((s) => s.items);

  useEffect(() => {
    const fetchUpsells = async () => {
      try {
        const data = await storefrontApiRequest(PRODUCTS_QUERY, { first: 8 });
        const all = data?.data?.products?.edges || [];
        const cartIds = cartItems.map(i => i.product.node.id);
        setProducts(all.filter((p: ShopifyProduct) => !cartIds.includes(p.node.id)).slice(0, 5));
      } catch { /* silent */ }
    };
    fetchUpsells();
  }, [cartItems.length]);

  if (products.length === 0) return null;

  const p = products[current];
  const variant = p.node.variants.edges[0]?.node;
  const image = p.node.images.edges[0]?.node;
  const price = parseFloat(variant?.price?.amount || "0");
  const compareAt = variant?.compareAtPrice ? parseFloat(variant.compareAtPrice.amount) : Math.ceil((price * 1.45) / 10) * 10;

  const handleAdd = async () => {
    if (!variant) return;
    await addItem({
      product: p,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      selectedOptions: variant.selectedOptions || [],
    });
  };

  return (
    <div className="bg-background border border-border rounded-xl p-3 mb-3 relative">
      <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground mb-2">Complete your look</p>
      <div className="flex items-center gap-3">
        {/* Nav prev */}
        {products.length > 1 && (
          <button
            onClick={() => setCurrent((current - 1 + products.length) % products.length)}
            className="absolute left-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground z-10"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>
        )}
        <div className="w-14 h-14 rounded-lg bg-secondary overflow-hidden flex-shrink-0 ml-4">
          {image && <img src={image.url} alt={p.node.title} className="w-full h-full object-cover" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{p.node.title}</p>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-bold">${price.toFixed(2)}</span>
            {compareAt > price && <span className="text-muted-foreground line-through">${compareAt.toFixed(2)}</span>}
          </div>
          <button
            onClick={handleAdd}
            disabled={isLoading}
            className="mt-1 bg-foreground text-background text-[10px] font-semibold px-3 py-1 rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 inline-flex items-center gap-1"
          >
            {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <>
              <Plus className="w-2.5 h-2.5" /> Add
            </>}
          </button>
        </div>
        {/* Nav next */}
        {products.length > 1 && (
          <button
            onClick={() => setCurrent((current + 1) % products.length)}
            className="absolute right-1 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-background border border-border flex items-center justify-center text-muted-foreground hover:text-foreground z-10"
          >
            <ChevronRight className="w-3 h-3" />
          </button>
        )}
      </div>
      {/* Progress dots */}
      {products.length > 1 && (
        <div className="flex justify-center gap-1 mt-2">
          {products.map((_, i) => (
            <div key={i} className={`w-1.5 h-1.5 rounded-full transition-colors ${i === current ? "bg-foreground" : "bg-border"}`} />
          ))}
        </div>
      )}
    </div>
  );
};

/* ── Main Cart Drawer ── */
export const CartDrawer = () => {
  const { items, isLoading, isSyncing, updateQuantity, removeItem, getCheckoutUrl, syncCart, isOpen, setIsOpen } = useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + parseFloat(item.price.amount) * item.quantity, 0);
  const { currentDiscount } = getDiscountInfo(totalItems);
  const savings = currentDiscount > 0 ? totalPrice * (currentDiscount / 100) : 0;
  const finalPrice = totalPrice - savings;

  useEffect(() => { if (isOpen) syncCart(); }, [isOpen, syncCart]);

  const handleCheckout = () => {
    const checkoutUrl = getCheckoutUrl();
    if (checkoutUrl) window.open(checkoutUrl, '_blank');
    setIsOpen(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <button className="relative hover:opacity-70 transition-opacity" aria-label="Cart">
          <ShoppingCart className="h-5 w-5" />
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-sale text-sale-foreground text-[10px] flex items-center justify-center font-bold">
              {totalItems}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent className="w-[85%] sm:max-w-md flex flex-col h-full bg-background">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl tracking-wide">YOUR CART</SheetTitle>
          <SheetDescription>
            {totalItems === 0 ? "Your cart is empty" : `${totalItems} item${totalItems !== 1 ? "s" : ""}`}
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col flex-1 pt-4 min-h-0">
          {items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground text-sm">Your cart is empty</p>
              </div>
            </div>
          ) : (
            <>
              {/* Incentive bar */}
              <IncentiveBar totalItems={totalItems} />

              <div className="flex-1 overflow-y-auto pr-2 min-h-0 space-y-3">
                {items.map((item) => (
                  <div key={item.variantId} className="flex gap-4 p-3 bg-secondary rounded-xl">
                    <div className="w-20 h-20 bg-background overflow-hidden flex-shrink-0 rounded-lg">
                      {item.product.node.images?.edges?.[0]?.node && (
                        <img src={item.product.node.images.edges[0].node.url} alt={item.product.node.title} className="w-full h-full object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate">{item.product.node.title}</h4>
                      <p className="text-xs text-muted-foreground">{item.selectedOptions.map(o => o.value).join(" / ")}</p>
                      <p className="font-bold text-sm mt-1">${parseFloat(item.price.amount).toFixed(2)}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <button onClick={() => removeItem(item.variantId)} className="text-muted-foreground hover:text-foreground p-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div className="flex items-center gap-1 bg-background rounded-lg">
                        <button className="px-2.5 py-1.5" onClick={() => updateQuantity(item.variantId, item.quantity - 1)}>
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-medium">{item.quantity}</span>
                        <button className="px-2.5 py-1.5" onClick={() => updateQuantity(item.variantId, item.quantity + 1)}>
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Upsell */}
                <UpsellCarousel />
              </div>

              <div className="flex-shrink-0 space-y-3 pt-4 border-t border-border">
                {/* Savings line */}
                {currentDiscount > 0 && (
                  <div className="flex justify-between text-sm font-semibold text-sale">
                    <span>Total Savings ({currentDiscount}% OFF)</span>
                    <span>- ${savings.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="uppercase tracking-[0.1em] text-sm font-semibold">Total</span>
                  <div className="text-right">
                    {currentDiscount > 0 && (
                      <span className="text-xs text-muted-foreground line-through mr-2">${totalPrice.toFixed(2)}</span>
                    )}
                    <span className="text-lg font-bold">${finalPrice.toFixed(2)}</span>
                  </div>
                </div>
                <button onClick={handleCheckout} className="btn-primary w-full flex items-center justify-center gap-2" disabled={isLoading || isSyncing}>
                  {isLoading || isSyncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <><ExternalLink className="w-4 h-4" /> CHECKOUT</>}
                </button>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
