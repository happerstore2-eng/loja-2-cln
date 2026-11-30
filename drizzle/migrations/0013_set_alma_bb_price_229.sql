-- Every Louis Vuitton Alma BB Bag catalog row is USD 229.
-- Checkout totals measured on checkout.luxbagfinds.com after that change:
-- US 229.00 USD, GB 178.00 GBP, CA 332.00 CAD, AU 350.00 AUD.
-- TTK 1 has no variant id. The shop variant and TTK 2-5 were measured at USD 229.
DO $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE public.admin_products
  SET price = 229.00,
      updated_at = now()
  WHERE handle IN (
    'louis-vuitton-alma-bb-bag',
    'lv-bb-ttk-1',
    'lv-bb-ttk-2',
    'lv-bb-ttk-3',
    'lv-bb-ttk-4',
    'lv-bb-ttk-5'
  )
  AND title = 'Louis Vuitton Alma BB Bag';

  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count <> 6 THEN
    RAISE EXCEPTION 'Expected to update 6 Alma BB rows, updated %', updated_count;
  END IF;

  INSERT INTO public.checkout_prices (variant_id, country, currency, amount, domain, measured_at)
  SELECT v.variant_id, m.country, m.currency, m.amount, 'checkout.luxbagfinds.com', now()
  FROM (VALUES
    ('54494183751864'),
    ('55019776934072'),
    ('55019778113720'),
    ('55019779555512'),
    ('55019780473016')
  ) AS v(variant_id)
  CROSS JOIN (VALUES
    ('US', 'USD', 229.00),
    ('GB', 'GBP', 178.00),
    ('CA', 'CAD', 332.00),
    ('AU', 'AUD', 350.00)
  ) AS m(country, currency, amount)
  ON CONFLICT (variant_id, country) DO UPDATE
  SET currency = EXCLUDED.currency,
      amount = EXCLUDED.amount,
      domain = EXCLUDED.domain,
      measured_at = EXCLUDED.measured_at;

  IF (
    SELECT count(*)
    FROM public.admin_products
    WHERE handle IN (
      'louis-vuitton-alma-bb-bag',
      'lv-bb-ttk-1',
      'lv-bb-ttk-2',
      'lv-bb-ttk-3',
      'lv-bb-ttk-4',
      'lv-bb-ttk-5'
    )
    AND price = 229.00
  ) <> 6 THEN
    RAISE EXCEPTION 'Alma BB catalog price verification failed; migration rolled back';
  END IF;

  IF (
    SELECT count(*)
    FROM public.checkout_prices
    WHERE variant_id IN (
      '54494183751864',
      '55019776934072',
      '55019778113720',
      '55019779555512',
      '55019780473016'
    )
    AND (
      (country = 'US' AND currency = 'USD' AND amount = 229.00)
      OR (country = 'GB' AND currency = 'GBP' AND amount = 178.00)
      OR (country = 'CA' AND currency = 'CAD' AND amount = 332.00)
      OR (country = 'AU' AND currency = 'AUD' AND amount = 350.00)
    )
  ) <> 20 THEN
    RAISE EXCEPTION 'Alma BB checkout price verification failed; migration rolled back';
  END IF;
END;
$$;
