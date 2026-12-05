-- LOJA 2 CLN store data. Runs on Neon (or any Postgres), not Supabase.
create extension if not exists pgcrypto;

create table if not exists checkout_configs (
  id text primary key,
  name text not null,
  domain text not null,
  variants jsonb not null default '{}'::jsonb,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists only_one_active_checkout
  on checkout_configs (is_active) where is_active;

create table if not exists admin_products (
  id text primary key,
  handle text not null unique,
  title text not null,
  vendor text,
  description text,
  price numeric not null default 0,
  compare_at numeric,
  images jsonb not null default '[]'::jsonb,
  cost numeric,
  review_slot_key text,
  show_on_home boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists checkout_prices (
  variant_id text not null,
  country text not null,
  currency text not null,
  amount numeric not null,
  domain text,
  measured_at timestamptz not null default now(),
  primary key (variant_id, country)
);

create table if not exists checkout_rates (
  country text primary key,
  currency text not null,
  rate numeric not null,
  usd_base numeric not null,
  domain text,
  measured_at timestamptz not null default now()
);

create table if not exists product_costs (
  sku text primary key,
  product_id text,
  product_title text,
  name text,
  cost numeric not null default 0,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists product_costs_product_id_uidx
  on product_costs (product_id) where product_id is not null;

create table if not exists live_events (
  id text primary key,
  session_id text not null,
  event text not null,
  path text,
  product text,
  value numeric not null default 0,
  currency text not null default 'USD',
  country text,
  city text,
  lat double precision,
  lng double precision,
  created_at timestamptz not null default now()
);
create index if not exists live_events_created_idx on live_events (created_at desc);

create table if not exists refund_requests (
  id text primary key,
  full_name text not null,
  email text not null,
  order_number text not null,
  product_name text,
  quantity integer,
  purchase_date date,
  reason text,
  reason_details text,
  additional_comments text,
  photo_types text[] not null default '{}',
  confirm_accurate boolean,
  confirm_reviewed_policy boolean,
  confirm_understand boolean,
  already_shipped text,
  color text,
  size text,
  comfort text,
  liked text,
  disliked text,
  matched_description text,
  met_expectations text,
  purchase_again text,
  quality_rating text,
  recommend text,
  resolution_preference text,
  satisfaction text,
  tracking_number text,
  created_at timestamptz not null default now()
);

create table if not exists review_image_overrides (
  id text primary key,
  product_key text not null,
  slot_index integer not null,
  image_url text not null,
  storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (product_key, slot_index)
);

create table if not exists pixel_configs (
  id text primary key,
  platform text not null,
  pixel_id text not null,
  label text not null default '',
  pages text[] not null default '{*}',
  enabled boolean not null default true,
  api_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists site_settings (
  key text primary key,
  value jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists shopify_stores (
  id text primary key,
  label text not null,
  domain text not null,
  access_token text not null,
  enabled boolean not null default true,
  pushcut_url text,
  pushcut_name text,
  pushcut_since timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pushcut_sent (
  order_key text primary key,
  sent_at timestamptz not null default now()
);

create table if not exists ad_accounts (
  id text primary key,
  platform text not null,
  label text,
  account_id text,
  currency text,
  store_id text,
  enabled boolean not null default true,
  access_token text,
  last_sync_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create table if not exists ad_spend (
  id text primary key,
  store_id text,
  platform text,
  date date,
  end_date date,
  amount numeric not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists whop_orders (
  payment_id text primary key,
  order_number text,
  email text,
  customer_name text,
  plan_id text,
  product_name text,
  amount numeric,
  currency text,
  quantity integer default 1,
  paid_at timestamptz,
  confirmation_sent_at timestamptz,
  tracking_code text,
  tracking_url text,
  shipped_at timestamptz,
  shipped_email_sent_at timestamptz,
  shipping_address jsonb,
  user_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists email_send_log (
  id text primary key,
  template_name text not null,
  recipient_email text not null,
  status text not null,
  error_message text,
  message_id text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists cod_orders (
  id text primary key,
  identificador text not null unique,
  row jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists app_users (
  id text primary key,
  email text not null unique,
  password_hash text not null,
  full_name text,
  created_at timestamptz not null default now()
);

create table if not exists app_sessions (
  token text primary key,
  user_id text not null references app_users(id) on delete cascade,
  created_at timestamptz not null default now()
);
