
CREATE TABLE public.review_image_overrides (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  product_key text NOT NULL,
  slot_index int NOT NULL,
  image_url text NOT NULL,
  storage_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_key, slot_index)
);

GRANT SELECT ON public.review_image_overrides TO anon, authenticated;
GRANT ALL ON public.review_image_overrides TO service_role;

ALTER TABLE public.review_image_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read review overrides"
  ON public.review_image_overrides FOR SELECT
  USING (true);

CREATE TRIGGER trg_review_overrides_updated
  BEFORE UPDATE ON public.review_image_overrides
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage policies: bucket review-images
CREATE POLICY "Public read review images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'review-images');
