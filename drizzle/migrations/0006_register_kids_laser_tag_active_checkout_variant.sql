DO $$
DECLARE
  target_id uuid;
  original_domain text;
  original_variants jsonb;
  final_variants jsonb;
BEGIN
  SELECT id, domain, variants INTO target_id, original_domain, original_variants
  FROM public.checkout_configs
  WHERE is_active = true AND domain = 'checkout.luxbagfinds.com'
  FOR UPDATE;

  IF target_id IS NULL THEN
    RAISE EXCEPTION 'Expected existing active checkout.luxbagfinds.com configuration; no configuration was changed';
  END IF;

  UPDATE public.checkout_configs
  SET variants = variants || jsonb_build_object('kids-laser-tag-blaster-set', '55030919758008')
  WHERE id = target_id;

  SELECT variants INTO final_variants
  FROM public.checkout_configs
  WHERE id = target_id AND domain = original_domain AND is_active = true;

  IF final_variants IS NULL
     OR final_variants->>'kids-laser-tag-blaster-set' IS DISTINCT FROM '55030919758008'
     OR (final_variants - 'kids-laser-tag-blaster-set') IS DISTINCT FROM (original_variants - 'kids-laser-tag-blaster-set') THEN
    RAISE EXCEPTION 'Checkout mapping verification failed; migration rolled back';
  END IF;
END;
$$;