import blackChrome1 from "@/assets/mnd001/black-chrome-1.webp";
import blackChrome2 from "@/assets/mnd001/black-chrome-2.webp";
import blackChrome3 from "@/assets/mnd001/black-chrome-3.webp";
import blackChrome4 from "@/assets/mnd001/black-chrome-4.webp";
import blackChrome5 from "@/assets/mnd001/black-chrome-5.webp";
import blackChrome6 from "@/assets/mnd001/black-chrome-6.webp";

import solarRed1 from "@/assets/mnd001/solar-red-1.webp";
import solarRed2 from "@/assets/mnd001/solar-red-2.webp";
import solarRed3 from "@/assets/mnd001/solar-red-3.webp";
import solarRed4 from "@/assets/mnd001/solar-red-4.webp";
import solarRed5 from "@/assets/mnd001/solar-red-5.webp";

import smokeGrey1 from "@/assets/mnd001/smoke-grey-1.webp";
import smokeGrey2 from "@/assets/mnd001/smoke-grey-2.webp";
import smokeGrey3 from "@/assets/mnd001/smoke-grey-3.webp";
import smokeGrey4 from "@/assets/mnd001/smoke-grey-4.webp";
import smokeGrey5 from "@/assets/mnd001/smoke-grey-5.webp";

import blue1 from "@/assets/mnd001/blue-1.png";
import blue2 from "@/assets/mnd001/blue-2.png";
import blue3 from "@/assets/mnd001/blue-3.png";
import blue4 from "@/assets/mnd001/blue-4.png";
import blue5 from "@/assets/mnd001/blue-5.png";

import geodeTeal1 from "@/assets/mnd001/geode-teal-1.png";
import geodeTeal2 from "@/assets/mnd001/geode-teal-2.png";
import geodeTeal3 from "@/assets/mnd001/geode-teal-3.png";
import geodeTeal4 from "@/assets/mnd001/geode-teal-4.png";
import geodeTeal5 from "@/assets/mnd001/geode-teal-5.png";

import white1 from "@/assets/mnd001/white-1.png";
import white2 from "@/assets/mnd001/white-2.png";
import white3 from "@/assets/mnd001/white-3.png";
import white4 from "@/assets/mnd001/white-4.png";
import white5 from "@/assets/mnd001/white-5.png";
import white6 from "@/assets/mnd001/white-6.png";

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
  badge?: string;
}

export const externalProducts: ExternalProduct[] = [
  {
    handle: "mnd-001-blue",
    title: "Mind 001 Blue",
    description: "The MND-001 Blue fuses deep midnight navy with an electric royal blue sole and gold swoosh detailing. Perforated upper for breathability, sculpted EVA construction, and signature massage nodes underfoot deliver a premium step-in feel with a bold contrast finish.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 129,
    compareAt: 327,
    images: [blue1, blue2, blue3, blue4, blue5],
    badge: "NEW",
    variants: [
      { id: 43420731408474, title: "US 7" },
      { id: 43420731441242, title: "US 8" },
      { id: 43420731474010, title: "US 9" },
      { id: 43420731506778, title: "US 10" },
      { id: 43420731539546, title: "US 11" },
      { id: 43420731572314, title: "US 12" },
      { id: 43420731605082, title: "US 13" },
    ],
  },
  {
    handle: "mnd-001-geode-teal",
    title: "Mind 001 Geode Teal",
    description: "The MND-001 Geode Teal is our newest drop — a striking teal upper fades into a luminous mint sole, accented by signature yellow massage nodes. Sculpted EVA construction delivers cloud-soft step-in feel with bold, head-turning color.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 129,
    compareAt: 383,
    images: [geodeTeal1, geodeTeal2, geodeTeal3, geodeTeal4, geodeTeal5],
    badge: "NEW",
    variants: [
      { id: 43420731408474, title: "US 7" },
      { id: 43420731441242, title: "US 8" },
      { id: 43420731474010, title: "US 9" },
      { id: 43420731506778, title: "US 10" },
      { id: 43420731539546, title: "US 11" },
      { id: 43420731572314, title: "US 12" },
      { id: 43420731605082, title: "US 13" },
    ],
  },
  {
    handle: "mnd-001-white",
    title: "Mind 001 White",
    description: "The MND-001 White is pure, statement minimalism. A clean triple-white perforated upper sits above a sculpted EVA midsole with signature crimson massage nodes underfoot — a bold pop of color in every step. Cloud-soft cushioning, all-day comfort.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 129,
    compareAt: 314,
    images: [white1, white2, white3, white4, white5, white6],
    badge: "NEW",
    variants: [
      { id: 43420731408474, title: "US 7" },
      { id: 43420731441242, title: "US 8" },
      { id: 43420731474010, title: "US 9" },
      { id: 43420731506778, title: "US 10" },
      { id: 43420731539546, title: "US 11" },
      { id: 43420731572314, title: "US 12" },
      { id: 43420731605082, title: "US 13" },
    ],
  },
  {
    handle: "mnd-001-black-chrome",
    title: "Mind 001 Black Chrome",
    description: "The MND-001 Black Chrome is a statement in stealth luxury. Featuring a glossy black leather upper with metallic chrome swoosh detailing, this sneaker commands attention with its dark, premium finish. Built for those who appreciate understated power.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 129,
    compareAt: 278,
    images: [blackChrome1, blackChrome2, blackChrome3, blackChrome4, blackChrome5, blackChrome6],
    variants: [
      { id: 43074570879066, title: "US 7" },
      { id: 43074570911834, title: "US 8" },
      { id: 43074570944602, title: "US 9" },
      { id: 43074570977370, title: "US 10" },
      { id: 43074571010138, title: "US 11" },
      { id: 43074571042906, title: "US 12" },
      { id: 43169785086042, title: "US 13" },
    ],
  },
  {
    handle: "mnd-001-solar-red",
    title: "Mind 001 Solar Red",
    description: "Ignite your style with the MND-001 Solar Red. A vibrant solar red upper paired with bold black swoosh accents creates an eye-catching silhouette. The white midsole provides contrast and cushioning for all-day comfort.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 129,
    compareAt: 293,
    images: [solarRed1, solarRed2, solarRed3, solarRed4, solarRed5],
    variants: [
      { id: 43065497190490, title: "US 7" },
      { id: 43065497223258, title: "US 8" },
      { id: 43065497256026, title: "US 9" },
      { id: 43065497288794, title: "US 10" },
      { id: 43065497321562, title: "US 11" },
      { id: 43065497354330, title: "US 12" },
      { id: 43169784168538, title: "US 13" },
    ],
  },
  {
    handle: "mnd-001-light-smoke-grey",
    title: "Mind 001 Light Smoke Grey",
    description: "The MND-001 Light Smoke Grey is effortless versatility. A clean smoke grey mesh upper with white swoosh detailing offers a refined, everyday aesthetic. Lightweight construction and Air cushioning deliver cloud-like comfort.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 129,
    compareAt: 274,
    images: [smokeGrey1, smokeGrey2, smokeGrey3, smokeGrey4, smokeGrey5],
    variants: [
      { id: 43074569601114, title: "US 7" },
      { id: 43074569633882, title: "US 8" },
      { id: 43074569666650, title: "US 9" },
      { id: 43074569699418, title: "US 10" },
      { id: 43074569732186, title: "US 11" },
      { id: 43074569764954, title: "US 12" },
      { id: 43074569797722, title: "US 13" },
    ],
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
            id: `gid://shopify/ProductVariant/${v.id}`,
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
