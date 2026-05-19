-- Public RPC to fetch minimal tracking info for an order by its order_number
-- or tracking_code. Returns only fields needed for the tracking timeline
-- (no user_id, no totals), so it is safe to expose to anonymous visitors.
CREATE OR REPLACE FUNCTION public.get_order_tracking(order_num text)
RETURNS TABLE (
  order_number text,
  created_at timestamp with time zone,
  shipping_address text,
  status text,
  estimated_delivery date
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT o.order_number, o.created_at, o.shipping_address, o.status, o.estimated_delivery
  FROM public.orders o
  WHERE upper(o.order_number) = upper(order_num)
     OR upper(coalesce(o.tracking_code, '')) = upper(order_num)
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_order_tracking(text) TO anon, authenticated;