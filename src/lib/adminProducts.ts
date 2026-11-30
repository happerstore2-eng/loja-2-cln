import { supabase } from "@/integrations/supabase/client";
import { catalogImageUrl } from "@/lib/catalogImages";

export type AdminProduct = {
  id: string;
  handle: string;
  title: string;
  vendor: string | null;
  description: string | null;
  price: number;
  compare_at: number | null;
  images: string[];
  /** Never exposed to the storefront; only available via protected admin functions. */
  cost: number | null;
  review_slot_key: string | null;
  show_on_home: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

function normalize(row: any): AdminProduct {
  return {
    ...row,
    price: Number(row.price ?? 0),
    compare_at: row.compare_at == null ? null : Number(row.compare_at),
    cost: row.cost == null ? null : Number(row.cost),
    images: Array.isArray(row.images) ? row.images.map((url: string) => catalogImageUrl(url)) : [],
  };
}

/** Public catalog fields only (no internal cost), already sorted by sort_order/created_at. */
async function fetchPublicCatalog(): Promise<AdminProduct[]> {
  const { data, error } = await supabase.rpc("list_public_admin_products");
  if (error) {
    console.warn("[adminProducts] fetch failed", error);
    return [];
  }
  return ((data as any[]) || []).map(normalize);
}

export async function fetchAdminProductsPublic(): Promise<AdminProduct[]> {
  return (await fetchPublicCatalog()).filter((p) => p.show_on_home);
}

export async function fetchAdminProductByHandle(handle: string): Promise<AdminProduct | null> {
  if (!handle) return null;
  return (await fetchPublicCatalog()).find((p) => p.handle === handle) ?? null;
}

/** All admin products, including ones hidden from the home "Just In" section. */
export async function fetchAdminProductsAll(): Promise<AdminProduct[]> {
  return fetchPublicCatalog();
}
