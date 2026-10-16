ALTER TABLE public.shopify_stores ADD COLUMN IF NOT EXISTS pushcut_url text, ADD COLUMN IF NOT EXISTS pushcut_name text, ADD COLUMN IF NOT EXISTS pushcut_since timestamptz;
CREATE TABLE IF NOT EXISTS public.pushcut_sent (order_key text PRIMARY KEY, sent_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.pushcut_sent TO service_role;
ALTER TABLE public.pushcut_sent ENABLE ROW LEVEL SECURITY;
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;