
CREATE TABLE public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.get_setting(_key text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT value FROM public.site_settings WHERE key = _key;
$$;

CREATE OR REPLACE FUNCTION public.set_setting(_key text, _value jsonb)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.site_settings (key, value, updated_at)
  VALUES (_key, _value, now())
  ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now();
$$;

GRANT EXECUTE ON FUNCTION public.get_setting(text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_setting(text, jsonb) TO anon, authenticated;

INSERT INTO public.site_settings (key, value) VALUES ('cloaker_enabled', 'true'::jsonb)
ON CONFLICT (key) DO NOTHING;
