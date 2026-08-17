-- Pixel admin RPCs: service_role only
REVOKE ALL ON FUNCTION public.list_pixels() FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.upsert_pixel(uuid, text, text, text, text[], boolean) FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.set_pixel_token(uuid, text) FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.delete_pixel(uuid) FROM anon, authenticated, PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_pixels() TO service_role;
GRANT EXECUTE ON FUNCTION public.upsert_pixel(uuid, text, text, text, text[], boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.set_pixel_token(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_pixel(uuid) TO service_role;

-- Settings: reads stay public, writes are service_role only
REVOKE ALL ON FUNCTION public.set_setting(text, jsonb) FROM anon, authenticated, PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_setting(text, jsonb) TO service_role;

-- Refund requests: keep insert-only for the public, no reads
REVOKE SELECT, UPDATE, DELETE ON public.refund_requests FROM anon, authenticated;
GRANT INSERT ON public.refund_requests TO anon, authenticated;
GRANT ALL ON public.refund_requests TO service_role;