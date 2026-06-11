
-- Remove street-level shipping address from public tracking RPC (PII protection)
DROP FUNCTION IF EXISTS public.get_order_tracking(text);

CREATE OR REPLACE FUNCTION public.get_order_tracking(order_num text)
RETURNS TABLE (
  order_number text,
  created_at timestamp with time zone,
  status text,
  estimated_delivery date
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT o.order_number, o.created_at, o.status, o.estimated_delivery
  FROM public.orders o
  WHERE upper(o.order_number) = upper(order_num)
     OR upper(coalesce(o.tracking_code, '')) = upper(order_num)
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_order_tracking(text) TO anon, authenticated;

-- Lock down search_path on remaining SECURITY DEFINER functions
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public;
