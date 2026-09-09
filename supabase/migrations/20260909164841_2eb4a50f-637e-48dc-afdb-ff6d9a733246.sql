CREATE TABLE public.whop_attribution (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text,
  plan_id text,
  fbc text,
  fbp text,
  ttclid text,
  ttp text,
  user_agent text,
  client_ip text,
  email text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.whop_attribution TO service_role;
ALTER TABLE public.whop_attribution ENABLE ROW LEVEL SECURITY;
CREATE POLICY "no client access" ON public.whop_attribution FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
CREATE INDEX idx_whop_attr_session ON public.whop_attribution(session_id);
CREATE INDEX idx_whop_attr_created ON public.whop_attribution(created_at DESC);