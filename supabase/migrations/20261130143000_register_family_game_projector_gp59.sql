-- Family Game Projector GP-59
-- Seeds the admin product (hidden from the home handbag grid) and registers
-- all 6 variant ids on the active SP 3 - SMITH checkout (checkout.luxbagfinds.com).
DO $$
DECLARE
  target_id uuid;
  original_domain text;
  original_variants jsonb;
  final_variants jsonb;
  pack_keys text[] := ARRAY[
    'family-game-projector-gp-59-1x',
    'family-game-projector-gp-59-2x',
    'family-game-projector-gp-59-3x',
    'family-game-projector-gp-59-shipping-protection',
    'family-game-projector-gp-59-guarantee',
    'family-game-projector-gp-59-mystery-box'
  ];
BEGIN
  SELECT id, domain, variants INTO target_id, original_domain, original_variants
  FROM public.checkout_configs
  WHERE is_active = true
    AND domain = 'checkout.luxbagfinds.com'
    AND name LIKE '%SP 3 - SMITH%'
  FOR UPDATE;

  IF target_id IS NULL THEN
    RAISE EXCEPTION 'Expected existing active SP 3 - SMITH checkout on checkout.luxbagfinds.com; no configuration was changed';
  END IF;

  UPDATE public.checkout_configs
  SET variants = variants || jsonb_build_object(
    'family-game-projector-gp-59-1x', '55063961338040',
    'family-game-projector-gp-59-2x', '55063961370808',
    'family-game-projector-gp-59-3x', '55063961403576',
    'family-game-projector-gp-59-shipping-protection', '55063961469112',
    'family-game-projector-gp-59-guarantee', '55063961501880',
    'family-game-projector-gp-59-mystery-box', '55063961534648'
  )
  WHERE id = target_id;

  SELECT variants INTO final_variants
  FROM public.checkout_configs
  WHERE id = target_id AND domain = original_domain AND is_active = true;

  IF final_variants IS NULL
     OR final_variants->>'family-game-projector-gp-59-1x' IS DISTINCT FROM '55063961338040'
     OR final_variants->>'family-game-projector-gp-59-2x' IS DISTINCT FROM '55063961370808'
     OR final_variants->>'family-game-projector-gp-59-3x' IS DISTINCT FROM '55063961403576'
     OR final_variants->>'family-game-projector-gp-59-shipping-protection' IS DISTINCT FROM '55063961469112'
     OR final_variants->>'family-game-projector-gp-59-guarantee' IS DISTINCT FROM '55063961501880'
     OR final_variants->>'family-game-projector-gp-59-mystery-box' IS DISTINCT FROM '55063961534648'
     OR (final_variants - pack_keys) IS DISTINCT FROM (original_variants - pack_keys) THEN
    RAISE EXCEPTION 'Checkout mapping verification failed; migration rolled back';
  END IF;

  INSERT INTO public.admin_products (
    handle,
    title,
    vendor,
    description,
    price,
    compare_at,
    images,
    cost,
    review_slot_key,
    show_on_home,
    sort_order
  )
  VALUES (
    'family-game-projector-gp-59',
    'Family Game Projector GP-59',
    '',
    'Turn your floor into family game night. The Family Game Projector GP-59 projects a colorful play space onto an open area of your home so everyone can jump, move, and play together.',
    59.99,
    99.99,
    jsonb_build_array(
      '/assets/projector-gp59/gallery-1.jpg',
      '/assets/projector-gp59/gallery-2.jpg',
      '/assets/projector-gp59/gallery-3.jpg',
      '/assets/projector-gp59/gallery-4.jpg'
    ),
    NULL,
    NULL,
    false,
    0
  )
  ON CONFLICT (handle) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    compare_at = EXCLUDED.compare_at,
    images = EXCLUDED.images,
    show_on_home = false;
END;
$$;
