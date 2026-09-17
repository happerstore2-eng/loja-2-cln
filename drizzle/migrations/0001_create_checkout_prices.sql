CREATE TABLE public.checkout_prices (
  variant_id text NOT NULL,
  country text NOT NULL,
  currency text NOT NULL,
  amount numeric NOT NULL,
  domain text,
  measured_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (variant_id, country)
);

GRANT SELECT ON public.checkout_prices TO anon;
GRANT SELECT ON public.checkout_prices TO authenticated;
GRANT ALL ON public.checkout_prices TO service_role;

ALTER TABLE public.checkout_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Checkout prices are public" ON public.checkout_prices FOR SELECT USING (true);