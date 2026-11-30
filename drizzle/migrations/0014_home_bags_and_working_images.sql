-- Home grid: handbags only, and image URLs that actually decode in the browser.
-- Kids Clear Bubble Umbrella stays in admin_products; it is only removed from home.
-- /__l5e/assets-v1/ is a Lovable preview prefix that returns HTML on the public domain.
-- Celine and Louis Vuitton CDN files are blocked when requested as images from this site,
-- so the home-card photos are hosted locally. Alma BB keeps images[0] as the shop hero.
DO $$
BEGIN
  UPDATE public.admin_products
  SET show_on_home = false,
      updated_at = now()
  WHERE handle = 'kids-clear-bubble-umbrella'
    AND show_on_home = true;

  UPDATE public.admin_products
  SET images = replace(images::text, '/__l5e/assets-v1/', '/assets/')::jsonb,
      updated_at = now()
  WHERE images::text LIKE '%/__l5e/assets-v1/%';

  UPDATE public.admin_products
  SET images = replace(
        images::text,
        'https://image.celine.com/asset/9154eb06-393a-40e5-9061-e4fad7e57542/187363BFN-04LU_1_LIB.jpg?V2&im=Resize=(1440)',
        '/assets/celine-classique-triomphe.jpg'
      )::jsonb,
      updated_at = now()
  WHERE handle = 'celine-classique-triomphe-bag-in-natural-calfskin-leather'
    AND images::text LIKE '%187363BFN-04LU_1_LIB.jpg%';

  UPDATE public.admin_products
  SET images = replace(
        images::text,
        'https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-pochette-felicie--M81896_PM2_Front%20view.png?wid=1090&hei=1090',
        '/assets/lv-pochette-felicie-front.png'
      )::jsonb,
      updated_at = now()
  WHERE handle = 'louis-vuitton-pochette-felicie'
    AND images::text LIKE '%M81896_PM2_Front%';

  UPDATE public.admin_products
  SET images = replace(
        images::text,
        'https://br.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-bolsa-alma-bb--M46990_PM2_Front%20view.png?wid=1090&hei=1090',
        '/assets/alma-bb-front-view.png'
      )::jsonb,
      updated_at = now()
  WHERE handle = 'louis-vuitton-alma-bb-bag'
    AND images::text LIKE '%M46990_PM2_Front%';

  IF EXISTS (
    SELECT 1 FROM public.admin_products
    WHERE handle = 'kids-clear-bubble-umbrella' AND show_on_home = true
  ) THEN
    RAISE EXCEPTION 'Kids Clear Bubble Umbrella is still flagged for the home grid';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.admin_products
    WHERE images::text LIKE '%/__l5e/assets-v1/%'
  ) THEN
    RAISE EXCEPTION 'Lovable preview image paths are still stored';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.admin_products
    WHERE handle = 'celine-classique-triomphe-bag-in-natural-calfskin-leather'
      AND show_on_home = true
      AND images->>0 = '/assets/celine-classique-triomphe.jpg'
  ) THEN
    RAISE EXCEPTION 'Celine home image was not hosted';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.admin_products
    WHERE handle = 'louis-vuitton-pochette-felicie'
      AND show_on_home = true
      AND images->>0 = '/assets/lv-pochette-felicie-front.png'
  ) THEN
    RAISE EXCEPTION 'Pochette Félicie home image was not hosted';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.admin_products
    WHERE handle = 'louis-vuitton-alma-bb-bag'
      AND images->>0 = '/assets/alma-bb-main.jpg'
      AND images->>1 = '/assets/alma-bb-front-view.png'
      AND jsonb_array_length(images) = 8
  ) THEN
    RAISE EXCEPTION 'Alma BB image order changed; migration rolled back';
  END IF;
END;
$$;
