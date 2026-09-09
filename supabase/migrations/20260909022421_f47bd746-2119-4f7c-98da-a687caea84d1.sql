CREATE TABLE public.live_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  event text NOT NULL,
  path text,
  product text,
  value numeric NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'USD',
  country text,
  city text,
  lat double precision,
  lng double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX live_events_created_at_idx ON public.live_events (created_at DESC);

GRANT INSERT ON public.live_events TO anon, authenticated;
GRANT ALL ON public.live_events TO service_role;

ALTER TABLE public.live_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can log a live event"
ON public.live_events FOR INSERT TO anon, authenticated
WITH CHECK (
  length(session_id) BETWEEN 4 AND 64
  AND event IN ('page_view','add_to_cart','initiate_checkout','purchase','view_content')
  AND coalesce(length(path), 0) <= 300
  AND coalesce(length(product), 0) <= 200
  AND value >= 0 AND value <= 100000
  AND length(currency) <= 8
  AND coalesce(length(country), 0) <= 80
  AND coalesce(length(city), 0) <= 80
);