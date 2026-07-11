import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Returns an array of image URLs for a product's review slots.
 * If a slot has an override in DB, uses it; otherwise falls back to the
 * default passed in (or empty string if no default).
 */
export function useReviewOverrides(productKey: string, defaults: string[] = []): string[] {
  const [images, setImages] = useState<string[]>(defaults);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("review_image_overrides")
        .select("slot_index, image_url")
        .eq("product_key", productKey);
      if (cancelled) return;
      const map = new Map<number, string>();
      (data || []).forEach((r: any) => map.set(r.slot_index, r.image_url));
      const maxSlot = Math.max(defaults.length - 1, ...Array.from(map.keys(), (k) => k));
      const out: string[] = [];
      for (let i = 0; i <= maxSlot; i++) {
        out.push(map.get(i) ?? defaults[i] ?? "");
      }
      setImages(out);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productKey]);

  return images;
}
