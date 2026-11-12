DROP POLICY IF EXISTS "Public can read admin products" ON public.admin_products;
DROP POLICY IF EXISTS "Public can read review overrides" ON public.review_image_overrides;

REVOKE SELECT ON public.admin_products FROM anon, authenticated;
REVOKE SELECT ON public.review_image_overrides FROM anon, authenticated;
GRANT ALL ON public.admin_products TO service_role;
GRANT ALL ON public.review_image_overrides TO service_role;

CREATE OR REPLACE FUNCTION public.list_public_admin_products()
RETURNS TABLE(id uuid, handle text, title text, vendor text, description text, price numeric, compare_at numeric, images jsonb, review_slot_key text, show_on_home boolean, sort_order integer, created_at timestamptz, updated_at timestamptz)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT p.id, p.handle, p.title, p.vendor, p.description, p.price, p.compare_at, p.images,
         p.review_slot_key, p.show_on_home, p.sort_order, p.created_at, p.updated_at
  FROM public.admin_products p
  ORDER BY p.sort_order ASC, p.created_at DESC;
$$;

CREATE OR REPLACE FUNCTION public.get_review_overrides(_product_key text)
RETURNS TABLE(slot_index integer, image_url text)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT o.slot_index, o.image_url
  FROM public.review_image_overrides o
  WHERE _product_key IS NOT NULL
    AND length(_product_key) BETWEEN 1 AND 200
    AND o.product_key = _product_key;
$$;

REVOKE ALL ON FUNCTION public.list_public_admin_products() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_review_overrides(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_public_admin_products() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_review_overrides(text) TO anon, authenticated, service_role;