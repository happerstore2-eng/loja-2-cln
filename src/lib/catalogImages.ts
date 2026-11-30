/**
 * Storefront image URLs.
 * `/__l5e/assets-v1/` is a Lovable preview prefix. On usepanthari.com those
 * paths return the HTML app shell, so cards render with naturalWidth 0.
 * A few brand CDNs also refuse the image request from this site.
 */

const LOVABLE_ASSET_PREFIX = "/__l5e/assets-v1/";

export const HOSTED_CATALOG_IMAGES: Record<string, string> = {
  "https://image.celine.com/asset/9154eb06-393a-40e5-9061-e4fad7e57542/187363BFN-04LU_1_LIB.jpg?V2&im=Resize=(1440)":
    "/assets/celine-classique-triomphe.jpg",
  "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM2_Front%20view.png?wid=1090&hei=1090":
    "/assets/lv-pochette-felicie-front.png",
  "https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM2_Front%20view.png?wid=1090&hei=1090":
    "/assets/alma-bb-front-view.png",
};

export function catalogImageUrl(url: string): string {
  if (!url) return url;
  const hosted = HOSTED_CATALOG_IMAGES[url];
  if (hosted) return hosted;
  if (url.startsWith(LOVABLE_ASSET_PREFIX)) {
    return `/assets/${url.slice(LOVABLE_ASSET_PREFIX.length)}`;
  }
  return url;
}

export const ALMA_BB_HOME_HANDLE = "louis-vuitton-alma-bb-bag";

/**
 * Photo for one home-page bag card.
 * Alma BB uses images[1] (the Louis Vuitton front view) and that choice is
 * fixed: the card does not swap to another photo on hover.
 * Every other card keeps images[0], including the Alma BB product page.
 */
export function homeBagCardImage(product: { handle: string; images?: string[] | null }): {
  src: string;
  fixed: boolean;
} {
  const images = (product.images ?? []).map((url) => catalogImageUrl(url));
  if (product.handle === ALMA_BB_HOME_HANDLE && images[1]) {
    return { src: images[1], fixed: true };
  }
  return { src: images[0] || "", fixed: false };
}
