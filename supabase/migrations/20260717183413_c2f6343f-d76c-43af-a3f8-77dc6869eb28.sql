GRANT EXECUTE ON FUNCTION public.list_active_pixels() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.list_pixels() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_pixel(uuid, text, text, text, text[], boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.set_pixel_token(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.delete_pixel(uuid) TO anon, authenticated;