import { useEffect, useState } from "react";
import { LUXURY_BAGS, applyAdminOverrides, adminOnlyProducts, type LuxuryBag } from "@/lib/luxuryBagsCatalog";
import { fetchAdminProductsPublic, type AdminProduct } from "@/lib/adminProducts";

/**
 * Full shop catalog: static luxury bags (with dashboard overrides applied)
 * plus every product created through the admin Products page.
 */
export function useAllBags(): LuxuryBag[] {
  const [bags, setBags] = useState<LuxuryBag[]>(LUXURY_BAGS);

  useEffect(() => {
    let cancelled = false;
    fetchAdminProductsPublic()
      .then((rows: AdminProduct[]) => {
        if (cancelled || !rows.length) return;
        const merged = applyAdminOverrides(LUXURY_BAGS, rows as any);
        const extras: LuxuryBag[] = adminOnlyProducts(rows, LUXURY_BAGS).map((p) => ({
          key: `admin:${p.handle}` as any,
          name: p.title,
          brand: p.vendor || undefined,
          image: p.images?.[0] || "",
          price: p.price,
          compare: p.compare_at ?? p.price,
          href: `/shop/${p.handle}`,
          contain: true,
        })) as LuxuryBag[];
        setBags([...merged, ...extras.filter((b) => b.image)]);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return bags;
}
