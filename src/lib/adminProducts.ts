import { supabase } from "@/integrations/supabase/client";

export type AdminProduct = {
  id: string;
  handle: string;
  title: string;
  vendor: string | null;
  description: string | null;
  price: number;
  compare_at: number | null;
  images: string[];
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
    images: Array.isArray(row.images) ? row.images : [],
  };
}

export async function fetchAdminProductsPublic(): Promise<AdminProduct[]> {
  const { data, error } = await supabase
    .from("admin_products")
    .select("*")
    .eq("show_on_home", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    console.warn("[adminProducts] fetch failed", error);
    return [];
  }
  return (data || []).map(normalize);
}

export async function fetchAdminProductByHandle(handle: string): Promise<AdminProduct | null> {
  const { data, error } = await supabase
    .from("admin_products")
    .select("*")
    .eq("handle", handle)
    .maybeSingle();
  if (error) {
    console.warn("[adminProducts] fetch by handle failed", error);
    return null;
  }
  return data ? normalize(data) : null;
}

/** All admin products, including ones hidden from the home "Just In" section. */
export async function fetchAdminProductsAll(): Promise<AdminProduct[]> {
  const { data, error } = await supabase
    .from("admin_products")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    console.warn("[adminProducts] fetch all failed", error);
    return [];
  }
  return (data || []).map(normalize);
}
