/**
 * Unbranded ("white") side of the store: panthari-oficial.com.
 * Every white menu entry has its own dedicated route so the chrome
 * (logo link + navigation) never sends the visitor to the branded /home.
 */
export const WHITE_PATHS = ["/", "/shop", "/track", "/support", "/orders", "/refund"];
export const WHITE_PREFIXES = ["/b/", "/p/"];

export const isWhitePath = (pathname: string): boolean => {
  const p = pathname.replace(/\/+$/, "") || "/";
  return WHITE_PATHS.includes(p) || WHITE_PREFIXES.some((pre) => p.startsWith(pre));
};
