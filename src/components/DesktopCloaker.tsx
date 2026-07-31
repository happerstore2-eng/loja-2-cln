import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useCloakerStore } from "@/stores/cloakerStore";
import AccessDeniedPage from "@/pages/AccessDeniedPage";

// Bypass on admin pages so the user can always disable the cloaker.
const BYPASS_PREFIXES = ["/admin", "/access-denied"];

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
    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = () => setDesktop(isDesktop());
    mq.addEventListener?.("change", handler);
    // Re-check the global toggle whenever the user comes back to the tab.
    const onVis = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      mq.removeEventListener?.("change", handler);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refresh]);

  const bypass = BYPASS_PREFIXES.some((p) => pathname.startsWith(p));
  // Until the global setting is loaded, don't block — otherwise a slow network
  // flashes "Access denied" for legitimate mobile visitors on cold loads.
  if (loaded && enabled && desktop && !bypass) {
    // Render children hidden so if someone removes the overlay via devtools,
    // the underlying site remains completely invisible (desktop only).
    return (
      <>
        <div aria-hidden="true" style={{ display: "none", visibility: "hidden" }}>
          {children}
        </div>
        <AccessDeniedPage />
      </>
    );
  }
  return <>{children}</>;
}
