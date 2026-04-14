import grey1 from "@/assets/mnd002/grey-1.jpg";
import greyDetail from "@/assets/mnd002/grey-detail.png";
import greyInbox from "@/assets/mnd002/grey-inbox.png";
import black1 from "@/assets/mnd002/black-1.jpg";
import blackLifestyle from "@/assets/mnd002/black-lifestyle.png";
import pink1 from "@/assets/mnd002/pink-1.png";
import pink2 from "@/assets/mnd002/pink-2.png";
import pink3 from "@/assets/mnd002/pink-3.png";
import pink4 from "@/assets/mnd002/pink-4.png";
import pink5 from "@/assets/mnd002/pink-5.png";
import pink6 from "@/assets/mnd002/pink-6.png";
import pink7 from "@/assets/mnd002/pink-7.png";

export interface Mnd002Product {
  handle: string;
  title: string;
  colorName: string;
  description: string;
  price: number;
  compareAt: number;
  images: string[];
  variants: Array<{ id: number; title: string }>;
}

export const mnd002Products: Mnd002Product[] = [
  {
    handle: "mnd-002-grey",
    title: "Mind 002 Grey",
    colorName: "Grey",
    description: "The MND-002 Grey redefines modern minimalism. A smooth grey upper with chrome swoosh detailing and signature orange-dot outsole delivers both clean aesthetics and superior grip.",
    price: 149,
    compareAt: 359,
    images: [grey1, greyDetail, greyInbox],
    variants: [
      { id: 100001, title: "US 4 | UK 3" },
      { id: 100002, title: "US 5 | UK 4" },
      { id: 100003, title: "US 6 | UK 5" },
      { id: 100004, title: "US 7 | UK 6" },
      { id: 100005, title: "US 8 | UK 7" },
      { id: 100006, title: "US 9 | UK 8" },
      { id: 100007, title: "US 10 | UK 9" },
      { id: 100008, title: "US 11 | UK 10" },
      { id: 100009, title: "US 12 | UK 11" },
      { id: 100010, title: "US 13 | UK 12" },
    ],
  },
  {
    handle: "mnd-002-black",
    title: "Mind 002 Black",
    colorName: "Black",
    description: "The MND-002 Black is stealth performance. An all-black upper with tonal swoosh and the signature orange-dot traction system ensures confidence in every step.",
    price: 149,
    compareAt: 359,
    images: [black1, blackLifestyle],
    variants: [
      { id: 200001, title: "US 4 | UK 3" },
      { id: 200002, title: "US 5 | UK 4" },
      { id: 200003, title: "US 6 | UK 5" },
      { id: 200004, title: "US 7 | UK 6" },
      { id: 200005, title: "US 8 | UK 7" },
      { id: 200006, title: "US 9 | UK 8" },
      { id: 200007, title: "US 10 | UK 9" },
      { id: 200008, title: "US 11 | UK 10" },
      { id: 200009, title: "US 12 | UK 11" },
      { id: 200010, title: "US 13 | UK 12" },
    ],
  },
  {
    handle: "mnd-002-pink",
    title: "Mind 002 Pink",
    colorName: "Pink",
    description: "The MND-002 Pink combines soft femininity with bold performance. A dusty rose upper paired with metallic swoosh and the iconic orange-dot outsole creates a standout silhouette.",
    price: 149,
    compareAt: 359,
    images: [pink1, pink2, pink3, pink4, pink5, pink6, pink7],
    variants: [
      { id: 300001, title: "US 4 | UK 3" },
      { id: 300002, title: "US 5 | UK 4" },
      { id: 300003, title: "US 6 | UK 5" },
      { id: 300004, title: "US 7 | UK 6" },
      { id: 300005, title: "US 8 | UK 7" },
      { id: 300006, title: "US 9 | UK 8" },
      { id: 300007, title: "US 10 | UK 9" },
      { id: 300008, title: "US 11 | UK 10" },
      { id: 300009, title: "US 12 | UK 11" },
      { id: 300010, title: "US 13 | UK 12" },
    ],
  },
];

export function mnd002ToShopifyFormat(product: Mnd002Product) {
  return {
    node: {
      id: `gid://external/${product.handle}`,
      title: product.title,
      description: product.description,
      handle: product.handle,
      vendor: "Nike Mind",
      productType: "Sneakers",
      tags: ["nike-mind", "mnd-002"],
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
