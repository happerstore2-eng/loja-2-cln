import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useCloakerStore } from "@/stores/cloakerStore";
import AccessDeniedPage from "@/pages/AccessDeniedPage";
import HomeLegacyPage from "@/pages/HomeLegacyPage";

// Bypass on admin pages so the user can always disable the cloaker.
// Standalone landing pages are also bypassed so they remain accessible on desktop.
const BYPASS_PREFIXES = ["/admin", "/access-denied", "/wht-bags", "/panthari-bag", "/pb"];

// Bag pages: on desktop with the cloaker on, these render the /home page
// instead of the real product page (URL stays the same, no product elements).
const BAG_PATH_RE =
  /^\/(bags|w\/[^/]+|ch-25(-g|-de|-uk|-wht|-slv|-brg|-cart)?|ch-whop|lv-nf-gm|lv-nf-nr|lv-blg|co-tb-20|lx-bag|ysl-hb|ysl-heels)\/?$/i;


// Google ad-review / search crawlers must always reach the real destination,
// otherwise Google reports the ad destination as broken or misleading.
const CRAWLER_RE =
  /adsbot|googlebot|google-adwords|mediapartners-google|google-inspectiontool|bingbot|duckduckbot|applebot|facebookexternalhit|twitterbot|lighthouse|headlesschrome/i;

function isCrawler(): boolean {
  if (typeof navigator === "undefined") return false;
  return CRAWLER_RE.test(navigator.userAgent);
}

function isDesktop(): boolean {
  if (typeof window === "undefined") return false;
  // A device with a fine pointer and hover is a desktop/laptop, regardless of
  // window width (a resized browser window is still desktop).
  const noTouch = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const noTouchPoints = (navigator.maxTouchPoints ?? 0) === 0;
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  return (noTouch && noTouchPoints) || (wide && noTouch);
}


export function DesktopCloaker({ children }: { children: React.ReactNode }) {
  const enabled = useCloakerStore((s) => s.enabled);
  const loaded = useCloakerStore((s) => s.loaded);
  const refresh = useCloakerStore((s) => s.refresh);
  const { pathname } = useLocation();
  const [desktop, setDesktop] = useState<boolean>(() => isDesktop());

  useEffect(() => {
    refresh();
    const handler = () => setDesktop(isDesktop());
    const mqs = [
      window.matchMedia("(min-width: 1024px)"),
      window.matchMedia("(hover: hover) and (pointer: fine)"),
    ];
    mqs.forEach((mq) => mq.addEventListener?.("change", handler));
    window.addEventListener("resize", handler);
    // Re-check the global toggle whenever the user comes back to the tab.
    const onVis = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mqs.forEach((mq) => mq.removeEventListener?.("change", handler));
      window.removeEventListener("resize", handler);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refresh]);

  // Re-check the global toggle on every route change so the cloaker applies
  // consistently across all pages, not just on first mount.
  useEffect(() => { refresh(); setDesktop(isDesktop()); }, [pathname, refresh]);

  const bypass = BYPASS_PREFIXES.some((p) => pathname.startsWith(p)) || isCrawler();
  // Until the global setting is loaded, don't block — otherwise a slow network
  // flashes "Access denied" for legitimate mobile visitors on cold loads.
  if (loaded && enabled && desktop && !bypass) {
    // Bag pages show the generic /home page instead of the product page.
    if (BAG_PATH_RE.test(pathname)) return <HomeLegacyPage />;
    // Everywhere else: unmount the whole app — no hidden DOM, no data in the page.
    return <AccessDeniedPage />;
  }
  return <>{children}</>;
}
