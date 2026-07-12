import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useCloakerStore } from "@/stores/cloakerStore";
import AccessDeniedPage from "@/pages/AccessDeniedPage";

// Bypass on admin pages so the user can always disable the cloaker.
const BYPASS_PREFIXES = ["/admin", "/access-denied"];

function isDesktop(): boolean {
  if (typeof window === "undefined") return false;
  const wide = window.matchMedia("(min-width: 1024px)").matches;
  const noTouch = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  return wide && noTouch;
}

export function DesktopCloaker({ children }: { children: React.ReactNode }) {
  const enabled = useCloakerStore((s) => s.enabled);
  const { pathname } = useLocation();
  const [desktop, setDesktop] = useState<boolean>(() => isDesktop());

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = () => setDesktop(isDesktop());
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  const bypass = BYPASS_PREFIXES.some((p) => pathname.startsWith(p));
  if (enabled && desktop && !bypass) {
    return <AccessDeniedPage />;
  }
  return <>{children}</>;
}
