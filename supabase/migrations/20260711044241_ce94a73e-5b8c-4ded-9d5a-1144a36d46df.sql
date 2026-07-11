
CREATE TABLE public.product_costs (
  sku text PRIMARY KEY,
  name text,
  cost numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.product_costs TO service_role;
ALTER TABLE public.product_costs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "no client access" ON public.product_costs FOR ALL TO authenticated, anon USING (false) WITH CHECK (false);

CREATE TABLE public.ad_spend (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  date date NOT NULL,
  store_id text NOT NULL,
  platform text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (date, store_id, platform)
);
CREATE INDEX ad_spend_date_idx ON public.ad_spend(date);
GRANT ALL ON public.ad_spend TO service_role;
ALTER TABLE public.ad_spend ENABLE ROW LEVEL SECURITY;
CREATE POLICY "no client access" ON public.ad_spend FOR ALL TO authenticated, anon USING (false) WITH CHECK (false);

CREATE TRIGGER trg_product_costs_updated BEFORE UPDATE ON public.product_costs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_ad_spend_updated BEFORE UPDATE ON public.ad_spend
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
