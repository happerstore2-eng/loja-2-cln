/**
 * Captures the ad-click identifiers (Facebook / TikTok) present on the page so
 * server-side Purchase events can be attributed to the campaign that drove the sale.
 */
const cookie = (name: string) =>
  document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1];

export function getClickIds() {
  const params = new URLSearchParams(window.location.search);

  let fbc = cookie("_fbp") && cookie("_fbc") ? cookie("_fbc") : cookie("_fbc");
  const fbclid = params.get("fbclid");
  if (!fbc && fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`;

  const ttclid = params.get("ttclid") || cookie("ttclid") || undefined;

  const ids = {
    fbc: fbc || undefined,
    fbp: cookie("_fbp") || undefined,
    ttclid,
    ttp: cookie("_ttp") || undefined,
  };

  // Persist so the identifiers survive navigation to the checkout page.
  try {
    const stored = JSON.parse(localStorage.getItem("pnt_click_ids") || "{}");
    const merged = { ...stored, ...Object.fromEntries(Object.entries(ids).filter(([, v]) => v)) };
    localStorage.setItem("pnt_click_ids", JSON.stringify(merged));
    return merged as typeof ids;
  } catch {
    return ids;
  }
}
