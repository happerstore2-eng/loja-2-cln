
-- Lock down pixel_configs: API tokens must never be readable by clients
REVOKE ALL ON public.pixel_configs FROM anon, authenticated;
GRANT ALL ON public.pixel_configs TO service_role;

-- Explicit restrictive policy denying any client (non-service) access to pixel_configs
DROP POLICY IF EXISTS "Deny all client access to pixel_configs" ON public.pixel_configs;
CREATE POLICY "Deny all client access to pixel_configs"
  ON public.pixel_configs
  AS RESTRICTIVE
  FOR ALL
  TO anon, authenticated
  USING (false)
  WITH CHECK (false);

-- Lock down orders inserts: orders are created server-side via shopify-webhook (service role only)
REVOKE INSERT, UPDATE, DELETE ON public.orders FROM anon, authenticated;
GRANT SELECT ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

-- Remove the client INSERT policy; only service role inserts orders now
DROP POLICY IF EXISTS "Users can insert own orders" ON public.orders;
