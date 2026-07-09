
CREATE TABLE public.checkout_configs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  domain TEXT NOT NULL,
  variants JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.checkout_configs TO service_role;
ALTER TABLE public.checkout_configs ENABLE ROW LEVEL SECURITY;

-- Public read of the ACTIVE config only, via RPC below. Table itself locked.
CREATE POLICY "no direct access" ON public.checkout_configs FOR SELECT USING (false);

CREATE UNIQUE INDEX only_one_active_checkout ON public.checkout_configs (is_active) WHERE is_active = true;

CREATE TRIGGER trg_checkout_configs_updated
  BEFORE UPDATE ON public.checkout_configs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Public: returns ONLY the currently active config (no secrets)
CREATE OR REPLACE FUNCTION public.get_active_checkout_config()
RETURNS TABLE(id UUID, name TEXT, domain TEXT, variants JSONB)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, name, domain, variants
  FROM public.checkout_configs
  WHERE is_active = true
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_active_checkout_config() TO anon, authenticated;
