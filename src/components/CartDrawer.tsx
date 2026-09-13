import React, { useState, useEffect, useRef, useCallback } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingCart, Minus, Plus, Trash2, Loader2, ChevronLeft, ChevronRight, ShieldCheck, Lock, Gift, Tag } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { addInsolesOnly, addSocksOnly } from "@/lib/addInsolesAndSocks";
import { trackInitiateCheckout } from "@/lib/fbPixel";
import { storefrontApiRequest, PRODUCTS_QUERY, ShopifyProduct } from "@/lib/shopify";
import { externalProducts, externalProductToShopifyFormat } from "@/data/externalProducts";
import { CHUNTA_PROMO_VARIANTS, MND_001_PROMO_79_VARIANTS, MND_001_PANTHAR_OFICIAL_HANDLES, getRotatedMndVariantId } from "@/lib/checkoutMapping";
import { formatPrice } from "@/lib/currency";
import { homeProducts, homeProductToShopifyFormat } from "@/data/homeProducts";
import { LowStockBadge } from "@/components/LowStockBadge";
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
import shippingProtectionImg from "@/assets/shipping-protection.webp";
import insolesUltraMaxImg from "@/assets/insoles-ultra-max.jpeg";
import cloudComfortSocksImg from "@/assets/cloud-comfort-socks.png";
import { navigateSameTab } from "@/lib/navigateSameTab";

const SHIPPING_PROTECTION = {
  variantId: "gid://shopify/ProductVariant/47954689392898",
  handle: "kaching-cart-toggle",
  price: 8.9,
  title: "Shipping Protection",
};

const INSOLES_UPSELL = {
  variantId: "gid://shopify/ProductVariant/47954698010882",
  handle: "4d-cloud-comfort-insoles",
  price: 18.9,
  title: "Ultra Max Comfort Insoles",
};

const SOCKS_UPSELL = {
  variantId: "gid://shopify/ProductVariant/47954697322754",
  handle: "cloud-comfort-socks-6pack",
  price: 12.9,
  title: "6x Pairs of Cloud Comfort Socks",
};

/* ── Insoles Upsell Toggle ── */
const InsolesUpsellToggle = ({ useEuro }: { useEuro: boolean }) => {
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const isLoading = useCartStore((s) => s.isLoading);

  const insoleInCart = items.find((i) => (i.product.node.handle || "") === "4d-cloud-comfort-insoles");
  const checked = !!insoleInCart;

  const toggle = async () => {
    if (checked && insoleInCart) {
      removeItem(insoleInCart.variantId);
      return;
    }
    const shoeSize =
      items.find((i) => i.product.node.productType === "Running Shoes")?.selectedOptions.find((o) => o.name === "Size")?.value || "9";
    await addInsolesOnly(addItem, shoeSize);
  };

  const priceLabel = useEuro
    ? `€${(INSOLES_UPSELL.price * 0.93).toFixed(2)}`
    : `$${INSOLES_UPSELL.price.toFixed(2)}`;
  const compareLabel = useEuro ? `€${(59 * 0.93).toFixed(2)}` : `$59.00`;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isLoading}
      className={`w-full flex items-center gap-2 rounded-lg border p-1.5 transition-all text-left ${
        checked
          ? "border-emerald-500 bg-emerald-50"
          : "border-dashed border-orange-300 bg-orange-50 hover:border-orange-400"
      }`}
    >
      <div className="w-14 h-14 rounded-md bg-background overflow-hidden flex-shrink-0">
        <img src={insolesUltraMaxImg} alt={INSOLES_UPSELL.title} className="w-full h-full object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <Gift className="w-3 h-3 text-emerald-600 flex-shrink-0" />
          <p className="text-[11px] font-extrabold leading-tight truncate">Ultra Max Comfort Insoles</p>
        </div>
        <p className="text-[9px] text-muted-foreground leading-tight truncate">
          4D cloud foam — all-day comfort.
        </p>
        <div className="flex items-baseline gap-1 mt-0.5">
          <span className="text-[11px] font-extrabold text-emerald-700">{priceLabel}</span>
          <span className="text-[9px] text-muted-foreground line-through">{compareLabel}</span>
        </div>
      </div>
      <div className="flex items-center flex-shrink-0">
        <div
          className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
            checked ? "bg-emerald-500 border-emerald-500" : "bg-background border-muted-foreground/40"
          }`}
        >
          {checked && (
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M2 6l3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
    </button>
  );
};

/* ── Shipping Protection Toggle ── */
const ShippingProtectionToggle = ({ useEuro }: { useEuro: boolean }) => {
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const isLoading = useCartStore((s) => s.isLoading);

  const checked = items.some((i) => i.variantId === SHIPPING_PROTECTION.variantId);

  const toggle = async () => {
    if (checked) {
      removeItem(SHIPPING_PROTECTION.variantId);
      return;
    }
    const product: ShopifyProduct = {
      node: {
        id: SHIPPING_PROTECTION.variantId,
        title: SHIPPING_PROTECTION.title,
        description: "Protect your order from being lost or damaged.",
        handle: SHIPPING_PROTECTION.handle,
        vendor: "PANTHARI",
        productType: "Service",
        tags: ["shipping-protection"],
        images: { edges: [{ node: { url: shippingProtectionImg, altText: SHIPPING_PROTECTION.title } }] },
        variants: {
          edges: [{
            node: {
              id: SHIPPING_PROTECTION.variantId,
              title: "Default",
              price: { amount: String(SHIPPING_PROTECTION.price), currencyCode: "USD" },
              compareAtPrice: null,
              availableForSale: true,
              selectedOptions: [],
            },
          }],
        },
        options: [],
        priceRange: { minVariantPrice: { amount: String(SHIPPING_PROTECTION.price), currencyCode: "USD" } },
      },
    } as any;
    await addItem({
      product,
      variantId: SHIPPING_PROTECTION.variantId,
      checkoutVariantId: SHIPPING_PROTECTION.variantId,
      variantTitle: "Default",
      price: { amount: String(SHIPPING_PROTECTION.price), currencyCode: "USD" },
      quantity: 1,
      selectedOptions: [],
      isExternalProduct: true,
    });
  };

  const priceLabel = useEuro
    ? `€${(SHIPPING_PROTECTION.price * 0.93).toFixed(2)}`
    : `$${SHIPPING_PROTECTION.price.toFixed(2)}`;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isLoading}
      className={`w-full flex items-center gap-2 rounded-lg border p-1.5 transition-all text-left ${
        checked
          ? "border-emerald-500 bg-emerald-50"
          : "border-dashed border-border bg-secondary/50 hover:border-foreground/40"
      }`}
    >
      <div className="w-9 h-9 rounded-md bg-background overflow-hidden flex-shrink-0">
        <img src={shippingProtectionImg} alt="Shipping Protection" className="w-full h-full object-contain" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <ShieldCheck className="w-3 h-3 text-emerald-600 flex-shrink-0" />
          <p className="text-[11px] font-extrabold leading-tight truncate">Shipping Protection</p>
        </div>
        <p className="text-[9px] text-muted-foreground leading-tight truncate">
          Protect your order from being lost or damaged.
        </p>
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <span className="text-[11px] font-extrabold">{priceLabel}</span>
        <div
          className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
            checked ? "bg-emerald-500 border-emerald-500" : "bg-background border-muted-foreground/40"
          }`}
        >
          {checked && (
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M2 6l3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
    </button>
  );
};

/* ── Cloud Comfort Socks Toggle ── */
const SocksUpsellToggle = ({ useEuro }: { useEuro: boolean }) => {
  const items = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const removeItem = useCartStore((s) => s.removeItem);
  const isLoading = useCartStore((s) => s.isLoading);

  const socksInCart = items.find((i) => (i.product.node.handle || "") === "cloud-comfort-socks-6pack");
  const checked = !!socksInCart;

  const toggle = async () => {
    if (checked && socksInCart) {
      removeItem(socksInCart.variantId);
      return;
    }
    await addSocksOnly(addItem);
  };

  const priceLabel = useEuro
    ? `€${(SOCKS_UPSELL.price * 0.93).toFixed(2)}`
    : `$${SOCKS_UPSELL.price.toFixed(2)}`;
  const compareLabel = useEuro ? `€${(36.9 * 0.93).toFixed(2)}` : `$36.90`;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={isLoading}
      className={`w-full flex items-center gap-2 rounded-lg border p-1.5 transition-all text-left ${
        checked
          ? "border-emerald-500 bg-emerald-50"
          : "border-dashed border-orange-300 bg-orange-50 hover:border-orange-400"
      }`}
    >
      <div className="w-14 h-14 rounded-md bg-background overflow-hidden flex-shrink-0">
        <img src={cloudComfortSocksImg} alt={SOCKS_UPSELL.title} className="w-full h-full object-contain" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1">
          <Gift className="w-3 h-3 text-emerald-600 flex-shrink-0" />
          <p className="text-[11px] font-extrabold leading-tight truncate">{SOCKS_UPSELL.title}</p>
        </div>
        <p className="text-[9px] font-semibold text-muted-foreground leading-tight">One Size Fits All</p>
        <p className="text-[9px] text-muted-foreground leading-tight truncate">
          Breathable cushioned ankle socks — 6 pairs.
        </p>
        <div className="flex items-baseline gap-1 mt-0.5">
          <span className="text-[11px] font-extrabold text-emerald-700">{priceLabel}</span>
          <span className="text-[9px] text-muted-foreground line-through">{compareLabel}</span>
        </div>
      </div>
      <div className="flex items-center flex-shrink-0">
        <div
          className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
            checked ? "bg-emerald-500 border-emerald-500" : "bg-background border-muted-foreground/40"
          }`}
        >
          {checked && (
            <svg viewBox="0 0 12 12" className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M2 6l3 3 5-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
    </button>
  );
};

const CHUNTA_UPSELL_COLORS = [
  { id: "white-blue", name: "Arctic Blue", image: chuntaWhiteBlue, handle: "chunta-arctic-blue", variantId: "59391001952337" },
  { id: "beige-orange", name: "Flame Red", image: chuntaBeigeOrange, handle: "chunta-flame-red", variantId: "59391001559121" },
  { id: "green", name: "Neon Green", image: chuntaGreen, handle: "chunta-neon-green", variantId: "59391001165905" },
  { id: "mint-purple", name: "Blue Ice", image: chuntaMintPurple, handle: "chunta-blue-ice", variantId: "59391000772689" },
  { id: "orange", name: "Sunset", image: chuntaOrange, handle: "chunta-flame-red", variantId: "59391001559121" },
];

const CHUNTA_EXTRA_UPSELLS: Array<{ id: string; title: string; image: string; price: string; tag: string; shopifyVariantId: string }> = [
  { id: "sunglasses-white", title: "Running Sunglasses — White", image: sunglassesWhite, price: "59.00", tag: "New", shopifyVariantId: "59660168200273" },
  { id: "sunglasses-pink", title: "Running Sunglasses — Pink", image: sunglassesPink, price: "59.00", tag: "New", shopifyVariantId: "59660175048785" },
  { id: "sunglasses-black", title: "Running Sunglasses — Black", image: sunglassesBlack, price: "59.00", tag: "New", shopifyVariantId: "59660181340241" },
];

const CLOUDMAX_UPSELL_COLORS = [
  { id: "white", name: "Pure White", image: cmWhite, handle: "cloudmax-pure-white", variantId: "43210000000001" },
  { id: "black", name: "Stealth Black", image: cmBlack, handle: "cloudmax-stealth-black", variantId: "43210000000002" },
  { id: "lake-blue", name: "Lake Mint", image: cmLakeBlue, handle: "cloudmax-lake-mint", variantId: "43210000000003" },
  { id: "gray", name: "Volt Gray", image: cmGray, handle: "cloudmax-volt-gray", variantId: "43210000000004" },
  { id: "brown", name: "Earth Brown", image: cmBrown, handle: "cloudmax-earth-brown", variantId: "43210000000005" },
  
];

const isCloudMaxCartItem = (item: { product: ShopifyProduct }) =>
  item.product.node.handle?.startsWith('cloudmax-') || item.product.node.tags?.includes('cloudmax');

const shouldShowCartInGbp = (items: Array<{ product: ShopifyProduct }>) =>
  items.some(isCloudMaxCartItem);

const formatCartPrice = (amount: number, useGbp: boolean) =>
  useGbp ? `£${amount.toFixed(2)}` : `$${amount.toFixed(2)}`;

const CLOUDMAX_CART_PRICE = 79;

const isCloudMaxShoe = (item: { product: ShopifyProduct }) =>
  (item.product.node.handle || '').startsWith('cloudmax-') &&
  item.product.node.productType === 'Running Shoes' &&
  !(item.product.node.handle || '').startsWith('cloudmax-upsell-');

const isCloudMaxUpsellShoe = (item: { product: ShopifyProduct }) =>
  (item.product.node.handle || '').startsWith('cloudmax-upsell-');

const getCartItemUnitPrice = (
  item: { product: ShopifyProduct; price: { amount: string }; variantId: string },
  allItems?: Array<{ product: ShopifyProduct; price: { amount: string }; variantId: string }>
) => {
  const handle = item.product.node.handle || '';
  if (handle.startsWith('cloudmax-upsell-')) return 49;
  if (handle.startsWith('cloudmax-') && item.product.node.productType === 'Running Shoes') return CLOUDMAX_CART_PRICE;
  // CHUNTA: main shoe $129, upsell pairs = FREE ($0). Anti-burla in cartStore
  // ensures at least one main paid pair always remains when free pairs exist.
  if (handle.startsWith('chunta-') && item.product.node.productType === 'Running Shoes') {
    const isUpsell = (item.variantId || '').includes('upsell-');
    if (isUpsell) {
      const stored = parseFloat(item.price.amount);
      return isNaN(stored) ? 0 : stored;
    }
    return 129;
  }
  return parseFloat(item.price.amount);
};

/* ── Chunta Upsell Card (single colorway, with size picker) ── */
const CHUNTA_UPSELL_SIZES = ['7','7.5','8','8.5','9','9.5','10','10.5','11','11.5','12','13'];
const normalizeShoeSize = (size: string) => size.replace(/^US\s*/i, '').trim();
const ChuntaUpsellCard = ({
  color,
  defaultSize,
  isLoading,
  addItem,
}: {
  color: typeof CHUNTA_UPSELL_COLORS[number];
  defaultSize: string;
  upsellPrice?: number;
  original?: number;
  isLoading: boolean;
  addItem: ReturnType<typeof useCartStore.getState>["addItem"];
}) => {
  const [size, setSize] = useState(normalizeShoeSize(defaultSize));
  useEffect(() => { setSize(normalizeShoeSize(defaultSize)); }, [defaultSize]);

  const ORIGINAL = 129;
  const product: ShopifyProduct = {
    node: {
      id: `chunta-upsell-${color.id}`,
      title: `Panthari Ultra-Confort - ${color.name}`,
      description: "FREE Bonus Pair",
      handle: color.handle,
      vendor: "PANTHARI",
      productType: "Running Shoes",
      tags: ["chunta", "running", "free-pair"],
      images: { edges: [{ node: { url: color.image, altText: color.name } }] },
      variants: {
        edges: [
          {
            node: {
              id: `gid://shopify/ProductVariant/upsell-${color.id}-${size}`,
              title: size,
              price: { amount: "0", currencyCode: "USD" },
              compareAtPrice: { amount: String(ORIGINAL), currencyCode: "USD" },
              availableForSale: true,
              selectedOptions: [{ name: "Color", value: color.name }, { name: "Size", value: size }],
            },
          },
        ],
      },
      options: [{ name: "Color", values: [color.name] }, { name: "Size", values: [size] }],
      priceRange: { minVariantPrice: { amount: "0", currencyCode: "USD" } },
    },
  } as any;
  const variant = product.node.variants.edges[0].node;

  return (
    <div className="snap-start flex-shrink-0 w-[108px] rounded-lg border-2 border-emerald-400 bg-gradient-to-br from-emerald-50 to-teal-50 overflow-hidden flex flex-col relative">
      <span className="absolute top-1 left-1 z-10 text-[8px] font-extrabold bg-emerald-600 text-white px-1 py-0.5 rounded">
        FREE 🎁
      </span>
      <div className="px-1 pt-1 pb-1 flex-1 flex flex-col">
        <div className="aspect-square w-full rounded-md bg-background overflow-hidden border border-gray-200 mb-1">
          <img src={color.image} alt={color.name} className="w-full h-full object-cover" loading="lazy" />
        </div>
        <p className="text-[10px] font-extrabold leading-tight truncate">{color.name}</p>
        <div className="flex items-baseline gap-1 mt-0.5 flex-wrap">
          <span className="text-[11px] font-extrabold text-emerald-700">FREE</span>
          <span className="text-[9px] text-muted-foreground line-through">${ORIGINAL}</span>
        </div>
        <div className="mt-1 flex items-center gap-1">
          <span className="text-[8px] text-muted-foreground">Size:</span>
          <select
            value={size}
            onChange={(e) => setSize(e.target.value)}
            className="flex-1 text-[9px] font-semibold bg-background border border-border rounded px-1 py-0.5 focus:outline-none focus:ring-1 focus:ring-foreground"
          >
            {CHUNTA_UPSELL_SIZES.map(s => (
              <option key={s} value={s}>US {s}</option>
            ))}
          </select>
        </div>
        <button
          onClick={async () => {
            const promoId = CHUNTA_PROMO_VARIANTS[color.id]?.[size];
            await addItem({
              product,
              variantId: variant.id,
              variantTitle: variant.title,
              price: variant.price,
              quantity: 1,
              selectedOptions: variant.selectedOptions || [],
              isExternalProduct: false,
              ...(promoId ? { checkoutVariantId: `gid://shopify/ProductVariant/${promoId}` } : {}),
            });
          }}
          disabled={isLoading}
          className="mt-1 w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold py-1 rounded-full inline-flex items-center justify-center gap-1 transition-colors disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <><Plus className="w-2.5 h-2.5" /> Add FREE</>}
        </button>
      </div>
    </div>
  );
};

/* ── Chunta Achievements (stacked "unlock another pair" offers) ── */
const ChuntaAchievements = ({ useEuro = false }: { useEuro?: boolean }) => {
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const cartItems = useCartStore((s) => s.items);

  const hasChuntaShoeMain = cartItems.some(
    (i) =>
      i.product.node.handle?.startsWith("chunta-") &&
      i.product.node.productType === "Running Shoes" &&
      !(i.variantId || "").includes("upsell-")
  );
  if (!hasChuntaShoeMain) return null;

  const chuntaCartItem = cartItems.find((i) => i.product.node.handle?.startsWith("chunta-"));
  const selectedSize = normalizeShoeSize(
    chuntaCartItem?.selectedOptions.find((o) => o.name === "Size")?.value ||
    chuntaCartItem?.variantTitle ||
    "9"
  );

  // Count chunta sneakers already in cart (any kind)
  const chuntaInCart = cartItems
    .filter((i) => i.product.node.handle?.startsWith("chunta-") && i.product.node.productType === "Running Shoes")
    .reduce((sum, i) => sum + i.quantity, 0);

  const available = CHUNTA_UPSELL_COLORS.slice(0, 4);

  if (available.length === 0) return null;

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between mb-1 px-0.5">
        <span className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700">🎁 Add another FREE pair</span>
        <span className="text-[9px] text-muted-foreground">Swipe →</span>
      </div>
      <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory pb-1 -mx-1 px-1 scrollbar-hide">
        {available.map((c) => (
          <ChuntaUpsellCard
            key={c.id}
            color={c}
            defaultSize={selectedSize}
            isLoading={isLoading}
            addItem={addItem}
          />
        ))}
      </div>
    </div>
  );
};

/* ── Sunglasses Upsell (compact, top of cart) ── */
const SunglassesUpsellCompact = () => {
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const cartItems = useCartStore((s) => s.items);

  const hasChunta = cartItems.some(
    (i) => i.product.node.handle?.startsWith("chunta-") && i.product.node.productType === "Running Shoes"
  );
  const hasSunglasses = cartItems.some(
    (i) =>
      i.product.node.productType === "Sunglasses" ||
      i.product.node.tags?.includes("sunglasses") ||
      (i.product.node.handle || "").startsWith("chunta-sunglasses")
  );
  const onChuntaPage = typeof window !== "undefined" && window.location.pathname.startsWith("/chunta");
  if (!onChuntaPage || !hasChunta || hasSunglasses) return null;

  const options = CHUNTA_EXTRA_UPSELLS.filter((e) => e.id.startsWith("sunglasses-"));

  const handleAdd = async (opt: typeof options[number]) => {
    const product: ShopifyProduct = {
      node: {
        id: `gid://external/${opt.id}`,
        title: opt.title,
        description: "Performance Running Sunglasses",
        handle: opt.id,
        vendor: "PANTHARI",
        productType: "Sunglasses",
        tags: ["chunta", "sunglasses"],
        images: { edges: [{ node: { url: opt.image, altText: opt.title } }] },
        variants: {
          edges: [
            {
              node: {
                id: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`,
                title: opt.title,
                price: { amount: opt.price, currencyCode: "USD" },
                compareAtPrice: null,
                availableForSale: true,
                selectedOptions: [{ name: "Type", value: opt.title }],
              },
            },
          ],
        },
        options: [{ name: "Type", values: [opt.title] }],
        priceRange: { minVariantPrice: { amount: opt.price, currencyCode: "USD" } },
      },
    } as any;
    await addItem({
      product,
      variantId: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`,
      variantTitle: opt.title,
      price: { amount: opt.price, currencyCode: "USD" },
      quantity: 1,
      selectedOptions: [{ name: "Type", value: opt.title }],
      isExternalProduct: true,
      checkoutVariantId: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`,
    } as any);
  };

  return (
    <div className="rounded-lg border border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 px-2 py-1.5 mb-1">

      <div className="flex gap-1.5">
        {options.map((o) => (
          <button
            key={o.id}
            onClick={() => handleAdd(o)}
            disabled={isLoading}
            className="flex-1 flex items-center gap-1 bg-white border border-amber-200 hover:border-amber-500 rounded-md px-1 py-1 transition-colors disabled:opacity-50"
          >
            <img src={o.image} alt={o.title} className="w-7 h-7 object-contain flex-shrink-0" />
            <Plus className="w-3 h-3 text-amber-700" />
          </button>
        ))}
      </div>
    </div>
  );
};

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
      !i.product.node.tags?.includes("cellulift") &&
      !i.product.node.handle?.startsWith("chunta-") &&
      !i.product.node.handle?.startsWith("cloudmax-") &&
      !i.product.node.handle?.startsWith("cellulift")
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
        const isOnCelluLiftPage = window.location.pathname.includes('cellulift');
        const hasCelluLiftItems = cartItems.some(i => i.product.node.handle?.startsWith('cellulift') || i.product.node.tags?.includes('cellulift'));
        // CelluLift: no upsells at all (must run before mind/external check)
        if (isOnCelluLiftPage || hasCelluLiftItems) {
          setProducts([]);
          return;
        }
        // CHANEL Sneakers: no upsells at all
        const isOnChanelSneakersPage = window.location.pathname.includes('chanel-sneakers');
        const hasChanelSneakersItems = cartItems.some(i => i.product.node.handle === 'chanel-sneakers');
        if (isOnChanelSneakersPage || hasChanelSneakersItems) {
          setProducts([]);
          return;
        }

        // REVYVE: only show the Botanical Serum as upsell (no shoes / other categories)
        const isOnRevyvePage = window.location.pathname.includes('revyve');
        const hasRevyveItems = cartItems.some(i => i.product.node.tags?.includes('revyve') || i.product.node.handle?.startsWith('revyve-'));
        if (isOnRevyvePage || hasRevyveItems) {
          const hasSerum = cartItems.some(i => i.product.node.handle === 'revyve-serum');
          if (hasSerum) { setProducts([]); return; }
          const serumGid = `gid://shopify/ProductVariant/59677942480977`;
          const serumUpsell: ShopifyProduct = {
            node: {
              id: "gid://external/revyve-serum",
              title: "Botanical Hair Support Serum",
              description: "Boost hair growth with our botanical serum",
              handle: "revyve-serum",
              vendor: "Revyve",
              productType: "Hair Care",
              tags: ["revyve", "serum"],
              images: { edges: [{ node: { url: "/__l5e/assets-v1/revyve/serum.png", altText: "Serum" } }] },
              variants: { edges: [{ node: { id: serumGid, title: "Default", price: { amount: "29.00", currencyCode: "USD" }, compareAtPrice: { amount: "49.00", currencyCode: "USD" }, availableForSale: true, selectedOptions: [] } }] },
              options: [],
              priceRange: { minVariantPrice: { amount: "29.00", currencyCode: "USD" } },
            },
          } as any;
          // Pull serum image URL from asset pointer at runtime
          try {
            const mod = await import("@/assets/revyve/serum.png.asset.json");
            (serumUpsell.node.images.edges[0].node as any).url = (mod as any).default?.url || (mod as any).url;
          } catch {}
          setProducts([serumUpsell]);
          return;
        }
        const hasMindItems = cartItems.some(i => i.isExternalProduct && !i.product.node.tags?.includes('ring') && !i.product.node.tags?.includes('cellulift') && !i.product.node.handle?.startsWith('cellulift'));
        const isOnMindPage = window.location.pathname.includes('nike-mind');
        const isOnRingPage = window.location.pathname.includes('ring');

        const isOnChuntaPage = window.location.pathname.includes('chunta');
        const hasChuntaItems = cartItems.some(i => i.product.node.handle?.startsWith('chunta-') || i.product.node.tags?.includes('chunta'));

        const isOnCloudMaxPage = window.location.pathname.includes('cloud-max');
        const hasCloudMaxItems = cartItems.some(i => i.product.node.handle?.startsWith('cloudmax-') || i.product.node.tags?.includes('cloudmax'));

        // CLOUD MAX upsell: show other Cloud Max colorways at £49
        if (hasCloudMaxItems || isOnCloudMaxPage) {
          const cmCartItem = cartItems.find(i => i.product.node.handle?.startsWith('cloudmax-') && i.product.node.productType === 'Running Shoes');
          const selectedSize = cmCartItem?.selectedOptions.find(o => o.name === 'Size')?.value
            || cmCartItem?.variantTitle
            || '9';
          const sizeNorm = selectedSize.replace(/^US\s*/i, '');

          const cmShoeUpsells: ShopifyProduct[] = CLOUDMAX_UPSELL_COLORS
            .filter(c => !cartItems.some(it => it.product.node.handle === c.handle || it.product.node.handle === `cloudmax-upsell-${c.id}`))
            .map(c => ({
              node: {
                id: `cloudmax-upsell-${c.id}`,
                title: `Cloud Max — ${c.name}`,
                description: "Maximum Comfort Sneaker",
                handle: `cloudmax-upsell-${c.id}`,
                vendor: "PANTHARI",
                productType: "Running Shoes",
                tags: ["cloudmax", "running"],
                images: { edges: [{ node: { url: c.image, altText: c.name } }] },
                variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/cloudmax-upsell-${c.id}-${sizeNorm}`, title: sizeNorm, price: { amount: "49.00", currencyCode: "USD" }, compareAtPrice: null, availableForSale: true, selectedOptions: [{ name: "Color", value: c.name }, { name: "Size", value: sizeNorm }] } }] },
                options: [{ name: "Color", values: [c.name] }, { name: "Size", values: [sizeNorm] }],
                priceRange: { minVariantPrice: { amount: "49.00", currencyCode: "USD" } },
              },
            } as any));

          setProducts(cmShoeUpsells);
          return;
        }

        // CHUNTA: rendered separately as ChuntaAchievements (stacked offer cards)
        if (hasChuntaItems || isOnChuntaPage) {
          setProducts([]);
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

        // If cart has Mind 001 items OR user is on Mind page, show Mind 001 upsells.
        // Migrated colorways (pantharioficialus.com) use their MAIN $99 variant.
        // Geode-teal still uses its PROMO $79 variant on pantharisportus.com.
        if (hasMindItems || isOnMindPage) {
          // Alias map: page handle → PROMO_79 key
          const promoHandleAlias: Record<string, string> = {
            'mnd-001-solar-red': 'mnd-001-red',
            'mnd-001-light-smoke-grey': 'mnd-001-grey',
            'mnd-001-blue': 'mnd-001-black-blue',
            'mnd-001-geode-teal': 'mnd-001-green',
          };
          const externalUpsells: ShopifyProduct[] = externalProducts
            .filter(p => {
              const promoKey = promoHandleAlias[p.handle] || p.handle;
              return !!MND_001_PROMO_79_VARIANTS[promoKey]
                || MND_001_PANTHAR_OFICIAL_HANDLES.has(p.handle);
            })
            .map(p => {
              const formatted: any = externalProductToShopifyFormat(p);
              const promoKey = promoHandleAlias[p.handle] || p.handle;
              const promoMap = MND_001_PROMO_79_VARIANTS[promoKey];
              const isOficial = MND_001_PANTHAR_OFICIAL_HANDLES.has(p.handle);
              const upsellUnitPrice = '79.00';
              formatted.node.variants.edges = formatted.node.variants.edges.map((e: any) => {
                const sizeOpt = e.node.selectedOptions?.find((o: any) => o.name === 'Size');
                const sizeVal = sizeOpt?.value;
                // Prefer PROMO_79 ID; otherwise use the rotated MAIN variant ($99).
                const promoId = promoMap?.[sizeVal];
                const mainId = !promoId && sizeVal ? getRotatedMndVariantId(p.handle, sizeVal) : null;
                const resolvedId = promoId || mainId;
                return {
                  node: {
                    ...e.node,
                    ...(resolvedId ? { id: `gid://shopify/ProductVariant/${resolvedId}` } : {}),
                    price: { amount: upsellUnitPrice, currencyCode: "USD" },
                    compareAtPrice: { amount: String(p.compareAt), currencyCode: "USD" },
                  },
                };
              });
              formatted.node.priceRange = { minVariantPrice: { amount: upsellUnitPrice, currencyCode: "USD" } };
              return formatted as ShopifyProduct;
            });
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

  const hasMindMainLocal = cartItems.some(
    (i) => (i.product.node.handle || "").startsWith("mnd-001-")
  );
  const headerLabel = hasMindMainLocal ? "🔥 Add another pair" : "Complete your order";

  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-2">
        <p className="text-[10px] uppercase tracking-widest font-bold text-muted-foreground">{headerLabel}</p>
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
          const variantCompare = parseFloat(variant?.compareAtPrice?.amount || "0");
          const isGift = p.node.productType === "Gift" || price === 0;
          const useEuro = shouldShowCartInGbp(cartItems) || p.node.handle?.startsWith('cloudmax-');

          const isMindUpsell = (p.node.tags?.includes('mnd-001') || (p.node.handle || '').startsWith('mnd-001-')) && hasMindMain;
          const compareUnit = variantCompare > price ? variantCompare : Math.round(price * 1.45);
          const discountPctBadge = compareUnit > price ? Math.round((1 - price / compareUnit) * 100) : 0;

          return (
            <div key={p.node.id} className="flex-shrink-0 w-[140px] snap-start bg-background border border-border rounded-xl overflow-hidden relative">
              {isMindUpsell && discountPctBadge > 0 && (
                <span className="absolute top-1 left-1 z-10 text-[9px] font-extrabold bg-orange-600 text-white px-1.5 py-0.5 rounded">
                  -{discountPctBadge}%
                </span>
              )}
              <div className="w-full aspect-square bg-secondary overflow-hidden">
                {image && <img src={image.url} alt={p.node.title} className="w-full h-full object-cover" loading="lazy" />}
              </div>
              <div className="p-2">
                <p className="text-[11px] font-semibold truncate">{p.node.title}</p>
                <div className="flex items-baseline gap-1 mt-0.5 flex-wrap">
                  {isGift ? (
                    <span className="text-[10px] font-bold text-orange-600">FREE</span>
                  ) : (
                    <>
                      <span className="text-[11px] font-extrabold text-emerald-700">{formatCartPrice(price, useEuro)}</span>
                      {compareUnit > price && (
                        <span className="text-[9px] text-muted-foreground line-through">{formatCartPrice(compareUnit, useEuro)}</span>
                      )}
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
                          const isMappedShoe = (p.node.handle?.startsWith('chunta-') || p.node.handle?.startsWith('cloudmax-')) && p.node.productType === 'Running Shoes';
                          await addItem({
                            product: p,
                            variantId: variant.id,
                            variantTitle: variant.title,
                            price: variant.price,
                            quantity: 1,
                            selectedOptions: variant.selectedOptions || [],
                            isExternalProduct: !isMappedShoe,
                            // Always pass variant.id as checkoutVariantId so the
                            // upsell PROMO_79 mapping isn't overridden by the
                            // store's MND rotation ($99) fallback.
                            checkoutVariantId: variant.id,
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
  const { updateQuantity, removeItem, addItem, items: allItems } = useCartStore();
  const baseUnitPrice = getCartItemUnitPrice(item, allItems);
  const handleEarly = item.product.node.handle || '';
  const isChuntaShoeLine = handleEarly.startsWith('chunta-') && item.product.node.productType === 'Running Shoes';
  const isMindShoeLine = handleEarly.startsWith('mnd-001-');
  const chuntaPairsAll = allItems
    .filter((i) => (i.product.node.handle || '').startsWith('chunta-') && i.product.node.productType === 'Running Shoes')
    .reduce((sum, i) => sum + i.quantity, 0);
  const chuntaPctLine = 0; // pricing already encoded per-item (main $99, upsell $59)
  const mindPairsAll = allItems
    .filter((i) => (i.product.node.handle || '').startsWith('mnd-001-'))
    .reduce((sum, i) => sum + i.quantity, 0);
  // No in-cart bundle discount for MND: each pair is already priced individually
  // (main $99 / upsell $79). Keeps the first pair at its full original price.
  const mindPctLine = 0;
  const price = baseUnitPrice;
  const baseLineTotal = baseUnitPrice * item.quantity;
  const lineTotal = price * item.quantity;

  const isFree = price === 0;
  const useEuro = isCloudMaxCartItem(item);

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
      return sizeOpt ? { id: v.node.id, size: normalizeShoeSize(sizeOpt.value), variant: v.node } : null;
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
  const currentColorEntry = colorPalette.find(c => handle === c.handle || (isChunta && handle === 'chunta-desert-flame' && c.handle === 'chunta-flame-red'));
  const hasColorSwitcher = (isChunta || isCloudMax) && !!currentColorEntry && colorPalette.length > 1;

  const handleColorChange = async (newHandle: string) => {
    const newColor = colorPalette.find(c => c.handle === newHandle);
    if (!newColor || newColor.handle === handle) return;
    const qty = item.quantity;
    const sizeVal = normalizeShoeSize(sizeOption?.value || item.variantTitle || '9');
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
          variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/cloudmax-${newColor.id}-${sizeVal}`, title: sizeVal, price: item.price, compareAtPrice: null, availableForSale: true, selectedOptions: [{ name: "Color", value: newColor.name }, { name: "Size", value: sizeVal }] } }] },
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

    // CHUNTA color swap — preserve upsell identity ($59) if current item is an upsell
    const isChuntaUpsell = isChunta && (item.variantId || '').includes('upsell-');
    if (isChuntaUpsell) {
      const promoId = CHUNTA_PROMO_VARIANTS[newColor.id]?.[sizeVal];
      const newVariantId = `gid://shopify/ProductVariant/upsell-${newColor.id}-${sizeVal}`;
      const newProduct: ShopifyProduct = {
        node: {
          id: `chunta-upsell-${newColor.id}`,
          title: `Panthari Ultra-Confort - ${newColor.name}`,
          description: "Carbon Racing Shoe",
          handle: newColor.handle,
          vendor: "PANTHARI",
          productType: "Running Shoes",
          tags: ["chunta", "running"],
          images: { edges: [{ node: { url: newColor.image, altText: newColor.name } }] },
          variants: { edges: [{ node: { id: newVariantId, title: sizeVal, price: item.price, compareAtPrice: null, availableForSale: true, selectedOptions: [{ name: "Color", value: newColor.name }, { name: "Size", value: sizeVal }] } }] },
          options: [{ name: "Color", values: [newColor.name] }, { name: "Size", values: [sizeVal] }],
          priceRange: { minVariantPrice: item.price },
        },
      } as any;
      await addItem({
        product: newProduct,
        variantId: newVariantId,
        variantTitle: sizeVal,
        price: item.price,
        quantity: qty,
        selectedOptions: [
          { name: "Color", value: newColor.name },
          { name: "Size", value: sizeVal },
        ],
        isExternalProduct: false,
        ...(promoId ? { checkoutVariantId: `gid://shopify/ProductVariant/${promoId}` } : {}),
      });
      return;
    }

    // CHUNTA color swap (main $99 item)
    const newProduct: ShopifyProduct = {
      node: {
        id: `chunta-${newColor.id}`,
        title: `Panthari Ultra-Confort - ${newColor.name}`,
        description: "Carbon Racing Shoe",
        handle: newColor.handle,
        vendor: "PANTHARI",
        productType: "Running Shoes",
        tags: ["chunta", "running"],
        images: { edges: [{ node: { url: newColor.image, altText: newColor.name } }] },
        variants: { edges: [{ node: { id: `${newColor.handle}-size-${sizeVal}`, title: sizeVal, price: item.price, compareAtPrice: null, availableForSale: true, selectedOptions: [{ name: "Color", value: newColor.name }, { name: "Size", value: sizeVal }] } }] },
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
        variants: { edges: [{ node: { id: `gid://shopify/ProductVariant/${opt.shopifyVariantId}`, title: opt.title, price: { amount: opt.price, currencyCode: "USD" }, compareAtPrice: null, availableForSale: true, selectedOptions: [{ name: "Type", value: opt.title }] } }] },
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
    const normalizedNewSize = normalizeShoeSize(newSize);
    const currentSize = normalizeShoeSize(sizeOption?.value || item.variantTitle || '');
    if (normalizedNewSize === currentSize) return;
    const newVariant = sizeVariants.find(v => v.size === newSize);
    if (!newVariant) return;
    const qty = item.quantity;

    // Preserve CHUNTA upsell identity ($59) when switching size — otherwise
    // the item gets re-resolved to the main $99 variant on checkout.
    const isChuntaUpsell = isChunta && (item.variantId || '').includes('upsell-');
    if (isChuntaUpsell) {
      const match = item.variantId.match(/upsell-(.+)-([\d.]+)$/);
      const colorId = match?.[1];
      const promoId = colorId ? CHUNTA_PROMO_VARIANTS[colorId]?.[normalizedNewSize] : undefined;
      const newVariantId = `gid://shopify/ProductVariant/upsell-${colorId}-${normalizedNewSize}`;
      removeItem(item.variantId);
      await addItem({
        product: item.product,
        variantId: newVariantId,
        variantTitle: normalizedNewSize,
        price: item.price,
        quantity: qty,
        selectedOptions: item.selectedOptions.map(o =>
          o.name === 'Size' ? { ...o, value: normalizedNewSize } : o
        ),
        isExternalProduct: false,
        ...(promoId ? { checkoutVariantId: `gid://shopify/ProductVariant/${promoId}` } : {}),
      });
      return;
    }

    removeItem(item.variantId);
    await addItem({
      product: item.product,
      variantId: handle.startsWith('mnd-001-') ? `${newVariant.id}::${normalizedNewSize}` : newVariant.id,
      variantTitle: normalizedNewSize,
      price: newVariant.variant.price || item.price,
      quantity: qty,
      selectedOptions: item.selectedOptions.map(o =>
        o.name === 'Size' ? { ...o, value: normalizedNewSize } : o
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

  const productHandle = item.product.node.handle || '';
  const isSneakerHandle =
    productHandle.startsWith('chunta-') ||
    productHandle.startsWith('cloudmax-') ||
    productHandle.startsWith('mnd-001');
  const isSunglassesProduct =
    item.product.node.productType === 'Sunglasses' ||
    item.product.node.tags?.includes('sunglasses') ||
    productHandle.startsWith('chunta-sunglasses') ||
    productHandle.startsWith('sunglasses-');
  const isSneaker =
    !isSunglassesProduct &&
    (item.product.node.productType === 'Running Shoes' || isSneakerHandle);
  const colorOpt = item.selectedOptions.find(o => o.name === 'Color')?.value;
  const rawVariant = item.variantTitle || '';
  const isPureSize = /^\s*\d+(\.\d+)?\s*(cm)?\s*$/i.test(rawVariant);
  const variantLabel = !rawVariant || isPureSize ? '' : rawVariant;
  const titleColor = item.product.node.title?.includes(' - ')
    ? item.product.node.title.split(' - ').pop()?.trim()
    : item.product.node.title;
  const sneakerColor = colorOpt || titleColor || variantLabel || '';
  const displayName = isSneaker
    ? `SNEAKERS ${sneakerColor}`.trim()
    : item.product.node.title;

  // Compact gift-style render for sunglasses (paid or free)
  if (isSunglasses) {
    const sgColor = item.selectedOptions.find(o => o.name === 'Color')?.value
      || item.product.node.title?.split('—').pop()?.trim()
      || '';
    const lineTotal = parseFloat(item.price.amount) * item.quantity;
    return (
      <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg border border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50">
        <div className="w-9 h-9 bg-white rounded-md overflow-hidden flex-shrink-0 border border-emerald-200">
          {item.product.node.images?.edges?.[0]?.node && (
            <img src={item.product.node.images.edges[0].node.url} alt="Sunglasses" className="w-full h-full object-contain" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-emerald-800 flex items-center gap-1">
            🕶️ Sunglasses {sgColor && <span className="text-emerald-700/80 normal-case font-bold">· {sgColor}</span>}
          </p>
          {isSunglasses && currentSunglassesId && sunglassesOptions.length > 0 && (
            <select
              value={currentSunglassesId}
              onChange={(e) => handleSunglassesChange(e.target.value)}
              className="mt-0.5 text-[10px] bg-white border border-emerald-200 rounded px-1 py-0.5 text-emerald-800 font-semibold"
            >
              {sunglassesOptions.map(o => (
                <option key={o.id} value={o.id}>{o.title.split('—').pop()?.trim()}</option>
              ))}
            </select>
          )}
        </div>
        <div className="text-right flex flex-col items-end gap-0.5">
          {isFree ? (
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-muted-foreground line-through">{formatCartPrice(59 * item.quantity, useEuro)}</span>
              <span className="text-[12px] font-extrabold text-emerald-700">FREE 🎁</span>
            </div>
          ) : (
            <span className="text-[12px] font-extrabold text-emerald-800">{formatCartPrice(lineTotal, useEuro)}</span>
          )}
          <button
            onClick={() => removeItem(item.variantId)}
            className="text-emerald-700/70 hover:text-emerald-900"
            aria-label="Remove"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2.5 p-2 bg-secondary rounded-xl">
      {/* Image */}
      <div className="w-[60px] h-[60px] bg-background overflow-hidden flex-shrink-0 rounded-lg">
        {item.product.node.images?.edges?.[0]?.node && (
          <img src={item.product.node.images.edges[0].node.url} alt={displayName} className="w-full h-full object-cover" />
        )}
      </div>
      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-sm leading-tight truncate">{displayName}</h4>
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
                  value={normalizeShoeSize(sizeOption!.value)}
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
        <div className="flex items-end justify-between mt-1">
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
              <p className="font-extrabold text-[15px]" style={{ color: "#389458" }}>FREE 🎁</p>
            ) : (
              <div className="flex flex-col items-end leading-tight">
                {(() => {
                  const isChuntaShoe = handle.startsWith('chunta-') && item.product.node.productType === 'Running Shoes';
                  const isChuntaUpsell = isChuntaShoe && (item.variantId || '').includes('upsell-');
                  const variantCompare = parseFloat(item.product.node.variants?.edges?.[0]?.node?.compareAtPrice?.amount || '0');
                  const compareUnit = isChuntaShoe
                    ? (isChuntaUpsell ? 129 : 249)
                    : (variantCompare > price ? variantCompare : Math.round(price * 1.45));
                  const compareLine = compareUnit * item.quantity;
                  if (handle.startsWith('cellulift') || item.product.node.tags?.includes('cellulift')) {
                    return <span className="text-[11px] text-muted-foreground line-through">{formatCartPrice(159 * item.quantity, useEuro)}</span>;
                  }
                  if (isChuntaShoe && chuntaPctLine > 0) {
                    return (
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-muted-foreground line-through">{formatCartPrice(baseLineTotal, useEuro)}</span>
                        <span className="text-[9px] font-extrabold text-orange-600 bg-orange-100 px-1 rounded">-{chuntaPctLine}%</span>
                      </div>
                    );
                  }
                  if (isMindShoeLine && mindPctLine > 0) {
                    return (
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-muted-foreground line-through">{formatCartPrice(compareLine, useEuro)}</span>
                        <span className="text-[9px] font-extrabold text-orange-600 bg-orange-100 px-1 rounded">-{mindPctLine}%</span>
                      </div>
                    );
                  }
                  if (compareLine > lineTotal) {
                    return <span className="text-[11px] text-muted-foreground line-through">{formatCartPrice(compareLine, useEuro)}</span>;
                  }
                  return null;
                })()}
                <p className="font-extrabold text-[15px]" style={{ color: "#389458" }}>{formatCartPrice(lineTotal, useEuro)}</p>
              </div>
            )}
           </div>
        </div>
        <LowStockBadge seed1={item.variantId.charCodeAt(item.variantId.length - 1)} seed2={item.variantId.charCodeAt(item.variantId.length - 2)} />
      </div>
    </div>
  );
};

/* ── Cloud Max Incentive Bar (single achievement: extra pair £49) ── */
const CloudMaxIncentiveBar = ({ cloudMaxPairs }: { cloudMaxPairs: number }) => {
  const unlocked = cloudMaxPairs >= 2;
  const progress = unlocked ? 100 : 50;

  return (
    <div className="bg-secondary rounded-xl px-4 py-3 mb-3">
      <p className="text-xs font-semibold text-center mb-2.5">
        {unlocked
          ? "🎉 You unlocked another pair with £30 OFF!"
          : "Get another pair with £30 OFF 🔥"}
      </p>
      <div className="relative h-2 bg-background rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-500"
          style={{ width: `${progress}%`, background: "linear-gradient(90deg, #389458, #2d7a47)" }}
        />
      </div>
      <div className="flex justify-between mt-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        <span>1 pair</span>
        <span className={unlocked ? "text-foreground" : ""}>2nd pair £49 {unlocked ? "✓" : ""}</span>
      </div>
    </div>
  );
};

/* ── CHUNTA Limited-Time Offer Bar (10-min countdown) ── */
const CHUNTA_OFFER_DURATION_MS = 10 * 60 * 1000; // 10 minutes
const CHUNTA_OFFER_KEY = "chunta_offer_deadline";


const ChuntaOfferTimer = () => (
  <div className="mb-1 rounded-lg border-2 border-emerald-400 bg-gradient-to-br from-emerald-50 to-teal-50 px-2 py-1.5 shadow-sm">
    <div className="flex items-center justify-between gap-1.5">
      <p className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-700 leading-tight whitespace-nowrap text-center flex-1">
        🎁 Buy 1 · Get 2nd Pair FREE
      </p>
      <RewardCountdown gradient="linear-gradient(90deg, #389458 0%, #2d7a47 100%)" />
    </div>
  </div>
);


/* ── MIND 001 Bundle Bar (2-6 pairs = 10/15/20/25/30% OFF) ── */
const MindIncentiveBar = ({ mindPairs }: { mindPairs: number }) => {
  const TIERS = [
    { pairs: 2, pct: 10 },
    { pairs: 3, pct: 15 },
    { pairs: 4, pct: 20 },
    { pairs: 5, pct: 25 },
    { pairs: 6, pct: 30 },
  ];
  const nextTier = TIERS.find((t) => mindPairs < t.pairs);
  const positions = [20, 40, 60, 80, 100];
  const progress = Math.min(Math.max(mindPairs - 1, 0) * 20, 100);
  const remaining = nextTier ? nextTier.pairs - mindPairs : 0;

  return (
    <RewardBar
      progress={progress}
      tiers={TIERS}
      positions={positions}
      reached={mindPairs}
      nextTier={nextTier}
      remaining={remaining}
      gradient="linear-gradient(90deg, #389458 0%, #2d7a47 100%)"
      glowColor="rgba(56,148,88,0.35)"
    />
  );
};

/* ── Generic Incentive Bar (any cart) ── */
const GenericIncentiveBar = ({ pairs }: { pairs: number }) => {
  const TIERS = [
    { pairs: 2, pct: 10 },
    { pairs: 3, pct: 15 },
    { pairs: 4, pct: 20 },
    { pairs: 5, pct: 25 },
  ];
  const nextTier = TIERS.find((t) => pairs < t.pairs);
  const positions = [25, 50, 75, 100];
  const progress = Math.min(Math.max(pairs - 1, 0) * 25, 100);
  const remaining = nextTier ? nextTier.pairs - pairs : 0;
  if (pairs < 1) return null;
  return (
    <RewardBar
      progress={progress}
      tiers={TIERS}
      positions={positions}
      reached={pairs}
      nextTier={nextTier}
      remaining={remaining}
      gradient="linear-gradient(90deg, #111 0%, #333 100%)"
      glowColor="rgba(0,0,0,0.25)"
    />
  );
};

/* ── Shared polished reward bar ── */
const RewardBar = ({
  progress,
  tiers,
  positions,
  reached,
  nextTier,
  remaining,
  gradient,
  glowColor,
  customMessage,
  customMaxMessage,
}: {
  progress: number;
  tiers: { pairs: number; pct: number }[];
  positions: number[];
  reached: number;
  nextTier: { pairs: number; pct: number } | undefined;
  remaining: number;
  gradient: string;
  glowColor: string;
  customMessage?: string;
  customMaxMessage?: string;
}) => {
  return (
    <div className="mb-2 rounded-xl border border-foreground/10 bg-gradient-to-br from-white to-gray-50 px-2.5 py-2 shadow-sm">
      <div className="flex items-center gap-1.5 mb-1.5">
        <div
          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-white text-[10px] shadow-sm"
          style={{ background: gradient, boxShadow: `0 2px 6px ${glowColor}` }}
        >
          {nextTier ? "🏆" : "🎉"}
        </div>
        <div className="min-w-0 flex-1">
          {nextTier ? (
            customMessage ? (
              <p className="text-[10.5px] font-bold leading-tight text-foreground">{customMessage}</p>
            ) : (
              <p className="text-[10.5px] font-bold leading-tight text-foreground">
                Add <span className="tabular-nums">{remaining}</span> more pair{remaining > 1 ? "s" : ""} to unlock{" "}
                <span
                  className="inline-block rounded-full px-1 py-px text-white text-[9px] font-extrabold align-middle"
                  style={{ background: gradient }}
                >
                  {nextTier.pct}% OFF
                </span>{" "}
                on your entire order
              </p>
            )
          ) : (
            <p className="text-[10.5px] font-extrabold leading-tight text-foreground">
              {customMaxMessage || "Max discount unlocked on your entire order!"}
            </p>
          )}
        </div>
        {nextTier && <RewardCountdown gradient={gradient} />}
      </div>


      <div className="relative h-1 rounded-full bg-gray-200/80 overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%`, background: gradient, boxShadow: `0 0 6px ${glowColor}` }}
        />
      </div>

      <div className="relative h-4 mt-1">
        {tiers.map((t, i) => {
          const isReached = reached >= t.pairs;
          return (
            <div
              key={i}
              className="absolute -translate-x-1/2 flex flex-col items-center gap-0.5"
              style={{ left: `${positions[i]}%` }}
            >
              <span
                className={`h-1 w-1 rounded-full transition-all ${isReached ? "scale-110" : "bg-gray-300"}`}
                style={isReached ? { background: gradient } : undefined}
              />
              <span
                className={`text-[8px] font-bold tabular-nums leading-none ${isReached ? "text-foreground" : "text-muted-foreground/60"}`}
              >
                {t.pct}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ── 7-min countdown badge (sessionStorage-persisted) ── */
const REWARD_TIMER_KEY = "reward_bar_deadline";
const REWARD_TIMER_MS = 7 * 60 * 1000;
const RewardCountdown = ({ gradient }: { gradient: string }) => {
  const [remaining, setRemaining] = useState(REWARD_TIMER_MS);
  useEffect(() => {
    let deadline = Number(sessionStorage.getItem(REWARD_TIMER_KEY) || 0);
    if (!deadline || deadline < Date.now()) {
      deadline = Date.now() + REWARD_TIMER_MS;
      sessionStorage.setItem(REWARD_TIMER_KEY, String(deadline));
    }
    const tick = () => setRemaining(Math.max(0, deadline - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const mm = Math.floor(remaining / 60000);
  const ss = Math.floor((remaining % 60000) / 1000);
  return (
    <span
      className="shrink-0 rounded-full px-1.5 py-0.5 text-white text-[9px] font-extrabold tabular-nums shadow-sm"
      style={{ background: gradient }}
    >
      {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
    </span>
  );
};




/* ── Main Cart Drawer ── */
export const CartDrawer = () => {
  const { items, isLoading, getCheckoutUrl, isOpen, setIsOpen, hasHydrated } = useCartStore();
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + getCartItemUnitPrice(item, items) * item.quantity, 0);
  const useEuro = shouldShowCartInGbp(items);

  const cloudMaxPairs = items
    .filter((i) => (i.product.node.handle || '').startsWith('cloudmax-') && i.product.node.productType === 'Running Shoes')
    .reduce((sum, i) => sum + i.quantity, 0);
  const showCloudMaxIncentive = cloudMaxPairs > 0;

  const chuntaPairs = items
    .filter((i) => (i.product.node.handle || '').startsWith('chunta-') && i.product.node.productType === 'Running Shoes')
    .reduce((sum, i) => sum + i.quantity, 0);
  const showChuntaIncentive = chuntaPairs > 0;

  // Mind 001 pairs (handle starts with "mnd-001-")
  const mindPairs = items
    .filter((i) => (i.product.node.handle || '').startsWith('mnd-001-'))
    .reduce((sum, i) => sum + i.quantity, 0);
  const showMindIncentive = mindPairs > 0;
  const mindPct = 0;
  const mindDiscount = 0;

  // Chunta tier pricing is already encoded per item (main $99, upsell $59)
  const chuntaDiscount = 0;
  const finalPrice = totalPrice - chuntaDiscount - mindDiscount;

  // Comparative total: sum of (compareAtPrice || 1.45x unit price) * qty across all items
  const compareTotal = items.reduce((sum, item) => {
    const unit = getCartItemUnitPrice(item, items);
    const variantCompare = parseFloat(item.product.node.variants?.edges?.[0]?.node?.compareAtPrice?.amount || '0');
    const compareUnit = variantCompare > unit ? variantCompare : Math.round(unit * 1.45);
    return sum + compareUnit * item.quantity;
  }, 0);
  const totalSavings = Math.max(0, compareTotal - finalPrice);
  const discountPct = compareTotal > 0 ? Math.round((totalSavings / compareTotal) * 100) : 0;
  const showCompare = totalSavings > 0;

  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Preconnect to checkout domains as soon as the cart drawer opens so the DNS,
  // TLS handshake and Shop Pay origin are warm by the time the user clicks
  // "SECURE CHECKOUT". Cuts hundreds of ms off the redirect chain.
  useEffect(() => {
    if (!isOpen) return;
    const hosts = [
      'https://pantharisportus.com',
      'https://pantharioficialus.com',
      'https://panthariusstore.com',
      'https://ptgbrg-4e.myshopify.com',
      'https://shop.app',
    ];
    const links: HTMLLinkElement[] = [];
    hosts.forEach((href) => {
      const l = document.createElement('link');
      l.rel = 'preconnect';
      l.href = href;
      l.crossOrigin = '';
      document.head.appendChild(l);
      links.push(l);
    });
    return () => { links.forEach((l) => l.remove()); };
  }, [isOpen]);

  const handleCheckout = () => {
    if (isCheckingOut) return;
    const checkoutUrl = getCheckoutUrl();
    if (checkoutUrl) {
      setIsCheckingOut(true);
      try {
        trackInitiateCheckout({
          value: finalPrice,
          currency: items[0]?.price?.currencyCode || 'USD',
          numItems: totalItems,
          contentIds: items.map(i => i.checkoutVariantId || i.variantId),
        });
      } catch {}
      navigateSameTab(checkoutUrl);
    }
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
        <SheetHeader className="space-y-0 pb-0 -mt-2">
          <SheetTitle className="font-display text-sm tracking-wide">YOUR CART</SheetTitle>
          <SheetDescription className="sr-only">
            {!hasHydrated ? "Loading your cart..." : totalItems === 0 ? "Your cart is empty" : `${totalItems} items`}
          </SheetDescription>
        </SheetHeader>
        <div className="flex flex-col flex-1 pt-1 min-h-0">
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
              <div className="flex-1 overflow-y-auto pr-1 min-h-0 space-y-2 mt-1">
                {showCloudMaxIncentive && <CloudMaxIncentiveBar cloudMaxPairs={cloudMaxPairs} />}
                {/* sunglasses upsell removed — replaced by Buy-1-Get-1-FREE chunta pair */}
                {(() => {
                  const visibleItems = items.filter((it) => it.variantId !== SHIPPING_PROTECTION.variantId && it.variantId !== INSOLES_UPSELL.variantId && it.variantId !== SOCKS_UPSELL.variantId);
                  const firstMainChuntaIdx = visibleItems.findIndex((it) => {
                    const h = it.product.node.handle || '';
                    return h.startsWith('chunta-') && it.product.node.productType === 'Running Shoes' && !(it.variantId || '').includes('upsell-');
                  });
                  return visibleItems.map((item, idx) => (
                    <React.Fragment key={item.variantId}>
                      <CartItem item={item} />
                      {idx === firstMainChuntaIdx && showChuntaIncentive && <ChuntaOfferTimer />}
                    </React.Fragment>
                  ));
                })()}
                
                <UpsellCarousel />
              </div>

              <div className="flex-shrink-0 space-y-2.5 pt-4 border-t border-border">


                <div className="flex justify-between items-center">
                  <span className="uppercase tracking-[0.1em] text-sm font-semibold">Total</span>
                  <div className="text-right flex items-baseline gap-2">
                    {showCompare && (
                      <span className="text-sm text-muted-foreground line-through">{formatCartPrice(compareTotal, useEuro)}</span>
                    )}
                    <span className="text-xl font-extrabold">{formatCartPrice(finalPrice, useEuro)}</span>
                  </div>
                </div>
                <button
                  onClick={handleCheckout}
                  className="bg-[#049006] text-white hover:bg-[#037504] w-full flex items-center justify-center gap-2 font-bold text-sm uppercase tracking-wider py-3.5 rounded-full transition-all hover:brightness-110 disabled:opacity-70"
                  style={{ background: "linear-gradient(135deg, #389458, #2d7a47)" }}
                  disabled={isLoading || isCheckingOut}
                >
                  {(isLoading || isCheckingOut) ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {isCheckingOut && <span>Redirecting…</span>}
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" /> SECURE CHECKOUT
                    </>
                  )}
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
