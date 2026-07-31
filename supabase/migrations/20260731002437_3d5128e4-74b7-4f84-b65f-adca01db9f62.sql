CREATE OR REPLACE FUNCTION public.get_checkout_config_for_variant(_key text)
RETURNS TABLE(id uuid, name text, domain text, variants jsonb)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.id, c.name, c.domain, c.variants
  FROM public.checkout_configs c
  WHERE coalesce(nullif(c.variants->>_key, ''), '') <> ''
  ORDER BY c.is_active DESC, c.created_at ASC
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.get_checkout_config_for_variant(text) TO anon, authenticated, service_role;