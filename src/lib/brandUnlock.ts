/**
 * Brand unlock: the storefront is white label by default. Only visitors that
 * arrive through the paid-traffic link (the secret query parameter below) see
 * the branded version of the product page. The unlock is remembered for the
 * browsing session so the brand does not disappear on internal navigation.
 */
const PARAM = "WkchXerIau";
const VALUE = "sSxmarT1vr";
const STORAGE_KEY = "pth_brand_unlock";

export function isBrandUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get(PARAM) === VALUE) {
      sessionStorage.setItem(STORAGE_KEY, "1");
      return true;
    }
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function useBrandUnlock(): boolean {
  return isBrandUnlocked();
}
