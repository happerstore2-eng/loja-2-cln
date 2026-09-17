import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { usePageCloakStore, resolveCloak } from "@/stores/pageCloakStore";
import { APP_ROUTES } from "@/lib/appRoutes";

/**
 * Page-level cloaker: when a route is configured and enabled in /admin/cloaker,
 * it renders another page's component in place of the original one — the URL
 * stays the same, but every element on the page comes from the target page.
 * Turning it off restores the original page.
 */
export function PageCloakRouter({ children }: { children: React.ReactNode }) {
  const cloaks = usePageCloakStore((s) => s.cloaks);
  const loaded = usePageCloakStore((s) => s.loaded);
  const refresh = usePageCloakStore((s) => s.refresh);
  const { pathname } = useLocation();
  // Safety net: never keep the screen blank for more than 3s.
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    refresh();
    const t = window.setTimeout(() => setTimedOut(true), 1200);
    return () => window.clearTimeout(t);
  }, [pathname, refresh]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "visible") refresh();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [refresh]);

  // Never cloak the admin console.
  if (pathname.startsWith("/admin")) return <>{children}</>;

  // Product pages under /w must always open their own content immediately.
  // They are no longer eligible for page-level substitutions.
  if (pathname.startsWith("/w/")) return <>{children}</>;

  // Until the cloak config is loaded, render nothing: otherwise the original
  // page mounts for a moment and its elements flash before being swapped.
  if (!loaded && !timedOut) return null;

  const target = resolveCloak(cloaks, pathname);
  if (!target) return <>{children}</>;

  const route = APP_ROUTES.find((r) => r.path === target);
  if (!route?.component) return <>{children}</>;

  const Target = route.component;
  // `key` forces a clean remount so no state/DOM from the original page leaks.
  return <Target key={target} />;
}

