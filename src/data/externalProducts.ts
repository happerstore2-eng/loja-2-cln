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
}

export const externalProducts: ExternalProduct[] = [
  {
    handle: "mnd-001-black-chrome",
    title: "Mind 001 Black Chrome",
    description: "The MND-001 Black Chrome is a statement in stealth luxury. Featuring a glossy black leather upper with metallic chrome swoosh detailing, this sneaker commands attention with its dark, premium finish. Built for those who appreciate understated power.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 119,
    compareAt: 199,
    images: [blackChrome1, blackChrome2, blackChrome3, blackChrome4, blackChrome5, blackChrome6],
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
    handle: "mnd-001-solar-red",
    title: "Mind 001 Solar Red",
    description: "Ignite your style with the MND-001 Solar Red. A vibrant solar red upper paired with bold black swoosh accents creates an eye-catching silhouette. The white midsole provides contrast and cushioning for all-day comfort.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 119,
    compareAt: 199,
    images: [solarRed1, solarRed2, solarRed3, solarRed4, solarRed5],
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
    handle: "mnd-001-light-smoke-grey",
    title: "Mind 001 Light Smoke Grey",
    description: "The MND-001 Light Smoke Grey is effortless versatility. A clean smoke grey mesh upper with white swoosh detailing offers a refined, everyday aesthetic. Lightweight construction and Air cushioning deliver cloud-like comfort.",
    vendor: "Nike Mind",
    productType: "Sneakers",
    price: 119,
    compareAt: 199,
    images: [smokeGrey1, smokeGrey2, smokeGrey3, smokeGrey4, smokeGrey5],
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
  {
    handle: "coco-crush-white-gold",
    title: "Coco Crush Ring — White Gold",
    description: "Quilted motif, small version, 18K white gold. Inspired by the iconic Chanel Coco Crush collection.",
    vendor: "Panthari",
    productType: "Rings",
    price: 149,
    compareAt: 249,
    images: [
      "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-white-white-gold-packshot-default-j10570-9580962709534.jpg",
      "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-white-white-gold-packshot-face-trois-quart-j10570-9563640234014.jpg",
    ],
    variants: [
      { id: 43155451510874, title: "5" }, { id: 43155451543642, title: "6" },
      { id: 43155451576410, title: "7" }, { id: 43155451609178, title: "8" },
      { id: 43155451641946, title: "9" }, { id: 43155451674714, title: "10" },
      { id: 43155451707482, title: "11" },
    ],
  },
  {
    handle: "coco-crush-yellow-gold",
    title: "Coco Crush Ring — Yellow Gold",
    description: "Quilted motif, small version, 18K yellow gold. Inspired by the iconic Chanel Coco Crush collection.",
    vendor: "Panthari",
    productType: "Rings",
    price: 149,
    compareAt: 249,
    images: [
      "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-yellow-yellow-gold-packshot-default-j10571-9585756241950.jpg",
      "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-yellow-yellow-gold-packshot-face-trois-quart-j10571-9563661205534.jpg",
    ],
    variants: [
      { id: 43155451740250, title: "5" }, { id: 43155451773018, title: "6" },
      { id: 43155451805786, title: "7" }, { id: 43155451838554, title: "8" },
      { id: 43155451871322, title: "9" }, { id: 43155451904090, title: "10" },
      { id: 43155451936858, title: "11" },
    ],
  },
  {
    handle: "coco-crush-beige-gold",
    title: "Coco Crush Ring — Beige Gold",
    description: "Quilted motif, small version, 18K beige (rose) gold. Inspired by the iconic Chanel Coco Crush collection.",
    vendor: "Panthari",
    productType: "Rings",
    price: 149,
    compareAt: 249,
    images: [
      "https://www.chanel.com/images//t_one///q_auto:good,f_autoplus,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-beige-gold-packshot-default-j10817-9586460033054.jpg",
      "https://www.chanel.com/images//t_one///q_auto:good,f_auto,fl_lossy,dpr_1.1/w_1020/coco-crush-ring-beige-gold-packshot-face-trois-quart-j10817-9563664089118.jpg",
    ],
    variants: [
      { id: 43155451969626, title: "5" }, { id: 43155452002394, title: "6" },
      { id: 43155452035162, title: "7" }, { id: 43155452067930, title: "8" },
      { id: 43155452100698, title: "9" }, { id: 43155452133466, title: "10" },
      { id: 43155452166234, title: "11" },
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
