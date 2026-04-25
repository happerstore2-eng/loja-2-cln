import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingCart, Minus, Plus, Trash2, Loader2, Tag, ChevronLeft, ChevronRight, ShieldCheck, Lock, Gift } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { storefrontApiRequest, PRODUCTS_QUERY, ShopifyProduct } from "@/lib/shopify";
import { externalProducts, externalProductToShopifyFormat } from "@/data/externalProducts";
import { buildCheckoutPermalink } from "@/lib/checkoutMapping";
import { homeProducts, homeProductToShopifyFormat } from "@/data/homeProducts";
import { LowStockBadge } from "@/components/LowStockBadge";
import { useLocaleStore } from "@/stores/localeStore";
import chuntaWhiteBlue from "@/assets/chunta-white-blue.png";
import chuntaBeigeOrange from "@/assets/chunta-beige-orange.png";
import chuntaGreen from "@/assets/chunta-green.png";
import chuntaMintPurple from "@/assets/chunta-mint-purple.png";
import chuntaOrange from "@/assets/chunta-orange.png";
import smartwatchGift from "@/assets/smartwatch-gift.png";
import sunglassesWhite from "@/assets/sunglasses-white.png";
import sunglassesPink from "@/assets/sunglasses-pink.png";
import sunglassesBlack from "@/assets/sunglasses-black.png";
import cmWhite from "@/assets/cloudmax/cm-white-v2.webp";
import cmBlack from "@/assets/cloudmax/cm-black-v2.webp";
import cmLakeBlue from "@/assets/cloudmax/cm-lake-blue-v2.webp";
import cmGray from "@/assets/cloudmax/cm-gray-v2.webp";
import cmBrown from "@/assets/cloudmax/cm-brown-v2.webp";

const CHUNTA_UPSELL_COLORS = [
  { id: "white-blue", name: "Arctic Storm", image: chuntaWhiteBlue, handle: "chunta-arctic-storm", variantId: "43208635252826" },
  { id: "beige-orange", name: "Desert Flame", image: chuntaBeigeOrange, handle: "chunta-desert-flame", variantId: "43208636399706" },
  { id: "green", name: "Neon Rush", image: chuntaGreen, handle: "chunta-neon-rush", variantId: "43208636923994" },
  { id: "mint-purple", name: "Lavender Ice", image: chuntaMintPurple, handle: "chunta-lavender-ice", variantId: "43208637677658" },
  { id: "orange", name: "Sunset Blaze", image: chuntaOrange, handle: "chunta-sunset-blaze", variantId: "43208638824538" },
];

const CHUNTA_EXTRA_UPSELLS: Array<{ id: string; title: string; image: string; price: string; compareAt: string; tag: string; shopifyVariantId: string }> = [
  { id: "sunglasses-white", title: "Running Sunglasses — White", image: sunglassesWhite, price: "59.00", compareAt: "159.00", tag: "New", shopifyVariantId: "43209147449434" },
  { id: "sunglasses-pink", title: "Running Sunglasses — Pink", image: sunglassesPink, price: "59.00", compareAt: "159.00", tag: "New", shopifyVariantId: "43209147482202" },
  { id: "sunglasses-black", title: "Running Sunglasses — Black", image: sunglassesBlack, price: "59.00", compareAt: "159.00", tag: "New", shopifyVariantId: "43209147514970" },
];

const CLOUDMAX_UPSELL_COLORS = [
  { id: "white", name: "Pure White", image: cmWhite, handle: "cloudmax-pure-white", variantId: "43210000000001" },
  { id: "black", name: "Stealth Black", image: cmBlack, handle: "cloudmax-stealth-black", variantId: "43210000000002" },
  { id: "lake-blue", name: "Lake Mint", image: cmLakeBlue, handle: "cloudmax-lake-mint", variantId: "43210000000003" },
  { id: "gray", name: "Volt Gray", image: cmGray, handle: "cloudmax-volt-gray", variantId: "43210000000004" },
  { id: "brown", name: "Earth Brown", image: cmBrown, handle: "cloudmax-earth-brown", variantId: "43210000000005" },
  
];

/* ── Discount tiers (item-based, generic) ── */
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

/* ── Value-based single tier (CHUNTA: $40 OFF when buying 2+ pairs) ── */
const VALUE_TIER = { threshold: 198, discountAmount: 40 };

function getValueDiscountInfo(subtotal: number) {
  const unlocked = subtotal >= VALUE_TIER.threshold;
  const progress = unlocked ? 100 : (subtotal / VALUE_TIER.threshold) * 100;
  const amountNeeded = unlocked ? 0 : VALUE_TIER.threshold - subtotal;
  return { unlocked, progress, amountNeeded, discountAmount: VALUE_TIER.discountAmount };
}

/* ── Incentive Bar (item-based, generic %-OFF tiers) ── */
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

/* ── Cloud Max Incentive Bar (single tier: extra pair for $59) ── */
const CloudMaxIncentiveBar = ({ cloudMaxPairs }: { cloudMaxPairs: number }) => {
  const unlocked = cloudMaxPairs >= 2;
  const progress = unlocked ? 100 : 50;

  return (
    <div className="bg-secondary rounded-xl px-4 py-3 mb-3">
      <p className="text-xs font-semibold text-center mb-2.5">
        {unlocked
          ? `🎉 You unlocked an extra pair for just $59!`
          : `Add another Cloud Max for just $59 🔥`}
      </p>
      <div className="relative h-1.5 bg-border rounded-full">
        <div
          className="absolute inset-y-0 left-0 bg-foreground rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
        <div className="absolute" style={{ left: "100%", top: "50%", transform: "translate(-50%, -50%)" }}>
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
            unlocked ? "bg-foreground border-foreground text-background" : "bg-background border-border text-muted-foreground"
          }`}>
            <Tag className="w-2.5 h-2.5" />
          </div>
          <span className={`absolute top-6 left-1/2 -translate-x-1/2 text-[9px] font-bold whitespace-nowrap ${
            unlocked ? "text-foreground" : "text-muted-foreground"
          }`}>
            $59 EXTRA PAIR
          </span>
        </div>
      </div>
    </div>
  );
};


/* ── Incentive Bar (value-based, single $40 OFF tier) ── */
const ValueIncentiveBar = ({ subtotal }: { subtotal: number }) => {
  const { unlocked, progress, discountAmount } = getValueDiscountInfo(subtotal);

  return (
    <div className="bg-secondary rounded-xl px-4 py-3 mb-3">
      <p className="text-xs font-semibold text-center">
        {unlocked
          ? `🎉 You unlocked $${discountAmount} OFF!`
          : `Add 1 more sneaker to get $${discountAmount} OFF!`}
      </p>
      <div className="relative h-1.5 bg-border rounded-full mt-2.5">
        <div
          className="absolute inset-y-0 left-0 bg-foreground rounded-full transition-all duration-500"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
        <div className="absolute" style={{ left: "100%", top: "50%", transform: "translate(-50%, -50%)" }}>
          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
            unlocked ? "bg-foreground border-foreground text-background" : "bg-background border-border text-muted-foreground"
          }`}>
            <Tag className="w-2.5 h-2.5" />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Cloud Max promo bar (extra pair for $59) ── */
const CloudMaxPromoBar = () => (
  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl px-3 py-2.5 mb-3 flex items-center gap-3">
    <div className="w-11 h-11 rounded-lg bg-green-600 text-white flex flex-col items-center justify-center flex-shrink-0 leading-none">
      <span className="text-[8px] font-bold">ONLY</span>
      <span className="text-[14px] font-extrabold">$59</span>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[12px] font-bold leading-tight">Add another Cloud Max pair 🔥</p>
      <p className="text-[10px] text-muted-foreground">
        <span className="line-through">$119</span>{" "}
        <span className="text-green-700 font-bold">just $59</span> — pick any color below
      </p>
    </div>
  </div>
);

/* ── Upsell Carousel (auto-scroll horizontal) ── */
const UpsellCarousel = () => {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const cartItems = useCartStore((s) => s.items);

  // Gate: only allow upsells when the matching main product is in the cart at the correct price
  const hasChuntaShoeMain = cartItems.some(
    (i) =>
      i.product.node.handle?.startsWith("chunta-") &&
      i.product.node.productType === "Running Shoes" &&
      parseFloat(i.price.amount) >= 50
  );
  const hasCloudMaxMain = cartItems.some(
    (i) =>
      i.product.node.handle?.startsWith("cloudmax-") &&
      i.product.node.productType === "Running Shoes" &&
      parseFloat(i.price.amount) >= 50
  );
  const hasRingMain = cartItems.some(
    (i) => i.product.node.productType === "Ring" || i.product.node.tags?.includes("ring")
  );
  const hasMindMain = cartItems.some(
    (i) =>
      i.isExternalProduct &&
      !i.product.node.tags?.includes("ring") &&
      !i.product.node.handle?.startsWith("chunta-") &&
      !i.product.node.handle?.startsWith("cloudmax-")
  );

  const isUpsellAllowed = useCallback(
    (p: ShopifyProduct): boolean => {
      const handle = p.node.handle || "";
      const tags = p.node.tags || [];
      if (tags.includes("chunta") || handle.startsWith("chunta-")) return hasChuntaShoeMain;
      if (tags.includes("cloudmax") || handle.startsWith("cloudmax-")) return hasCloudMaxMain;
      if (p.node.productType === "Ring" || tags.includes("ring")) return hasRingMain;
      return hasMindMain;
    },
    [hasChuntaShoeMain, hasCloudMaxMain, hasRingMain, hasMindMain]
  );

  useEffect(() => {
    const fetchUpsells = async () => {
      try {
        const cartIds = cartItems.map(i => i.product.node.id);
        const hasRingItems = cartItems.some(i => i.product.node.productType === 'Ring' || i.product.node.tags?.includes('ring'));
        const hasMindItems = cartItems.some(i => i.isExternalProduct && !i.product.node.tags?.includes('ring'));
        const isOnMindPage = window.location.pathname.includes('nike-mind');
        const isOnRingPage = window.location.pathname.includes('ring');

        const isOnChuntaPage = window.location.pathname.includes('chunta');
        const hasChuntaItems = cartItems.some(i => i.product.node.handle?.startsWith('chunta-') || i.product.node.tags?.includes('chunta'));

        const isOnCloudMaxPage = window.location.pathname.includes('cloud-max');
        const hasCloudMaxItems = cartItems.some(i => i.product.node.handle?.startsWith('cloudmax-') || i.product.node.tags?.includes('cloudmax'));

        // CLOUD MAX upsell: show other Cloud Max colorways at $59
        if (hasCloudMaxItems || isOnCloudMaxPage) {
          const cmCartItem = cartItems.find(i => i.product.node.handle?.startsWith('cloudmax-') && i.product.node.productType === 'Running Shoes');
          const selectedSize = cmCartItem?.selectedOptions.find(o => o.name === 'Size')?.value
            || cmCartItem?.variantTitle
            || '9';
          const sizeNorm = selectedSize.replace(/^US\s*/i, '');

          const cmShoeUpsells: ShopifyProduct[] = CLOUDMAX_UPSELL_COLORS
            .filter(c => !cartItems.some(it => it.product.node.handle === c.handle))
            .map(c => ({
              node: {
                id: `cloudmax-upsell-${c.id}`,
                title: `Cloud Max — ${c.name}`,
                description: "Maximum Comfort Sneaker",
                handle: c.handle,
                vendor: "PANTHARI",
                productType: "Running Shoes",
                tags: ["cloudmax", "running"],
                images: { edges: [{ node: { url: c.image, altText: c.name } }] },
                variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/cloudmax-upsell-${c.id}-${sizeNorm}`, title: sizeNorm, price: { amount: "59.00", currencyCode: "USD" }, compareAtPrice: { amount: "249.00", currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: c.name }, { name: "Size", value: sizeNorm }] } }] },
                options: [{ name: "Color", values: [c.name] }, { name: "Size", values: [sizeNorm] }],
                priceRange: { minVariantPrice: { amount: "59.00", currencyCode: "USD" } },
              },
            } as any));

          setProducts(cmShoeUpsells);
          return;
        }

        // CHUNTA upsell: show other CHUNTA colorways + smartwatch + sunglasses
        if (hasChuntaItems || isOnChuntaPage) {
          // Reuse the size selected on the main product (first CHUNTA item in cart, fallback to "9")
          const chuntaCartItem = cartItems.find(i => i.product.node.handle?.startsWith('chunta-'));
          const selectedSize = chuntaCartItem?.selectedOptions.find(o => o.name === 'Size')?.value
            || chuntaCartItem?.variantTitle
            || '9';

          const chuntaShoeUpsells: ShopifyProduct[] = CHUNTA_UPSELL_COLORS
            .filter(c => !cartIds.some(id => id.includes('chunta') && id.includes(c.id)))
            .map(c => ({
              node: {
                id: `chunta-upsell-${c.id}`,
                title: `CHUNTA — ${c.name}`,
                description: "Carbon Racing Shoe",
                handle: c.handle,
                vendor: "PANTHARI",
                productType: "Running Shoes",
                tags: ["chunta", "running"],
                images: { edges: [{ node: { url: c.image, altText: c.name } }] },
                variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/upsell-${c.id}-${selectedSize}`, title: selectedSize, price: { amount: "79.00", currencyCode: "USD" }, compareAtPrice: { amount: "269.00", currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Size", value: selectedSize }] } }] },
                options: [{ name: "Size", values: [selectedSize] }],
                priceRange: { minVariantPrice: { amount: "79.00", currencyCode: "USD" } },
              },
            } as any));

          // Only allow ONE sunglasses upsell in cart at a time
          const hasSunglassesInCart = cartItems.some(i =>
            i.product.node.productType === 'Sunglasses' ||
            i.product.node.tags?.includes('sunglasses') ||
            i.product.node.handle?.startsWith('chunta-sunglasses-')
          );

          const extraUpsells: ShopifyProduct[] = CHUNTA_EXTRA_UPSELLS
            .filter(e => !cartIds.some(id => id.includes(e.id)))
            .filter(e => !(hasSunglassesInCart && e.id.startsWith('sunglasses-')))
            .map(e => ({
              node: {
                id: `chunta-upsell-${e.id}`,
                title: e.title,
                description: "",
                handle: `chunta-${e.id}`,
                vendor: "PANTHARI",
                productType: e.id.includes('smartwatch') ? "Smartwatch" : "Sunglasses",
                tags: ["chunta", e.id.includes('smartwatch') ? "smartwatch" : "sunglasses"],
                images: { edges: [{ node: { url: e.image, altText: e.title } }] },
                variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${e.shopifyVariantId}`, title: e.title, price: { amount: e.price, currencyCode: "USD" }, compareAtPrice: { amount: e.compareAt, currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Type", value: e.title }] } }] },
                options: [{ name: "Type", values: [e.title] }],
                priceRange: { minVariantPrice: { amount: e.price, currencyCode: "USD" } },
              },
            } as any));

          const allUpsells = [...chuntaShoeUpsells, ...extraUpsells].filter(p => !cartIds.includes(p.node.id));
          setProducts(allUpsells);
          return;
        }

        // If cart has ring items OR user is on ring page, show ring upsells
        if (hasRingItems || isOnRingPage) {
          const ringColors = [
            { name: "White Gold", color: "#C0C0C0", image: "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-white-white-gold-packshot-default-j10570-9580962709534.jpg", variantId: 43155451576410 },
            { name: "Yellow Gold", color: "#D4A843", image: "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-yellow-yellow-gold-packshot-default-j10571-9585756241950.jpg", variantId: 43155451805786 },
            { name: "Beige Gold", color: "#B76E79", image: "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-beige-gold-packshot-default-j10817-9586460033054.jpg", variantId: 43155452035162 },
          ];
          const ringUpsells: ShopifyProduct[] = ringColors
            .filter(r => !cartIds.includes(`ring-${r.name}-7`))
            .map(r => ({
              node: {
                id: `ring-${r.name}-upsell`,
                title: `Coco Crush — ${r.name}`,
                description: "18K Gold Quilted Motif Ring",
                handle: `coco-crush-ring-${r.name.toLowerCase().replace(/\s/g, '-')}`,
                vendor: "Panthari",
                productType: "Ring",
                tags: ["ring", "jewelry"],
                images: { edges: [{ node: { url: r.image, altText: r.name } }] },
                variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${r.variantId}`, title: `${r.name} / 7`, price: { amount: "149.00", currencyCode: "USD" }, compareAtPrice: { amount: "249.00", currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: r.name }, { name: "Size", value: "7" }] } }] },
                options: [{ name: "Color", values: [r.name] }, { name: "Size", values: ["7"] }],
                priceRange: { minVariantPrice: { amount: "149.00", currencyCode: "USD" } },
              }
            } as any));
          setProducts(ringUpsells);
          return;
        }

        // If cart has Mind 001 items OR user is on Mind page, show Mind 001 upsells
        if (hasMindItems || isOnMindPage) {
          const externalUpsells: ShopifyProduct[] = externalProducts
            .map(p => externalProductToShopifyFormat(p))
            .filter(p => !cartIds.includes(p.node.id));
          setProducts(externalUpsells);
          return;
        }

        // Otherwise show home + shopify products
        const homeUpsells: ShopifyProduct[] = homeProducts
          .map(p => homeProductToShopifyFormat(p))
          .filter(p => !cartIds.includes(p.node.id));
        let shopifyUpsells: ShopifyProduct[] = [];
        try {
          const data = await storefrontApiRequest(PRODUCTS_QUERY, { first: 10 });
          shopifyUpsells = (data?.data?.products?.edges || [])
            .filter((p: ShopifyProduct) => !cartIds.includes(p.node.id));
        } catch { /* API may be down */ }
        setProducts([...homeUpsells, ...shopifyUpsells].slice(0, 12));
      } catch { /* silent */ }
    };
    fetchUpsells();
  }, [cartItems.length]);

  const scroll = useCallback((dir: number) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 180, behavior: "smooth" });
  }, []);

  if (products.length === 0) return null;

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">🔥 50% OFF — Complete your look</p>
        <div className="flex gap-1">
          <button onClick={() => scroll(-1)} className="w-6 h-6 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground">
            <ChevronLeft className="w-3 h-3" />
          </button>
          <button onClick={() => scroll(1)} className="w-6 h-6 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:text-foreground">
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
      <div ref={scrollRef} className="flex gap-2.5 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-1" style={{ scrollbarWidth: "none" }}>
        {products.map((p) => {
          const variant = p.node.variants.edges[0]?.node;
          const image = p.node.images.edges[0]?.node;
          const price = parseFloat(variant?.price?.amount || "0");
          const compareAtPrice = variant?.compareAtPrice ? parseFloat(variant.compareAtPrice.amount) : null;
          const originalPrice = compareAtPrice || Math.ceil((price * 2) / 10) * 10;
          const isGift = p.node.productType === "Gift";
          const discountLabel = isGift ? "FREE 🎁" : price === 0 ? "FREE" : `${Math.round(((originalPrice - price) / originalPrice) * 100)}% OFF`;

          return (
            <div key={p.node.id} className="flex-shrink-0 w-[140px] snap-start bg-background border border-border rounded-xl overflow-hidden relative">
              <div className={`absolute top-1.5 left-1.5 z-10 text-[9px] font-bold px-1.5 py-0.5 rounded-full ${isGift ? "bg-orange-500 text-white" : "bg-destructive text-destructive-foreground"}`}>{discountLabel}</div>
              <div className="w-full aspect-square bg-secondary overflow-hidden">
                {image && <img src={image.url} alt={p.node.title} className="w-full h-full object-cover" loading="lazy" />}
              </div>
              <div className="p-2">
                <p className="text-[11px] font-semibold truncate">{p.node.title}</p>
                <div className="flex items-center gap-1 text-[10px] mt-0.5">
                  {isGift ? (
                    <>
                      <span className="font-bold text-orange-600">FREE</span>
                      <span className="text-muted-foreground line-through">${originalPrice.toFixed(2)}</span>
                    </>
                  ) : (
                    <>
                      <span className="font-bold">${price.toFixed(2)}</span>
                      <span className="text-muted-foreground line-through">${originalPrice.toFixed(2)}</span>
                    </>
                  )}
                </div>
                {isGift ? (
                  <div className="mt-1.5 w-full bg-orange-100 text-orange-700 text-[10px] font-semibold py-1.5 rounded-lg text-center flex items-center justify-center gap-1">
                    <Gift className="w-2.5 h-2.5" /> Buy 3 Pairs
                  </div>
                ) : (
                  (() => {
                    const allowed = isUpsellAllowed(p);
                    return (
                      <button
                        onClick={async () => {
                          if (!variant || !allowed) return;
                          const isChuntaShoe = p.node.handle?.startsWith('chunta-') && p.node.productType === 'Running Shoes';
                          await addItem({
                            product: p,
                            variantId: variant.id,
                            variantTitle: variant.title,
                            price: variant.price,
                            quantity: 1,
                            selectedOptions: variant.selectedOptions || [],
                            isExternalProduct: !isChuntaShoe,
                            checkoutVariantId: isChuntaShoe ? undefined : variant.id,
                          });
                        }}
                        disabled={isLoading || !allowed}
                        title={!allowed ? "Add the main product to your cart first" : undefined}
                        className="mt-1.5 w-full bg-foreground text-background text-[10px] font-semibold py-1.5 rounded-lg hover:opacity-90 transition-opacity inline-flex items-center justify-center gap-1 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-2.5 h-2.5" /> {allowed ? "Add" : "Locked"}
                      </button>
                    );
                  })()
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── Cart Item ── */
const CartItem = ({ item }: { item: ReturnType<typeof useCartStore.getState>["items"][0] }) => {
  const { updateQuantity, removeItem, addItem } = useCartStore();
  const price = parseFloat(item.price.amount);
  const lineTotal = price * item.quantity;
  const variantCompareAt = item.product.node.variants?.edges?.[0]?.node?.compareAtPrice?.amount;
  const compareAt = variantCompareAt
    ? parseFloat(variantCompareAt)
    : (price > 0 ? Math.ceil((price * 1.45) / 10) * 10 : 0);
  const lineSave = (compareAt - price) * item.quantity;
  const isFree = price === 0;

  // Detect smartwatch — only one allowed in cart, no quantity changes
  const handle = item.product.node.handle || '';
  const isSmartwatch = item.product.node.productType === 'Smartwatch' ||
    item.product.node.tags?.includes('smartwatch') ||
    handle.includes('smartwatch');

  // Available size variants from the product (for size switcher)
  const sizeOption = item.selectedOptions.find(o => o.name === 'Size');
  const allVariants = item.product.node.variants?.edges || [];
  let sizeVariants = allVariants
    .map(v => {
      const sizeOpt = v.node.selectedOptions?.find(o => o.name === 'Size');
      return sizeOpt ? { id: v.node.id, size: sizeOpt.value, variant: v.node } : null;
    })
    .filter((v): v is { id: string; size: string; variant: any } => v !== null);

  // Synthesize all sizes if the product only has 1 variant registered (CHUNTA + Cloud Max)
  const isChunta = handle.startsWith('chunta-') && item.product.node.productType === 'Running Shoes';
  const isCloudMax = handle.startsWith('cloudmax-') && item.product.node.productType === 'Running Shoes';
  if ((isChunta || isCloudMax) && sizeVariants.length <= 1 && sizeOption) {
    const allSizes = ['7','7.5','8','8.5','9','9.5','10','10.5','11','11.5','12','13'];
    sizeVariants = allSizes.map(s => ({
      id: `${handle}-size-${s}`,
      size: s,
      variant: {
        id: `${handle}-size-${s}`,
        title: s,
        price: item.price,
        selectedOptions: [{ name: 'Size', value: s }],
      },
    }));
  }

  const hasSizeSwitcher = !!sizeOption && sizeVariants.length > 1;

  // Color switcher for sneakers (CHUNTA + Cloud Max)
  const colorPalette = isChunta
    ? CHUNTA_UPSELL_COLORS
    : isCloudMax
      ? CLOUDMAX_UPSELL_COLORS
      : [];
  const currentColorEntry = colorPalette.find(c => handle === c.handle);
  const hasColorSwitcher = (isChunta || isCloudMax) && !!currentColorEntry && colorPalette.length > 1;

  const handleColorChange = async (newHandle: string) => {
    const newColor = colorPalette.find(c => c.handle === newHandle);
    if (!newColor || newColor.handle === handle) return;
    const qty = item.quantity;
    const sizeVal = sizeOption?.value || '9';
    removeItem(item.variantId);

    if (isCloudMax) {
      // Match the upsell mapping format used elsewhere in the drawer
      const newProduct: ShopifyProduct = {
        node: {
          id: `cloudmax-upsell-${newColor.id}`,
          title: `Cloud Max — ${newColor.name}`,
          description: "Maximum Comfort Sneaker",
          handle: newColor.handle,
          vendor: "PANTHARI",
          productType: "Running Shoes",
          tags: ["cloudmax", "running"],
          images: { edges: [{ node: { url: newColor.image, altText: newColor.name } }] },
          variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/cloudmax-${newColor.id}-${sizeVal}`, title: sizeVal, price: item.price, compareAtPrice: { amount: String(compareAt || 249), currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: newColor.name }, { name: "Size", value: sizeVal }] } }] },
          options: [{ name: "Color", values: [newColor.name] }, { name: "Size", values: [sizeVal] }],
          priceRange: { minVariantPrice: item.price },
        },
      } as any;
      await addItem({
        product: newProduct,
        variantId: `gid://shopify/ProductVariant/cloudmax-${newColor.id}-${sizeVal}`,
        variantTitle: sizeVal,
        price: item.price,
        quantity: qty,
        selectedOptions: [
          { name: "Color", value: newColor.name },
          { name: "Size", value: sizeVal },
        ],
      });
      return;
    }

    // CHUNTA color swap
    const newProduct: ShopifyProduct = {
      node: {
        id: `chunta-${newColor.id}`,
        title: `CHUNTA — ${newColor.name}`,
        description: "Carbon Racing Shoe",
        handle: newColor.handle,
        vendor: "PANTHARI",
        productType: "Running Shoes",
        tags: ["chunta", "running"],
        images: { edges: [{ node: { url: newColor.image, altText: newColor.name } }] },
        variants: { edges: [{ node: { id: `${newColor.handle}-size-${sizeVal}`, title: sizeVal, price: item.price, compareAtPrice: { amount: String(compareAt || 269), currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: newColor.name }, { name: "Size", value: sizeVal }] } }] },
        options: [{ name: "Color", values: [newColor.name] }, { name: "Size", values: [sizeVal] }],
        priceRange: { minVariantPrice: item.price },
      },
    } as any;
    await addItem({
      product: newProduct,
      variantId: `${newColor.handle}-size-${sizeVal}`,
      variantTitle: sizeVal,
      price: item.price,
      quantity: qty,
      selectedOptions: [
        { name: "Color", value: newColor.name },
        { name: "Size", value: sizeVal },
      ],
    });
  };

  // Sunglasses color/version switcher
  const isSunglasses = item.product.node.productType === 'Sunglasses' ||
    item.product.node.tags?.includes('sunglasses') ||
    handle.startsWith('chunta-sunglasses-') ||
    handle === 'chunta-sunglasses';
  const isGiftSunglasses = handle === 'chunta-sunglasses' || (isSunglasses && item.product.node.productType === 'Gift');
  const sunglassesOptions = isSunglasses ? CHUNTA_EXTRA_UPSELLS.filter(e => e.id.startsWith('sunglasses-')) : [];
  const currentSunglassesId = isSunglasses
    ? (isGiftSunglasses
        ? (() => {
            const colorOpt = item.selectedOptions.find(so => so.name === 'Color')?.value?.toLowerCase() || '';
            return sunglassesOptions.find(o => o.id === `sunglasses-${colorOpt}`)?.id;
          })()
        : sunglassesOptions.find(o => item.product.node.title === o.title)?.id)
    : undefined;

  const handleSunglassesChange = async (newId: string) => {
    const opt = sunglassesOptions.find(o => o.id === newId);
    if (!opt || opt.id === currentSunglassesId) return;
    const qty = item.quantity;
    removeItem(item.variantId);

    if (isGiftSunglasses) {
      const colorName = opt.id.replace('sunglasses-', '');
      const colorLabel = colorName.charAt(0).toUpperCase() + colorName.slice(1);
      const STABLE_SG_VARIANT_ID = "gid://shopify/ProductVariant/chunta-sunglasses-gift";
      const giftProduct: ShopifyProduct = {
        node: {
          id: "gid://external/chunta-sunglasses-gift",
          title: "Performance Running Sunglasses",
          description: "FREE Gift",
          handle: "chunta-sunglasses",
          vendor: "PANTHARI",
          productType: "Gift",
          tags: ["gift", "sunglasses", "chunta"],
          images: { edges: [{ node: { url: opt.image, altText: `Running Sunglasses — ${colorLabel}` } }] },
          variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`, title: colorLabel, price: { amount: "0", currencyCode: "USD" }, compareAtPrice: { amount: "59.00", currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Color", value: colorLabel }] } }] },
          options: [{ name: "Color", values: [colorLabel] }],
          priceRange: { minVariantPrice: { amount: "0", currencyCode: "USD" } },
        },
      } as any;
      await addItem({
        product: giftProduct,
        variantId: STABLE_SG_VARIANT_ID,
        checkoutVariantId: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`,
        variantTitle: `FREE Gift 🎁 — ${colorLabel}`,
        price: { amount: "0", currencyCode: "USD" },
        quantity: qty,
        selectedOptions: [{ name: "Color", value: colorLabel }],
        isExternalProduct: true,
      });
      return;
    }

    const newProduct: ShopifyProduct = {
      node: {
        id: `chunta-upsell-${opt.id}`,
        title: opt.title,
        description: "",
        handle: `chunta-${opt.id}`,
        vendor: "PANTHARI",
        productType: "Sunglasses",
        tags: ["chunta", "sunglasses"],
        images: { edges: [{ node: { url: opt.image, altText: opt.title } }] },
        variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`, title: opt.title, price: { amount: opt.price, currencyCode: "USD" }, compareAtPrice: { amount: opt.compareAt, currencyCode: "USD" }, availableForSale: true, selectedOptions: [{ name: "Type", value: opt.title }] } }] },
        options: [{ name: "Type", values: [opt.title] }],
        priceRange: { minVariantPrice: { amount: opt.price, currencyCode: "USD" } },
      },
    } as any;
    await addItem({
      product: newProduct,
      variantId: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`,
      variantTitle: opt.title,
      price: { amount: opt.price, currencyCode: "USD" },
      quantity: qty,
      selectedOptions: [{ name: "Type", value: opt.title }],
      isExternalProduct: true,
      checkoutVariantId: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`,
    });
  };

  const handleSizeChange = async (newSize: string) => {
    if (newSize === sizeOption?.value) return;
    const newVariant = sizeVariants.find(v => v.size === newSize);
    if (!newVariant) return;
    const qty = item.quantity;
    removeItem(item.variantId);
    await addItem({
      product: item.product,
      variantId: newVariant.id,
      variantTitle: newVariant.variant.title || newSize,
      price: newVariant.variant.price || item.price,
      quantity: qty,
      selectedOptions: item.selectedOptions.map(o =>
        o.name === 'Size' ? { ...o, value: newSize } : o
      ),
      isExternalProduct: isChunta ? false : item.isExternalProduct,
    });
  };

  // Enforce single smartwatch in cart
  useEffect(() => {
    if (isSmartwatch && item.quantity > 1) {
      updateQuantity(item.variantId, 1);
    }
  }, [isSmartwatch, item.quantity, item.variantId, updateQuantity]);

  return (
    <div className="flex gap-3 p-3 bg-secondary rounded-xl">
      {/* Image */}
      <div className="w-[72px] h-[72px] bg-background overflow-hidden flex-shrink-0 rounded-lg">
        {item.product.node.images?.edges?.[0]?.node && (
          <img src={item.product.node.images.edges[0].node.url} alt={item.product.node.title} className="w-full h-full object-cover" />
        )}
      </div>
      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-sm leading-tight truncate">{item.product.node.title}</h4>
            {item.selectedOptions.filter(o =>
              (o.name !== 'Size' || !hasSizeSwitcher) &&
              (o.name !== 'Color' || !hasColorSwitcher) &&
              !(isSunglasses && o.name === 'Type')
            ).map((o) => (
              <p key={o.name} className="text-[11px] text-muted-foreground mt-0.5">
                {o.name}: {o.value}
              </p>
            ))}
            {hasColorSwitcher && (
              <div className="mt-1 flex items-center gap-1">
                <span className="text-[11px] text-muted-foreground">Color:</span>
                <select
                  value={currentColorEntry!.handle}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="text-[11px] font-semibold bg-background border border-border rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-foreground"
                >
                  {colorPalette.map(c => (
                    <option key={c.handle} value={c.handle}>{c.name}</option>
                  ))}
                </select>
              </div>
            )}
            {hasSizeSwitcher && (
              <div className="mt-1 flex items-center gap-1">
                <span className="text-[11px] text-muted-foreground">Size:</span>
                <select
                  value={sizeOption!.value}
                  onChange={(e) => handleSizeChange(e.target.value)}
                  className="text-[11px] font-semibold bg-background border border-border rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-foreground"
                >
                  {sizeVariants.map(v => (
                    <option key={v.id} value={v.size}>{v.size}</option>
                  ))}
                </select>
              </div>
            )}
            {isSunglasses && currentSunglassesId && (
              <div className="mt-1 flex items-center gap-1">
                <span className="text-[11px] text-muted-foreground">Color:</span>
                <select
                  value={currentSunglassesId}
                  onChange={(e) => handleSunglassesChange(e.target.value)}
                  className="text-[11px] font-semibold bg-background border border-border rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-foreground"
                >
                  {sunglassesOptions.map(o => (
                    <option key={o.id} value={o.id}>{o.title.split('—')[1]?.trim() || o.title}</option>
                  ))}
                </select>
              </div>
            )}
          </div>
          <button onClick={() => removeItem(item.variantId)} className="text-muted-foreground hover:text-foreground flex-shrink-0 p-0.5">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-end justify-between mt-2">
          {/* Quantity pill — hidden for smartwatch (limit 1) */}
          {isSmartwatch ? (
            <div className="text-[10px] font-semibold text-muted-foreground bg-background border border-border rounded-lg px-2.5 py-1.5">
              Limit 1 per order
            </div>
          ) : (
            <div className="flex items-center bg-background rounded-lg border border-border">
              <button className="px-2.5 py-1 disabled:opacity-30" disabled={isSunglasses} onClick={() => updateQuantity(item.variantId, item.quantity - 1)}>
                <Minus className="h-3 w-3" />
              </button>
              <span className="w-6 text-center text-xs font-semibold">{item.quantity}</span>
              <button className="px-2.5 py-1 disabled:opacity-30" disabled={isSunglasses} onClick={() => updateQuantity(item.variantId, item.quantity + 1)}>
                <Plus className="h-3 w-3" />
              </button>
            </div>
          )}
          {/* Price area */}
          <div className="text-right">
            {isFree ? (
              <>
                <p className="text-muted-foreground line-through text-xs">${(compareAt * item.quantity).toFixed(2)}</p>
                <p className="font-extrabold text-[15px]" style={{ color: "#389458" }}>FREE 🎁</p>
                <p className="text-[10px] font-bold">
                  Save <span className="text-foreground">${(compareAt * item.quantity).toFixed(2)}</span>
                </p>
              </>
            ) : (
              <>
                <p className="text-muted-foreground line-through text-xs">${(compareAt * item.quantity).toFixed(2)}</p>
                <p className="font-extrabold text-[15px]" style={{ color: "#389458" }}>${lineTotal.toFixed(2)}</p>
                <p className="text-[10px] font-bold">
                  Save <span className="text-foreground">${lineSave.toFixed(2)}</span>
                </p>
              </>
            )}
           </div>
        </div>
        <LowStockBadge seed1={item.variantId.charCodeAt(item.variantId.length - 1)} seed2={item.variantId.charCodeAt(item.variantId.length - 2)} />
      </div>
    </div>
  );
};

/* ── Main Cart Drawer ── */
export const CartDrawer = () => {
  const { items, isLoading, getCheckoutUrl, isOpen, setIsOpen, hasHydrated } = useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + parseFloat(item.price.amount) * item.quantity, 0);
  const hasChunta = items.some(i => i.product.node.handle?.startsWith('chunta-') || i.product.node.tags?.includes('chunta'));
  let savings = 0;
  if (hasChunta) {
    const { unlocked, discountAmount } = getValueDiscountInfo(totalPrice);
    if (unlocked) savings = discountAmount;
  } else {
    const { currentDiscount } = getDiscountInfo(totalItems);
    if (currentDiscount > 0) savings = totalPrice * (currentDiscount / 100);
  }
  const finalPrice = Math.max(0, totalPrice - savings);

  const handleCheckout = () => {
    const currency = useLocaleStore.getState().currency;
    const checkoutUrl = getCheckoutUrl(currency === 'EUR' ? { currency: 'EUR' } : undefined);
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
            {!hasHydrated
              ? "Loading your cart..."
              : totalItems === 0
                ? "Your cart is empty"
                : `${totalItems} item${totalItems !== 1 ? "s" : ""}`}
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col flex-1 pt-4 min-h-0">
          {!hasHydrated ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : items.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground text-sm">Your cart is empty</p>
              </div>
            </div>
          ) : (
            <>
              {(() => {
                const hasChunta = items.some(i => i.product.node.handle?.startsWith('chunta-') || i.product.node.tags?.includes('chunta'));
                const hasCloudMax = items.some(i => i.product.node.handle?.startsWith('cloudmax-') || i.product.node.tags?.includes('cloudmax'));
                if (hasChunta) return <ValueIncentiveBar subtotal={totalPrice} />;
                if (hasCloudMax) {
                  const cloudMaxPairs = items
                    .filter(i => (i.product.node.handle?.startsWith('cloudmax-') || i.product.node.tags?.includes('cloudmax')) && i.product.node.productType === 'Running Shoes')
                    .reduce((sum, i) => sum + i.quantity, 0);
                  return <CloudMaxIncentiveBar cloudMaxPairs={cloudMaxPairs} />;
                }
                return <IncentiveBar totalItems={totalItems} />;
              })()}

              <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-3 mt-2">
                {items.map((item) => (
                  <CartItem key={item.variantId} item={item} />
                ))}
                <UpsellCarousel />
              </div>

              <div className="flex-shrink-0 space-y-2.5 pt-4 border-t border-border">
                <div className="flex justify-between items-center">
                  <span className="uppercase tracking-[0.1em] text-sm font-semibold">Total</span>
                  <div className="text-right flex items-baseline gap-2">
                    {savings > 0 && (
                      <span className="text-xs text-muted-foreground line-through">${totalPrice.toFixed(2)}</span>
                    )}
                    <span className="text-xl font-extrabold">${finalPrice.toFixed(2)}</span>
                  </div>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full flex items-center justify-center gap-2 text-white font-bold text-sm uppercase tracking-wider py-3.5 rounded-full transition-all hover:brightness-110 disabled:opacity-50"
                  style={{ background: "linear-gradient(135deg, #389458, #2d7a47)" }}
                  disabled={isLoading}
                >
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>
                    <Lock className="w-4 h-4" /> SECURE CHECKOUT
                  </>}
                </button>
                <div className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
                  <ShieldCheck className="w-3 h-3" />
                  <span>SSL Encrypted · Safe & Secure Payment</span>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
