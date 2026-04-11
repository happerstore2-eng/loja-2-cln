import { externalProducts, type ExternalProduct } from "./externalProducts";

export interface ExternalProductJP extends Omit<ExternalProduct, 'price' | 'compareAt'> {
  price: number;
  compareAt: number;
  titleJP: string;
  descriptionJP: string;
}

export const externalProductsJP: ExternalProductJP[] = externalProducts.map((p, i) => ({
  ...p,
  price: 18900,
  compareAt: 36900,
  titleJP: [
    "Mind 001 ブラッククローム",
    "Mind 001 ソーラーレッド",
    "Mind 001 ライトスモークグレー",
  ][i],
  descriptionJP: [
    "MND-001 ブラッククロームは、ステルスラグジュアリーの象徴。光沢のあるブラックレザーアッパーにメタリッククロームのスウッシュディテールが、ダークでプレミアムな仕上がりを実現。",
    "MND-001 ソーラーレッドでスタイルに火をつけろ。鮮やかなソーラーレッドのアッパーにブラックスウッシュのアクセントが目を引くシルエットを作り出す。",
    "MND-001 ライトスモークグレーは、楽な万能性。クリーンなスモークグレーメッシュアッパーにホワイトスウッシュのディテールが洗練された日常的な美学を提供。",
  ][i],
}));

export function externalProductJPToShopifyFormat(product: ExternalProductJP) {
  return {
    node: {
      id: `gid://external/${product.handle}`,
      title: product.titleJP,
      description: product.descriptionJP,
      handle: product.handle,
      vendor: product.vendor,
      productType: product.productType,
      tags: ["nike-mind", "mnd-001", "jp"],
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
