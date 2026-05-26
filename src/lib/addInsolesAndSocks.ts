import { useCartStore } from "@/stores/cartStore";
import {
  INSOLE_SIZE_VARIANTS,
  INSOLE_PRODUCT_HANDLE,
  INSOLE_TITLE,
  INSOLE_PRICE_USD,
  INSOLE_COMPARE_USD,
  pickInsoleVariantForShoeSize,
  SOCKS_HANDLE,
  SOCKS_TITLE,
  SOCKS_VARIANT_ID,
  SOCKS_PRICE_USD,
  SOCKS_COMPARE_USD,
} from "@/lib/insoleVariants";
import insolesUltraMaxImg from "@/assets/insoles-ultra-max.jpeg";
import cloudComfortSocksImg from "@/assets/cloud-comfort-socks.png";

type AddItem = ReturnType<typeof useCartStore.getState>["addItem"];

export async function addInsolesOnly(addItem: AddItem, shoeSize: string) {
  const picked = pickInsoleVariantForShoeSize(shoeSize);
  const insoleProduct: any = {
    node: {
      id: "gid://external/4d-cloud-comfort-insoles",
      title: INSOLE_TITLE,
      description: "Ultra-soft 4D cloud foam insoles for all-day comfort.",
      handle: INSOLE_PRODUCT_HANDLE,
      vendor: "PANTHARI",
      productType: "Accessory",
      tags: ["insoles-upsell"],
      images: { edges: [{ node: { url: insolesUltraMaxImg, altText: INSOLE_TITLE } }] },
      variants: {
        edges: INSOLE_SIZE_VARIANTS.map((v) => ({
          node: {
            id: v.variantId,
            title: v.size,
            price: { amount: String(INSOLE_PRICE_USD), currencyCode: "USD" },
            compareAtPrice: { amount: String(INSOLE_COMPARE_USD), currencyCode: "USD" },
            availableForSale: true,
            selectedOptions: [{ name: "Size", value: v.size }],
          },
        })),
      },
      options: [{ name: "Size", values: INSOLE_SIZE_VARIANTS.map((v) => v.size) }],
      priceRange: { minVariantPrice: { amount: String(INSOLE_PRICE_USD), currencyCode: "USD" } },
    },
  };

  await addItem({
    product: insoleProduct,
    variantId: picked.variantId,
    checkoutVariantId: picked.variantId,
    variantTitle: picked.size,
    price: { amount: String(INSOLE_PRICE_USD), currencyCode: "USD" },
    quantity: 1,
    selectedOptions: [{ name: "Size", value: picked.size }],
    isExternalProduct: true,
  });
}

export async function addSocksOnly(addItem: AddItem) {
  const socksProduct: any = {
    node: {
      id: "gid://external/cloud-comfort-socks-6pack",
      title: SOCKS_TITLE,
      description: "Breathable cushioned ankle socks — 6 pairs.",
      handle: SOCKS_HANDLE,
      vendor: "PANTHARI",
      productType: "Accessory",
      tags: ["socks-upsell"],
      images: { edges: [{ node: { url: cloudComfortSocksImg, altText: SOCKS_TITLE } }] },
      variants: {
        edges: [{
          node: {
            id: SOCKS_VARIANT_ID,
            title: "One Size",
            price: { amount: String(SOCKS_PRICE_USD), currencyCode: "USD" },
            compareAtPrice: { amount: String(SOCKS_COMPARE_USD), currencyCode: "USD" },
            availableForSale: true,
            selectedOptions: [],
          },
        }],
      },
      options: [],
      priceRange: { minVariantPrice: { amount: String(SOCKS_PRICE_USD), currencyCode: "USD" } },
    },
  };

  await addItem({
    product: socksProduct,
    variantId: SOCKS_VARIANT_ID,
    checkoutVariantId: SOCKS_VARIANT_ID,
    variantTitle: "One Size",
    price: { amount: String(SOCKS_PRICE_USD), currencyCode: "USD" },
    quantity: 1,
    selectedOptions: [],
    isExternalProduct: true,
  });
}

export async function addInsolesAndSocks(addItem: AddItem, shoeSize: string) {
  await addInsolesOnly(addItem, shoeSize);
  await addSocksOnly(addItem);
}

async function _legacy_unused(addItem: AddItem, shoeSize: string) {
  const picked = pickInsoleVariantForShoeSize(shoeSize);

  // Build insoles product with ALL 6 size variants so the cart-drawer
  // size switcher can swap between them.
  const insoleProduct: any = {
    node: {
      id: "gid://external/4d-cloud-comfort-insoles",
      title: INSOLE_TITLE,
      description: "Ultra-soft 4D cloud foam insoles for all-day comfort.",
      handle: INSOLE_PRODUCT_HANDLE,
      vendor: "PANTHARI",
      productType: "Accessory",
      tags: ["insoles-upsell"],
      images: { edges: [{ node: { url: insolesUltraMaxImg, altText: INSOLE_TITLE } }] },
      variants: {
        edges: INSOLE_SIZE_VARIANTS.map((v) => ({
          node: {
            id: v.variantId,
            title: v.size,
            price: { amount: String(INSOLE_PRICE_USD), currencyCode: "USD" },
            compareAtPrice: { amount: String(INSOLE_COMPARE_USD), currencyCode: "USD" },
            availableForSale: true,
            selectedOptions: [{ name: "Size", value: v.size }],
          },
        })),
      },
      options: [{ name: "Size", values: INSOLE_SIZE_VARIANTS.map((v) => v.size) }],
      priceRange: { minVariantPrice: { amount: String(INSOLE_PRICE_USD), currencyCode: "USD" } },
    },
  };

  await addItem({
    product: insoleProduct,
    variantId: picked.variantId,
    checkoutVariantId: picked.variantId,
    variantTitle: picked.size,
    price: { amount: String(INSOLE_PRICE_USD), currencyCode: "USD" },
    quantity: 1,
    selectedOptions: [{ name: "Size", value: picked.size }],
    isExternalProduct: true,
  });

  // Socks — one-size
  const socksProduct: any = {
    node: {
      id: "gid://external/cloud-comfort-socks-6pack",
      title: SOCKS_TITLE,
      description: "Breathable cushioned ankle socks — 6 pairs.",
      handle: SOCKS_HANDLE,
      vendor: "PANTHARI",
      productType: "Accessory",
      tags: ["socks-upsell"],
      images: { edges: [{ node: { url: cloudComfortSocksImg, altText: SOCKS_TITLE } }] },
      variants: {
        edges: [{
          node: {
            id: SOCKS_VARIANT_ID,
            title: "One Size",
            price: { amount: String(SOCKS_PRICE_USD), currencyCode: "USD" },
            compareAtPrice: { amount: String(SOCKS_COMPARE_USD), currencyCode: "USD" },
            availableForSale: true,
            selectedOptions: [],
          },
        }],
      },
      options: [],
      priceRange: { minVariantPrice: { amount: String(SOCKS_PRICE_USD), currencyCode: "USD" } },
    },
  };

  await addItem({
    product: socksProduct,
    variantId: SOCKS_VARIANT_ID,
    checkoutVariantId: SOCKS_VARIANT_ID,
    variantTitle: "One Size",
    price: { amount: String(SOCKS_PRICE_USD), currencyCode: "USD" },
    quantity: 1,
    selectedOptions: [],
    isExternalProduct: true,
  });
}
