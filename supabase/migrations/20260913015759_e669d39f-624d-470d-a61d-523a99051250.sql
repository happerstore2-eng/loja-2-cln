DROP TABLE IF EXISTS public.quickdrop_products;
ALTER TABLE public.whop_orders
  DROP COLUMN IF EXISTS quickdrop_order_no,
  DROP COLUMN IF EXISTS quickdrop_sent_at,
  DROP COLUMN IF EXISTS quickdrop_error;