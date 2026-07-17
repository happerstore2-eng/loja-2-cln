
-- 1) Pixel admin RPCs: revoke from anon/authenticated, keep service_role only
REVOKE EXECUTE ON FUNCTION public.list_pixels() FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.list_active_pixels() FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.upsert_pixel(uuid, text, text, text, text[], boolean) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.set_pixel_token(uuid, text) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.delete_pixel(uuid) FROM anon, authenticated, PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_pixels() TO service_role;
GRANT EXECUTE ON FUNCTION public.list_active_pixels() TO service_role;
GRANT EXECUTE ON FUNCTION public.upsert_pixel(uuid, text, text, text, text[], boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.set_pixel_token(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_pixel(uuid) TO service_role;

-- 2) refund_requests: replace always-true INSERT policy with a validating check
DROP POLICY IF EXISTS "Anyone can submit refund request" ON public.refund_requests;
CREATE POLICY "Anyone can submit refund request"
  ON public.refund_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    full_name IS NOT NULL AND length(btrim(full_name)) BETWEEN 2 AND 200
    AND email IS NOT NULL AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND length(email) <= 320
    AND order_number IS NOT NULL AND length(btrim(order_number)) BETWEEN 3 AND 100
    AND confirm_accurate = true
    AND confirm_reviewed_policy = true
    AND confirm_understand = true
  );

-- 3) review-images bucket: remove blanket public SELECT; access is granted via signed URLs
DROP POLICY IF EXISTS "Public read review images" ON storage.objects;
