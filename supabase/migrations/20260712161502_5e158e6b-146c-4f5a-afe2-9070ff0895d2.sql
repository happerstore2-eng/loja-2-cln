
ALTER TABLE public.ad_spend ADD COLUMN IF NOT EXISTS end_date DATE;
UPDATE public.ad_spend SET end_date = date WHERE end_date IS NULL;
ALTER TABLE public.ad_spend ALTER COLUMN end_date SET NOT NULL;
ALTER TABLE public.ad_spend DROP CONSTRAINT IF EXISTS ad_spend_date_store_id_platform_key;
ALTER TABLE public.ad_spend ADD CONSTRAINT ad_spend_range_store_platform_key UNIQUE (date, end_date, store_id, platform);
CREATE INDEX IF NOT EXISTS ad_spend_end_date_idx ON public.ad_spend(end_date);

ALTER TABLE public.product_costs ADD COLUMN IF NOT EXISTS product_id TEXT;
ALTER TABLE public.product_costs ADD COLUMN IF NOT EXISTS product_title TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS product_costs_product_id_key ON public.product_costs(product_id) WHERE product_id IS NOT NULL;
