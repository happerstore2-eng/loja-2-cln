UPDATE public.whop_orders AS w
SET tracking_code = v.code,
    tracking_url = 'https://t.17track.net/en#nums=' || v.code
FROM (VALUES
  ('pay_wyek7W462kUUkT','SDH0100193355'),
  ('pay_1DBL0srNAm1OkG','SDH0100193355'),
  ('pay_5w1vn8fz1CSWtA','SDH0100442105'),
  ('pay_PQAjPQFwDcV21Y','SDH0100193445'),
  ('pay_X0hDcO6m9tnhBU','SDH0100193306'),
  ('pay_YysIFLTEaGiXqE','SDH0100252222'),
  ('pay_GJnISZ8ckvjBDp','SDH10001225222'),
  ('pay_3VldSkVGG5JW1V','SDH0100252031'),
  ('pay_PaiX4yi23yjNTN','SDH10001225221')
) AS v(pid, code)
WHERE w.payment_id = v.pid
  AND (w.tracking_code IS NULL OR w.tracking_code = '');