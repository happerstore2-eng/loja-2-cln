CREATE TABLE IF NOT EXISTS public.whop_events_sent (
  payment_id text PRIMARY KEY,
  value numeric,
  currency text,
  sent_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.whop_events_sent TO service_role;
ALTER TABLE public.whop_events_sent ENABLE ROW LEVEL SECURITY;