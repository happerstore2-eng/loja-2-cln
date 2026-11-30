import { useEffect, useState } from "react";
import { fetchAdminProductsAll, type AdminProduct } from "@/lib/adminProducts";
import {
  findPublishedProduct,
  presentPublishedProduct,
  type PublishedView,
} from "@/lib/publishedProduct";

let cache: AdminProduct[] | null = null;
let pending: Promise<AdminProduct[]> | null = null;

/** Drops the in-memory catalog so the next read hits the database again. */
export function clearPublishedCatalogCache() {
  cache = null;
  pending = null;
}

/**
 * Public admin catalog. Requests in flight are shared. A forced read always
 * asks the database again so a save in /admin/products shows on the next view.
 */
export function loadPublishedCatalog(force = false): Promise<AdminProduct[]> {
  if (!force && pending) return pending;
  const run = fetchAdminProductsAll()
    .then((rows) => {
      cache = rows;
      return rows;
    })
    .finally(() => {
      if (pending === run) pending = null;
    });
  pending = run;
  return run;
}

export function usePublishedCatalog(): AdminProduct[] | null {
  const [rows, setRows] = useState<AdminProduct[] | null>(cache);

  useEffect(() => {
    let cancelled = false;
    const pull = (force: boolean) => {
      loadPublishedCatalog(force)
        .then((next) => {
          if (!cancelled) setRows(next);
        })
        .catch(() => {
          if (!cancelled) setRows((current) => current ?? []);
        });
    };
    pull(false);
    const onFocus = () => pull(true);
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  return rows;
}

/** Fields the product page should render for this handle, falling back until the row loads. */
export function usePublishedOffer(handle: string | null | undefined, fallback: PublishedView): PublishedView {
  const catalog = usePublishedCatalog();
  const row = findPublishedProduct(catalog, handle);
  return presentPublishedProduct(row, fallback);
}
