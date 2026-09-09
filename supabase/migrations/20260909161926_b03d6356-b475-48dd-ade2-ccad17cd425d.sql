-- lovable-cron-fallback-reviewed: 288 runs/day; Whop webhook is not firing, so purchases must be reconciled from the Whop API to keep ad-platform conversion tracking within a 5-minute window
select cron.schedule(
  'whop-purchase-sync',
  '*/5 * * * *',
  $cron$
  select net.http_post(
    url := 'https://qxbdvukdezmcsonsstre.supabase.co/functions/v1/whop-purchase-sync',
    headers := jsonb_build_object(
      'Content-Type','application/json',
      'x-internal-key', (select decrypted_secret from vault.decrypted_secrets where name = 'email_queue_service_role_key')
    ),
    body := '{}'::jsonb
  );
  $cron$
);