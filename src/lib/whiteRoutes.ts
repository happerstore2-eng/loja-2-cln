/**
 * Unbranded ("white") side of the store: panthari-oficial.com.
 * Every white menu entry has its own dedicated route so the chrome
 * (logo link + navigation) never sends the visitor to the branded /home.
 */
export const WHITE_PATHS = ["/", "/shop", "/track", "/support", "/orders", "/refund"];
export const WHITE_PREFIXES = ["/b/", "/p/"];

// The unbranded ("white") chrome is disabled: every page now uses the same
// branded header/footer as /home.
export const isWhitePath = (_pathname: string): boolean => false;
