-- Stop exposing the raw checkout price/rate tables (they include the hidden checkout store domain).
DROP POLICY IF EXISTS "Checkout prices are public" ON public.checkout_prices;
DROP POLICY IF EXISTS "Checkout rates are public" ON public.checkout_rates;

REVOKE ALL ON public.checkout_prices FROM anon, authenticated;
REVOKE ALL ON public.checkout_rates FROM anon, authenticated;
GRANT ALL ON public.checkout_prices TO service_role;
GRANT ALL ON public.checkout_rates TO service_role;

-- Narrow, read-only accessors returning only the display fields the storefront needs.
CREATE OR REPLACE FUNCTION public.get_checkout_prices(_country text)
RETURNS TABLE(variant_id text, currency text, amount numeric)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.variant_id, p.currency, p.amount
  FROM public.checkout_prices p
  WHERE _country ~ '^[A-Za-z]{2}$'
    AND p.country = upper(_country)
$$;

CREATE OR REPLACE FUNCTION public.get_checkout_rates()
RETURNS TABLE(country text, currency text, rate numeric)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.country, r.currency, r.rate
  FROM public.checkout_rates r
$$;

REVOKE ALL ON FUNCTION public.get_checkout_prices(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_checkout_rates() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_checkout_prices(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_checkout_rates() TO anon, authenticated, service_role;