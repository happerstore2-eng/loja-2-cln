
CREATE TABLE public.shopify_stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  domain text NOT NULL UNIQUE,
  access_token text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.shopify_stores TO service_role;

ALTER TABLE public.shopify_stores ENABLE ROW LEVEL SECURITY;

-- No public policies: only service_role (edge functions) can read/write.

CREATE TRIGGER update_shopify_stores_updated_at
BEFORE UPDATE ON public.shopify_stores
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
