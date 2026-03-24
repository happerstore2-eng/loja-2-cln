import blackChromeMain from "@/assets/mnd001-black-chrome-main.jpg";
import blackChromeTop from "@/assets/mnd001-black-chrome-top.jpg";
import blackChromeBack from "@/assets/mnd001-black-chrome-back.jpg";
import solarRedMain from "@/assets/mnd001-solar-red-main.jpg";
import solarRedTop from "@/assets/mnd001-solar-red-top.jpg";
import solarRedBack from "@/assets/mnd001-solar-red-back.jpg";
import smokeGreyMain from "@/assets/mnd001-smoke-grey-main.jpg";
import smokeGreyTop from "@/assets/mnd001-smoke-grey-top.jpg";
import smokeGreyBack from "@/assets/mnd001-smoke-grey-back.jpg";

export const EXTERNAL_STORE_DOMAIN = "ptgbrg-4e.myshopify.com";

export interface ExternalProduct {
  handle: string;
  title: string;
  description: string;
  vendor: string;
  productType: string;
  price: number;
  compareAt: number;
  images: string[];
  variants: Array<{ id: number; title: string }>;
  externalStore: string;
}

export const externalProducts: ExternalProduct[] = [
  {
    handle: "mnd-001-black-chrome",
    title: "Sneaker MND-001 Black Chrome",
    description: "The MND-001 Black Chrome is a statement in stealth luxury. Featuring a glossy black leather upper with metallic chrome swoosh detailing, this sneaker commands attention with its dark, premium finish. Built for those who appreciate understated power.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 119,
    compareAt: 199,
    images: [blackChromeMain, blackChromeTop, blackChromeBack],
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
    externalStore: EXTERNAL_STORE_DOMAIN,
  },
  {
    handle: "mnd-001-solar-red",
    title: "Sneaker MND-001 Solar Red",
    description: "Ignite your style with the MND-001 Solar Red. A vibrant solar red upper paired with bold black swoosh accents creates an eye-catching silhouette. The white midsole provides contrast and cushioning for all-day comfort.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 119,
    compareAt: 199,
    images: [solarRedMain, solarRedTop, solarRedBack],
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
    externalStore: EXTERNAL_STORE_DOMAIN,
  },
  {
    handle: "mnd-001-light-smoke-grey",
    title: "Sneaker MND-001 Light Smoke Grey",
    description: "The MND-001 Light Smoke Grey is effortless versatility. A clean smoke grey mesh upper with white swoosh detailing offers a refined, everyday aesthetic. Lightweight construction and Air cushioning deliver cloud-like comfort.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 119,
    compareAt: 199,
    images: [smokeGreyMain, smokeGreyTop, smokeGreyBack],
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
    externalStore: EXTERNAL_STORE_DOMAIN,
  },
];

export function getExternalProductByHandle(handle: string): ExternalProduct | undefined {
  return externalProducts.find(p => p.handle === handle);
}

export function externalProductToShopifyFormat(product: ExternalProduct) {
  return {
    node: {
      id: `gid://external/${product.handle}`,
      title: product.title,
      description: product.description,
      handle: product.handle,
      vendor: product.vendor,
      productType: product.productType,
      tags: ["nike-mind", "mnd-001"],
      priceRange: { minVariantPrice: { amount: String(product.price), currencyCode: "USD" } },
      images: { edges: product.images.map(url => ({ node: { url, altText: product.title } })) },
      variants: {
        edges: product.variants.map(v => ({
          node: {
            id: `external-${v.id}`,
            title: v.title,
            price: { amount: String(product.price), currencyCode: "USD" },
            compareAtPrice: { amount: String(product.compareAt), currencyCode: "USD" },
            availableForSale: true,
            selectedOptions: [{ name: "Size", value: v.title }],
          },
        })),
      },
      options: [{ name: "Size", values: product.variants.map(v => v.title) }],
    },
  };
}
