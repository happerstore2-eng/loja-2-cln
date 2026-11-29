-- Set every Louis Vuitton Alma BB Bag in /admin/products to USD 189.
-- Covers the original handle and the five TTK copies. Compare-at, checkout
-- variant ids, and measured checkout_prices stay untouched. GBP/CAD/AUD display
-- overrides live in productMarketPrices and are not stored on these rows.
DO $$
DECLARE
  updated_count integer;
BEGIN
  UPDATE public.admin_products
  SET price = 189.00,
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
    RAISE EXCEPTION 'Expected to update 6 Louis Vuitton Alma BB Bag rows, updated %', updated_count;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.admin_products
    WHERE handle IN (
      'louis-vuitton-alma-bb-bag',
      'lv-bb-ttk-1',
      'lv-bb-ttk-2',
      'lv-bb-ttk-3',
      'lv-bb-ttk-4',
      'lv-bb-ttk-5'
    )
    AND (title IS DISTINCT FROM 'Louis Vuitton Alma BB Bag' OR price IS DISTINCT FROM 189.00)
  ) THEN
    RAISE EXCEPTION 'Louis Vuitton Alma BB Bag price verification failed; migration rolled back';
  END IF;
END;
$$;
