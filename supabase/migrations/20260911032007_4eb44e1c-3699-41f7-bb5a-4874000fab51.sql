CREATE OR REPLACE FUNCTION public.get_whop_tracking(code text)
RETURNS TABLE(
  order_number text,
  created_at timestamptz,
  shipping_city text,
  shipping_state text,
  shipping_country text,
  customer_first_name text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    w.order_number,
    coalesce(w.paid_at, w.created_at) AS created_at,
    nullif(coalesce(w.shipping_address->>'city', w.shipping_address->>'City'), '') AS shipping_city,
    nullif(coalesce(w.shipping_address->>'state', w.shipping_address->>'State', w.shipping_address->>'province'), '') AS shipping_state,
    nullif(coalesce(w.shipping_address->>'country', w.shipping_address->>'Country', w.shipping_address->>'country_code'), '') AS shipping_country,
    nullif(split_part(coalesce(w.customer_name, ''), ' ', 1), '') AS customer_first_name
  FROM public.whop_orders w
  WHERE upper(replace(coalesce(w.tracking_code, ''), ' ', '')) = upper(replace(coalesce(code, ''), ' ', ''))
     OR upper(replace(coalesce(w.order_number, ''), '#', '')) = upper(replace(replace(coalesce(code, ''), '#', ''), ' ', ''))
  ORDER BY coalesce(w.paid_at, w.created_at) DESC
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_whop_tracking(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_whop_tracking(text) TO anon, authenticated, service_role;