CREATE TABLE public.checkout_rates (
  country text PRIMARY KEY,
  currency text NOT NULL,
  rate numeric NOT NULL,
  usd_base numeric NOT NULL,
  domain text,
  measured_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.checkout_rates TO anon;
GRANT SELECT ON public.checkout_rates TO authenticated;
GRANT ALL ON public.checkout_rates TO service_role;

ALTER TABLE public.checkout_rates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Checkout rates are public" ON public.checkout_rates FOR SELECT USING (true);