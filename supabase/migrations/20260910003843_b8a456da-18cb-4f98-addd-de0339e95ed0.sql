CREATE OR REPLACE FUNCTION public.get_my_whop_orders()
RETURNS TABLE(
  order_number text,
  product_name text,
  amount numeric,
  currency text,
  quantity integer,
  paid_at timestamptz,
  tracking_code text,
  tracking_url text,
  shipped_at timestamptz,
  created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT w.order_number, w.product_name, w.amount, w.currency, w.quantity,
         w.paid_at, w.tracking_code, w.tracking_url, w.shipped_email_sent_at, w.created_at
  FROM public.whop_orders w
  WHERE auth.uid() IS NOT NULL
    AND lower(coalesce(w.email,'')) = lower(coalesce((auth.jwt() ->> 'email'), '__none__'))
  ORDER BY coalesce(w.paid_at, w.created_at) DESC
$$;

REVOKE ALL ON FUNCTION public.get_my_whop_orders() FROM public;
GRANT EXECUTE ON FUNCTION public.get_my_whop_orders() TO authenticated;