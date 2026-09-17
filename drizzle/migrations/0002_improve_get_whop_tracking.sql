DROP FUNCTION IF EXISTS public.get_whop_tracking(text);

CREATE OR REPLACE FUNCTION public.get_whop_tracking(code text)
 RETURNS TABLE(order_number text, created_at timestamp with time zone, shipping_city text, shipping_state text, shipping_country text, customer_first_name text, product_name text, tracking_code text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  WITH q AS (
    SELECT upper(replace(replace(coalesce(code, ''), '#', ''), ' ', '')) AS c
  )
  SELECT
    w.order_number,
    coalesce(w.paid_at, w.created_at) AS created_at,
    nullif(coalesce(w.shipping_address->>'city', w.shipping_address->>'City'), '') AS shipping_city,
    nullif(coalesce(w.shipping_address->>'state', w.shipping_address->>'State', w.shipping_address->>'province'), '') AS shipping_state,
    nullif(coalesce(w.shipping_address->>'country', w.shipping_address->>'Country', w.shipping_address->>'country_code'), '') AS shipping_country,
    nullif(split_part(coalesce(w.customer_name, ''), ' ', 1), '') AS customer_first_name,
    nullif(coalesce(w.product_name, ''), '') AS product_name,
    nullif(coalesce(w.tracking_code, ''), '') AS tracking_code
  FROM public.whop_orders w, q
  WHERE q.c <> ''
    AND (
      upper(replace(coalesce(w.tracking_code, ''), ' ', '')) = q.c
      OR upper(replace(coalesce(w.order_number, ''), '#', '')) = q.c
      OR upper(replace(coalesce(w.payment_id, ''), ' ', '')) = q.c
      OR upper(trim(coalesce(w.email, ''))) = upper(trim(coalesce(code, '')))
    )
  ORDER BY coalesce(w.paid_at, w.created_at) DESC
  LIMIT 1;
$function$;

GRANT EXECUTE ON FUNCTION public.get_whop_tracking(text) TO anon, authenticated;