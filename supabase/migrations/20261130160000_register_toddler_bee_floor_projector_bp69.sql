-- Toddler Bee Floor Projector BP-69
-- Seeds the admin product (hidden from the home handbag grid) and registers
-- all 4 variant ids on the active SP 3 - SMITH checkout (checkout.luxbagfinds.com).
DO $$
DECLARE
  target_id uuid;
  original_domain text;
  original_variants jsonb;
  final_variants jsonb;
  pack_keys text[] := ARRAY[
    'toddler-bee-floor-projector-bp-69-1x',
    'toddler-bee-floor-projector-bp-69-2x',
    'toddler-bee-floor-projector-bp-69-3x',
    'toddler-bee-floor-projector-bp-69-mystery-box'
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
    'toddler-bee-floor-projector-bp-69-1x', '55064104829112',
    'toddler-bee-floor-projector-bp-69-2x', '55064104861880',
    'toddler-bee-floor-projector-bp-69-3x', '55064104894648',
    'toddler-bee-floor-projector-bp-69-mystery-box', '55064105255096'
  )
  WHERE id = target_id;

  SELECT variants INTO final_variants
  FROM public.checkout_configs
  WHERE id = target_id AND domain = original_domain AND is_active = true;

  IF final_variants IS NULL
     OR final_variants->>'toddler-bee-floor-projector-bp-69-1x' IS DISTINCT FROM '55064104829112'
     OR final_variants->>'toddler-bee-floor-projector-bp-69-2x' IS DISTINCT FROM '55064104861880'
     OR final_variants->>'toddler-bee-floor-projector-bp-69-3x' IS DISTINCT FROM '55064104894648'
     OR final_variants->>'toddler-bee-floor-projector-bp-69-mystery-box' IS DISTINCT FROM '55064105255096'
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
    'toddler-bee-floor-projector-bp-69',
    'Toddler Bee Floor Projector BP-69',
    '',
    'The Toddler Bee Floor Projector BP-69 projects a glowing garden onto the floor. Bugs pop up and burst into flowers under little feet. Plug it in and play — no setup — and toddlers jump, giggle, and move.',
    69.99,
    119.99,
    jsonb_build_array(
      '/assets/projector-bp69/gallery-1.png',
      '/assets/projector-bp69/gallery-2.png',
      '/assets/projector-bp69/gallery-3.png',
      '/assets/projector-bp69/gallery-4.png',
      '/assets/projector-bp69/gallery-5.png',
      '/assets/projector-bp69/gallery-6.png',
      '/assets/projector-bp69/gallery-7.png'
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
