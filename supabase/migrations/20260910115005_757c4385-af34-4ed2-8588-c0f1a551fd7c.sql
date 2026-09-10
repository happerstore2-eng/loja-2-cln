ALTER TABLE public.whop_orders
  ADD COLUMN IF NOT EXISTS shipping_address jsonb,
  ADD COLUMN IF NOT EXISTS quickdrop_order_no text,
  ADD COLUMN IF NOT EXISTS quickdrop_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS quickdrop_error text;

CREATE TABLE IF NOT EXISTS public.quickdrop_products (
  plan_id text PRIMARY KEY,
  product_name text NOT NULL DEFAULT '',
  sku text NOT NULL DEFAULT '',
  supplier_product_id text NOT NULL DEFAULT '',
  supplier_variant_id text,
  view_url text NOT NULL DEFAULT '',
  quoted_price numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.quickdrop_products TO service_role;

ALTER TABLE public.quickdrop_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "no client access to quickdrop_products"
  ON public.quickdrop_products FOR ALL
  TO anon, authenticated
  USING (false) WITH CHECK (false);

DROP TRIGGER IF EXISTS trg_quickdrop_products_updated ON public.quickdrop_products;
CREATE TRIGGER trg_quickdrop_products_updated
  BEFORE UPDATE ON public.quickdrop_products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();