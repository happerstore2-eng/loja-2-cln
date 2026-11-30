-- Measured checkout totals for variant 54494183751864 after the Shopify
-- price change to USD 199: GB 155.00 GBP, CA 289.00 CAD, AU 305.00 AUD.
-- TTK copy variants stay on the $189 measurements.
DO $$
BEGIN
  INSERT INTO public.checkout_prices (variant_id, country, currency, amount, domain, measured_at)
  SELECT '54494183751864', m.country, m.currency, m.amount, 'checkout.luxbagfinds.com', now()
  FROM (VALUES
    ('US', 'USD', 199.00),
    ('GB', 'GBP', 155.00),
    ('CA', 'CAD', 289.00),
    ('AU', 'AUD', 305.00)
  ) AS m(country, currency, amount)
  ON CONFLICT (variant_id, country) DO UPDATE
  SET currency = EXCLUDED.currency,
      amount = EXCLUDED.amount,
      domain = EXCLUDED.domain,
      measured_at = EXCLUDED.measured_at;

  IF (
    SELECT count(*)
    FROM public.checkout_prices
    WHERE variant_id = '54494183751864'
      AND (
        (country = 'US' AND currency = 'USD' AND amount = 199.00)
        OR (country = 'GB' AND currency = 'GBP' AND amount = 155.00)
        OR (country = 'CA' AND currency = 'CAD' AND amount = 289.00)
        OR (country = 'AU' AND currency = 'AUD' AND amount = 305.00)
      )
  ) <> 4 THEN
    RAISE EXCEPTION 'Alma BB shop checkout price verification failed; migration rolled back';
  END IF;

  IF (
    SELECT count(*)
    FROM public.checkout_prices
    WHERE variant_id = '55019776934072'
      AND (
        (country = 'US' AND currency = 'USD' AND amount = 189.00)
        OR (country = 'GB' AND currency = 'GBP' AND amount = 147.00)
        OR (country = 'CA' AND currency = 'CAD' AND amount = 274.00)
        OR (country = 'AU' AND currency = 'AUD' AND amount = 289.00)
      )
  ) <> 4 THEN
    RAISE EXCEPTION 'TTK Alma BB checkout prices were changed; migration rolled back';
  END IF;
END;
$$;
