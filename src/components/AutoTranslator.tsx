import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLocaleStore } from "@/stores/localeStore";
import { startAutoTranslate, stopAutoTranslate } from "@/lib/autoTranslate";

/**
 * Mounts a runtime DOM translator that rewrites visible English text into the
 * detected user language via the `translate-batch` edge function. Admin routes
 * are skipped. Cache is stored in localStorage so subsequent visits are instant.
 */
export function AutoTranslator() {
  const language = useLocaleStore((s) => s.language);
  const { pathname } = useLocation();

  useEffect(() => {
    // Give the current route a moment to render before scanning.
    const t = window.setTimeout(() => startAutoTranslate(language), 300);
    return () => {
      window.clearTimeout(t);
      stopAutoTranslate();
    };
  }, [language, pathname]);

  return null;
}
