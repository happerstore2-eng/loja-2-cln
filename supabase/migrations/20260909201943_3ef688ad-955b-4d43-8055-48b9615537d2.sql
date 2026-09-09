CREATE TABLE IF NOT EXISTS public.whop_orders (
  payment_id text PRIMARY KEY,
  order_number text,
  email text,
  customer_name text,
  product_name text,
  plan_id text,
  amount numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  quantity integer NOT NULL DEFAULT 1,
  paid_at timestamptz,
  confirmation_sent_at timestamptz,
  tracking_code text,
  tracking_url text,
  shipped_email_sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.whop_orders TO service_role;
ALTER TABLE public.whop_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "no client access to whop_orders"
  ON public.whop_orders FOR ALL
  TO anon, authenticated
  USING (false) WITH CHECK (false);

CREATE TRIGGER trg_whop_orders_updated
  BEFORE UPDATE ON public.whop_orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();