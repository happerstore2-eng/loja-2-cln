
-- Table
CREATE TABLE public.pixel_configs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  platform text NOT NULL CHECK (platform IN ('facebook','tiktok')),
  pixel_id text NOT NULL,
  api_token text,
  label text NOT NULL DEFAULT '',
  pages text[] NOT NULL DEFAULT ARRAY['*']::text[],
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Lock down direct access; only service_role + RPCs touch the table
GRANT ALL ON public.pixel_configs TO service_role;
ALTER TABLE public.pixel_configs ENABLE ROW LEVEL SECURITY;
-- (no policies for anon/authenticated => no direct access)

CREATE TRIGGER pixel_configs_updated_at
  BEFORE UPDATE ON public.pixel_configs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RPC: list pixels WITHOUT the api_token
CREATE OR REPLACE FUNCTION public.list_pixels()
RETURNS TABLE (
  id uuid,
  platform text,
  pixel_id text,
  label text,
  pages text[],
  enabled boolean,
  has_token boolean,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, platform, pixel_id, label, pages, enabled,
         (api_token IS NOT NULL AND length(api_token) > 0) AS has_token,
         created_at, updated_at
  FROM public.pixel_configs
  ORDER BY created_at DESC;
$$;

-- RPC: list active pixels for current PageView injection (also no token)
CREATE OR REPLACE FUNCTION public.list_active_pixels()
RETURNS TABLE (
  id uuid,
  platform text,
  pixel_id text,
  pages text[]
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, platform, pixel_id, pages
  FROM public.pixel_configs
  WHERE enabled = true;
$$;

-- RPC: upsert (create or update non-secret fields)
CREATE OR REPLACE FUNCTION public.upsert_pixel(
  _id uuid,
  _platform text,
  _pixel_id text,
  _label text,
  _pages text[],
  _enabled boolean
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id uuid;
BEGIN
  IF _platform NOT IN ('facebook','tiktok') THEN
    RAISE EXCEPTION 'invalid platform';
  END IF;
  IF _pixel_id IS NULL OR length(trim(_pixel_id)) = 0 THEN
    RAISE EXCEPTION 'pixel_id required';
  END IF;

  IF _id IS NULL THEN
    INSERT INTO public.pixel_configs (platform, pixel_id, label, pages, enabled)
    VALUES (_platform, _pixel_id, COALESCE(_label,''), COALESCE(_pages, ARRAY['*']::text[]), COALESCE(_enabled,true))
    RETURNING id INTO new_id;
  ELSE
    UPDATE public.pixel_configs
       SET platform = _platform,
           pixel_id = _pixel_id,
           label = COALESCE(_label,''),
           pages = COALESCE(_pages, ARRAY['*']::text[]),
           enabled = COALESCE(_enabled,true)
     WHERE id = _id
    RETURNING id INTO new_id;
  END IF;

  RETURN new_id;
END;
$$;

-- RPC: write-only token setter
CREATE OR REPLACE FUNCTION public.set_pixel_token(_id uuid, _token text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.pixel_configs
     SET api_token = NULLIF(_token, '')
   WHERE id = _id;
$$;

-- RPC: delete
CREATE OR REPLACE FUNCTION public.delete_pixel(_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.pixel_configs WHERE id = _id;
$$;

-- Grant execution to anon + authenticated (no login dashboard)
GRANT EXECUTE ON FUNCTION public.list_pixels() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_active_pixels() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_pixel(uuid, text, text, text, text[], boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_pixel_token(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_pixel(uuid) TO anon, authenticated;

-- Seed existing hardcoded pixels (no token — user pastes via dashboard)
INSERT INTO public.pixel_configs (platform, pixel_id, label, pages, enabled)
VALUES
  ('facebook', '2045382523038174', 'Facebook Principal', ARRAY['*']::text[], true),
  ('tiktok',   'CSGN1KJC77U2A12HQ7HG', 'TikTok Principal', ARRAY['*']::text[], true);
