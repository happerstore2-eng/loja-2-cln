-- /s/louis-vuitton-alma-bb-bag only. The TTK copies keep their own rows at 189.
-- Shopify checkout for variant 54494183751864 is still USD 189, so this
-- updates the catalog price and hero image without rewriting measured checkout rows.
DO $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE public.admin_products
  SET price = 199.00,
      images = CASE
        WHEN COALESCE(images->>0, '') = '/assets/alma-bb-main.jpg' THEN images
        ELSE jsonb_build_array('/assets/alma-bb-main.jpg') || COALESCE(images, '[]'::jsonb)
      END,
      updated_at = now()
  WHERE handle = 'louis-vuitton-alma-bb-bag'
    AND title = 'Louis Vuitton Alma BB Bag';

  GET DIAGNOSTICS updated_count = ROW_COUNT;

  IF updated_count <> 1 THEN
    RAISE EXCEPTION 'Expected to update 1 Alma BB row, updated %', updated_count;
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.admin_products
    WHERE handle = 'louis-vuitton-alma-bb-bag'
      AND price = 199.00
      AND images->>0 = '/assets/alma-bb-main.jpg'
      AND images->>1 = 'https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM2_Front%20view.png?wid=1090&hei=1090'
      AND jsonb_array_length(images) = 8
  ) THEN
    RAISE EXCEPTION 'Alma BB hero image or 199.00 price verification failed; migration rolled back';
  END IF;

  IF (
    SELECT count(*)
    FROM public.admin_products
    WHERE handle IN ('lv-bb-ttk-1', 'lv-bb-ttk-2', 'lv-bb-ttk-3', 'lv-bb-ttk-4', 'lv-bb-ttk-5')
      AND price = 189.00
      AND COALESCE(images->>0, '') <> '/assets/alma-bb-main.jpg'
  ) <> 5 THEN
    RAISE EXCEPTION 'TTK Alma BB rows were changed; migration rolled back';
  END IF;
END;
$$;
