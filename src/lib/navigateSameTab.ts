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
