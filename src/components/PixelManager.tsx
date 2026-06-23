import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { loadActivePixels } from "@/lib/pixelRegistry";
import { trackPageView } from "@/lib/fbPixel";

/**
 * Loads pixels once and fires PageView on every route change.
 * Mounted inside the BrowserRouter in App.tsx.
 */
export const PixelManager = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    void loadActivePixels();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await loadActivePixels();
      if (cancelled) return;
      trackPageView();
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return null;
};
