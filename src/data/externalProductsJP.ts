import { type ExternalProduct } from "./externalProducts";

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

// KIRARI whitening strips images
import beforeAfter2 from "@/assets/qimgo/before-after-2.png";
import productBox from "@/assets/qimgo/product-box.png";
import productSplash from "@/assets/qimgo/product-splash.png";

export interface ExternalProductJP extends Omit<ExternalProduct, 'price' | 'compareAt'> {
  price: number;
  compareAt: number;
  titleJP: string;
  descriptionJP: string;
}

// Japanese sizes use cm as primary
const jpVariants = [
  { id: 43074570780762, title: "22cm (US 4)" },
  { id: 43074570813530, title: "23cm (US 5)" },
  { id: 43074570846298, title: "24cm (US 6)" },
  { id: 43074570879066, title: "25cm (US 7)" },
  { id: 43074570911834, title: "26cm (US 8)" },
  { id: 43074570944602, title: "27cm (US 9)" },
  { id: 43074570977370, title: "27.5cm (US 10)" },
  { id: 43074571010138, title: "28.5cm (US 11)" },
  { id: 43074571042906, title: "29.5cm (US 12)" },
];

const jpVariantsSolarRed = [
  { id: 43065497092186, title: "22cm (US 4)" },
  { id: 43065497124954, title: "23cm (US 5)" },
  { id: 43065497157722, title: "24cm (US 6)" },
  { id: 43065497190490, title: "25cm (US 7)" },
  { id: 43065497223258, title: "26cm (US 8)" },
  { id: 43065497256026, title: "27cm (US 9)" },
  { id: 43065497288794, title: "27.5cm (US 10)" },
  { id: 43065497321562, title: "28.5cm (US 11)" },
  { id: 43065497354330, title: "29.5cm (US 12)" },
];

const jpVariantsSmokeGrey = [
  { id: 43074569601114, title: "22cm (US 4)" },
  { id: 43074569633882, title: "23cm (US 5)" },
  { id: 43074569666650, title: "24cm (US 6)" },
  { id: 43074569699418, title: "25cm (US 7)" },
  { id: 43074569732186, title: "26cm (US 8)" },
  { id: 43074569764954, title: "27cm (US 9)" },
  { id: 43074569797722, title: "27.5cm (US 10)" },
  { id: 43074569830490, title: "28.5cm (US 11)" },
  { id: 43074569863258, title: "29.5cm (US 12)" },
];

export const externalProductsJP: ExternalProductJP[] = [
  {
    handle: "mnd-001-black-chrome",
    title: "Mind 001 Black Chrome",
    description: "",
    vendor: "Nike Mind",
    productType: "スニーカー",
    price: 18900,
    compareAt: 36900,
    images: [blackChrome1, blackChrome2, blackChrome3, blackChrome4, blackChrome5, blackChrome6],
    variants: jpVariants,
    titleJP: "Mind 001 ブラッククローム",
    descriptionJP: "MND-001 ブラッククロームは、ステルスラグジュアリーの象徴。光沢のあるブラックレザーアッパーにメタリッククロームのスウッシュディテールが、ダークでプレミアムな仕上がりを実現。",
  },
  {
    handle: "mnd-001-solar-red",
    title: "Mind 001 Solar Red",
    description: "",
    vendor: "Nike Mind",
    productType: "スニーカー",
    price: 18900,
    compareAt: 36900,
    images: [solarRed1, solarRed2, solarRed3, solarRed4, solarRed5],
    variants: jpVariantsSolarRed,
    titleJP: "Mind 001 ソーラーレッド",
    descriptionJP: "MND-001 ソーラーレッドでスタイルに火をつけろ。鮮やかなソーラーレッドのアッパーにブラックスウッシュのアクセントが目を引くシルエットを作り出す。",
  },
  {
    handle: "mnd-001-light-smoke-grey",
    title: "Mind 001 Light Smoke Grey",
    description: "",
    vendor: "Nike Mind",
    productType: "スニーカー",
    price: 18900,
    compareAt: 36900,
    images: [smokeGrey1, smokeGrey2, smokeGrey3, smokeGrey4, smokeGrey5],
    variants: jpVariantsSmokeGrey,
    titleJP: "Mind 001 ライトスモークグレー",
    descriptionJP: "MND-001 ライトスモークグレーは、楽な万能性。クリーンなスモークグレーメッシュアッパーにホワイトスウッシュのディテールが洗練された日常的な美学を提供。",
  },
  {
    handle: "kirari-14strips",
    title: "KIRARI 14 Strips",
    description: "",
    vendor: "KIRARI",
    productType: "ホワイトニング",
    price: 8800,
    compareAt: 16800,
    images: [productBox],
    variants: [{ id: 43206583615578, title: "14枚入り（7回分）" }],
    titleJP: "キラリ 14枚入り",
    descriptionJP: "7回分のホワイトニングストリップ。PAP配合で痛みゼロ。",
  },
  {
    handle: "kirari-28strips",
    title: "KIRARI 28 Strips",
    description: "",
    vendor: "KIRARI",
    productType: "ホワイトニング",
    price: 13200,
    compareAt: 33600,
    images: [productSplash],
    variants: [{ id: 43206583648346, title: "28枚入り（14回分）" }],
    titleJP: "キラリ 28枚入り",
    descriptionJP: "14回分のホワイトニングストリップ。お得なセット。",
  },
  {
    handle: "kirari-42strips",
    title: "KIRARI 42 Strips",
    description: "",
    vendor: "KIRARI",
    productType: "ホワイトニング",
    price: 14800,
    compareAt: 50400,
    images: [beforeAfter2],
    variants: [{ id: 43206583681114, title: "42枚入り（21回分）★一番人気" }],
    titleJP: "キラリ 42枚入り ★一番人気",
    descriptionJP: "21回分のホワイトニングストリップ。フルコース＋メンテナンス。",
  },
];
export function externalProductJPToShopifyFormat(product: ExternalProductJP) {
  return {
    node: {
      id: `gid://external/${product.handle}`,
      title: product.titleJP,
      description: product.descriptionJP,
      handle: product.handle,
      vendor: product.vendor,
      productType: product.productType,
      tags: product.productType === "ホワイトニング" ? ["kirari", "whitening", "jp"] : ["nike-mind", "mnd-001", "jp"],
      priceRange: { minVariantPrice: { amount: String(product.price), currencyCode: "JPY" } },
      images: { edges: product.images.map(url => ({ node: { url, altText: product.titleJP } })) },
      variants: {
        edges: product.variants.map(v => ({
          node: {
            id: `gid://shopify/ProductVariant/${v.id}`,
            title: v.title,
            price: { amount: String(product.price), currencyCode: "JPY" },
            compareAtPrice: { amount: String(product.compareAt), currencyCode: "JPY" },
            availableForSale: true,
            selectedOptions: [{ name: "サイズ", value: v.title }],
          },
        })),
      },
      options: [{ name: "サイズ", values: product.variants.map(v => v.title) }],
    },
  };
}
