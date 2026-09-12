/**
 * Brand unlock: the storefront is white label by default. Only visitors that
 * arrive through a paid-traffic link (one of the secret query parameters
 * below) see the branded version of the product page. The unlock is remembered
 * for the browsing session so the brand does not disappear on internal
 * navigation.
 */
const SECRET_PARAMS: Record<string, string> = {
  // Facebook Ads (Chanel 25 Mini / /bga25)
  WkchXerIau: "sSxmarT1vr",
  // TikTok Ads (/bgc)
  FrlPo3gpxc: "5ujvzFh1pC",
  // Facebook Ads (/chbb)
  hqAAlwCyJJ: "cNt4FKtzrJ",
};
const STORAGE_KEY = "pth_brand_unlock";

export function isBrandUnlocked(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(window.location.search);
    for (const [param, value] of Object.entries(SECRET_PARAMS)) {
      if (params.get(param) === value) {
        sessionStorage.setItem(STORAGE_KEY, "1");
        return true;
      }
    }
    return sessionStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

export function useBrandUnlock(): boolean {
  return isBrandUnlocked();
}
