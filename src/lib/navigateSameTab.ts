/**
 * Navigates the current tab to an external URL (checkout).
 *
 * Some mobile / in-app browsers open a brand new tab when a script assigns
 * `window.location.href` after an async step (the user gesture is already gone).
 * Driving the top-level window with `location.replace/assign` keeps the user
 * inside the same tab, and the anchor fallback covers older webviews.
 */
export function navigateSameTab(url: string) {
  if (!url) return;
  // Never leak the originating domain to the checkout (Shopify would record it
  // as the order's referring site / landing source). A rel="noreferrer" anchor
  // guarantees no Referer header regardless of the document referrer policy.
  try {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_self";
    a.rel = "noreferrer noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return;
  } catch {
    /* fall through to location-based navigation */
  }
  try {
    const target = window.top && window.top !== window ? window.top : window;
    target.location.assign(url);
    return;
  } catch {
    /* cross-origin top window — fall through */
  }
  try {
    window.location.assign(url);
    return;
  } catch {
    /* fall through */
  }
  const a = document.createElement("a");
  a.href = url;
  a.target = "_self";
  a.rel = "noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
}
