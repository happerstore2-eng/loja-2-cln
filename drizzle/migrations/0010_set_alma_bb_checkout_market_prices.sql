-- Record the Alma BB checkout totals measured on checkout.luxbagfinds.com
-- after the Shopify price change to USD 189:
--   US 189.00 USD, GB 147.00 GBP, CA 274.00 CAD, AU 289.00 AUD.
-- The original handle and TTK copies 2-5. TTK 1 has no variant id.
DO $$
BEGIN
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
    ('US', 'USD', 189.00),
    ('GB', 'GBP', 147.00),
    ('CA', 'CAD', 274.00),
    ('AU', 'AUD', 289.00)
  ) AS m(country, currency, amount)
  ON CONFLICT (variant_id, country) DO UPDATE
  SET currency = EXCLUDED.currency,
      amount = EXCLUDED.amount,
      domain = EXCLUDED.domain,
      measured_at = EXCLUDED.measured_at;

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
      (country = 'US' AND currency = 'USD' AND amount = 189.00)
      OR (country = 'GB' AND currency = 'GBP' AND amount = 147.00)
      OR (country = 'CA' AND currency = 'CAD' AND amount = 274.00)
      OR (country = 'AU' AND currency = 'AUD' AND amount = 289.00)
    )
  ) <> 20 THEN
    RAISE EXCEPTION 'Alma BB checkout price verification failed; migration rolled back';
  END IF;
END;
$$;
