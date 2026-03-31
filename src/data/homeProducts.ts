/**
 * Static sneaker products displayed on the home page.
 * Images are local assets. Checkout is handled via checkoutMapping.ts.
 */

import sambaOg from "@/assets/sneakers/samba-og.jpg";
import dunkLow from "@/assets/sneakers/dunk-low.jpg";
import airForce1 from "@/assets/sneakers/air-force-1.jpg";
import p6000 from "@/assets/sneakers/p-6000.jpg";
import vomero5 from "@/assets/sneakers/vomero-5.jpg";
import shoxTl from "@/assets/sneakers/shox-tl.jpg";
import total90 from "@/assets/sneakers/total-90.jpg";
import pegasusPremium from "@/assets/sneakers/pegasus-premium.jpg";
import v2kRun from "@/assets/sneakers/v2k-run.jpg";
import handballSpezial from "@/assets/sneakers/handball-spezial.jpg";
import gazelleIndoor from "@/assets/sneakers/gazelle-indoor.jpg";
import sl72 from "@/assets/sneakers/sl-72.jpg";
import campus00s from "@/assets/sneakers/campus-00s.jpg";
import tokyo from "@/assets/sneakers/tokyo.jpg";
import nb530 from "@/assets/sneakers/nb-530.jpg";
import nb550 from "@/assets/sneakers/nb-550.jpg";
import nb9060 from "@/assets/sneakers/nb-9060.jpg";
import nb2002r from "@/assets/sneakers/nb-2002r.jpg";
import nbBb550 from "@/assets/sneakers/nb-bb550.jpg";
import onCloud6 from "@/assets/sneakers/on-cloud-6.jpg";
import onCloudrunner2 from "@/assets/sneakers/on-cloudrunner-2.jpg";
import onCloudsurfer2 from "@/assets/sneakers/on-cloudsurfer-2.jpg";
import nb990v6 from "@/assets/sneakers/nb-990v6.jpg";

export interface HomeProduct {
  handle: string;
  title: string;
  vendor: string;
  price: number;
  compareAt: number;
  image: string;
}

export const homeProducts: HomeProduct[] = [
  { handle: "adidas-samba-og", title: "Adidas Samba OG", vendor: "Adidas", price: 79, compareAt: 129, image: sambaOg },
  { handle: "adidas-handball-spezial", title: "Adidas Handball Spezial", vendor: "Adidas", price: 79, compareAt: 129, image: handballSpezial },
  { handle: "adidas-gazelle-indoor", title: "Adidas Gazelle Indoor", vendor: "Adidas", price: 79, compareAt: 129, image: gazelleIndoor },
  { handle: "adidas-sl-72", title: "Adidas SL 72", vendor: "Adidas", price: 69, compareAt: 119, image: sl72 },
  { handle: "adidas-campus-00s", title: "Adidas Campus 00s", vendor: "Adidas", price: 79, compareAt: 129, image: campus00s },
  { handle: "adidas-tokyo", title: "Adidas Tokyo", vendor: "Adidas", price: 69, compareAt: 119, image: tokyo },
  { handle: "nike-dunk-low-retro", title: "Nike Dunk Low Retro", vendor: "Nike", price: 89, compareAt: 139, image: dunkLow },
  { handle: "nike-air-force-1-07", title: "Nike Air Force 1 '07", vendor: "Nike", price: 89, compareAt: 139, image: airForce1 },
  { handle: "nike-p-6000", title: "Nike P-6000", vendor: "Nike", price: 89, compareAt: 149, image: p6000 },
  { handle: "nike-zoom-vomero-5", title: "Nike Zoom Vomero 5", vendor: "Nike", price: 99, compareAt: 169, image: vomero5 },
  { handle: "nike-shox-tl", title: "Nike Shox TL", vendor: "Nike", price: 99, compareAt: 169, image: shoxTl },
  { handle: "nike-total-90", title: "Nike Total 90 III", vendor: "Nike", price: 99, compareAt: 159, image: total90 },
  { handle: "nike-pegasus-premium", title: "Nike Pegasus Premium", vendor: "Nike", price: 109, compareAt: 179, image: pegasusPremium },
  { handle: "nike-v2k-run", title: "Nike V2K Run", vendor: "Nike", price: 89, compareAt: 149, image: v2kRun },
  { handle: "new-balance-530", title: "New Balance 530", vendor: "New Balance", price: 79, compareAt: 129, image: nb530 },
  { handle: "new-balance-550", title: "New Balance 550", vendor: "New Balance", price: 89, compareAt: 139, image: nb550 },
  { handle: "new-balance-9060", title: "New Balance 9060", vendor: "New Balance", price: 109, compareAt: 179, image: nb9060 },
  { handle: "new-balance-2002r", title: "New Balance 2002R", vendor: "New Balance", price: 99, compareAt: 159, image: nb2002r },
  { handle: "new-balance-bb550", title: "New Balance BB550", vendor: "New Balance", price: 89, compareAt: 139, image: nbBb550 },
  { handle: "new-balance-990v6", title: "New Balance 990v6", vendor: "New Balance", price: 119, compareAt: 199, image: nb990v6 },
  { handle: "on-cloud-6", title: "On Cloud 6", vendor: "On", price: 99, compareAt: 159, image: onCloud6 },
  { handle: "on-cloudrunner-2", title: "On Cloudrunner 2", vendor: "On", price: 109, compareAt: 169, image: onCloudrunner2 },
  { handle: "on-cloudsurfer-2", title: "On Cloudsurfer 2", vendor: "On", price: 109, compareAt: 169, image: onCloudsurfer2 },
];

export function homeProductToShopifyFormat(product: HomeProduct) {
  return {
    node: {
      id: `gid://home/${product.handle}`,
      title: product.title,
      description: "",
      handle: product.handle,
      vendor: product.vendor,
      productType: "Sneakers",
      tags: [],
      priceRange: { minVariantPrice: { amount: String(product.price), currencyCode: "USD" } },
      images: { edges: [{ node: { url: product.image, altText: product.title } }] },
      variants: {
        edges: [
          {
            node: {
              id: `gid://shopify/ProductVariant/home-${product.handle}`,
              title: "Default",
              price: { amount: String(product.price), currencyCode: "USD" },
              compareAtPrice: { amount: String(product.compareAt), currencyCode: "USD" },
              availableForSale: true,
              selectedOptions: [{ name: "Size", value: "Default" }],
            },
          },
        ],
      },
      options: [{ name: "Size", values: ["Default"] }],
    },
  };
}
