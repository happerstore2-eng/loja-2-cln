-- Admin Products list (/admin/products) reads public.admin_products.
-- The checkout variant stays registered only by migration 0007.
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
SELECT
  'blue-halo-bird-watch-br-129',
  'Blue Halo Bird Watch BR-129',
  '',
  'A 36 mm watch with a gold-tone bird perched on a stone-set dial — and a mechanism that lets the bird spin as you move.',
  129.00,
  NULL,
  jsonb_build_array(
    '/assets/blue-halo-bird-watch/blue-halo-bird-watch-3.jpg',
    '/assets/blue-halo-bird-watch/blue-halo-bird-watch-1.jpg',
    '/assets/blue-halo-bird-watch/blue-halo-bird-watch-2.jpg'
  ),
  NULL,
  NULL,
  false,
  0
WHERE NOT EXISTS (
  SELECT 1 FROM public.admin_products WHERE handle = 'blue-halo-bird-watch-br-129'
);
