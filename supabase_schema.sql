-- Profiles table (extends Supabase Auth)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  full_name text,
  role text default 'user' check (role in ('user', 'sub-admin', 'super-admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Categories
create table if not exists public.categories (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Products
create table if not exists public.products (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text not null unique,
  description text,
  price decimal(10,2) not null,
  cost_price decimal(10,2), -- Purchase price for profit calculation
  compare_at_price decimal(10,2), -- MSRP or original price for discounts
  images text[] default '{}',
  category_id uuid references public.categories(id),
  is_trending boolean default false,
  is_active boolean default true,
  stock_quantity integer default 0,
  upsell_product_id uuid references public.products(id), -- Cross-sell suggestion
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Product Stats (for Best Sellers)
create table if not exists public.product_stats (
  product_id uuid references public.products(id) on delete cascade primary key,
  view_count integer default 0,
  sale_count integer default 0,
  conversion_rate decimal(5,2) default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Product Variants
create table if not exists public.product_variants (
  id uuid default gen_random_uuid() primary key,
  product_id uuid references public.products(id) on delete cascade,
  name text not null, -- e.g., 'Size: S, Color: Pink'
  sku text unique,
  price_override decimal(10,2),
  stock_quantity integer default 0,
  attributes jsonb default '{}'::jsonb -- { size: 'S', color: 'Pink' }
);

-- Countries & Shipping
create table if not exists public.countries_shipping (
  id uuid default gen_random_uuid() primary key,
  country_code text not null unique, -- HT, DR, CA, US, MX
  country_name text not null,
  shipping_fee decimal(10,2) default 0,
  delivery_delay text,
  is_active boolean default true
);

-- Store Settings (Global configuration for Upsells, Recovery, Popups)
create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Orders
create table if not exists public.orders (
  id uuid default gen_random_uuid() primary key,
  order_number text unique not null,
  customer_email text not null,
  customer_name text not null,
  customer_phone text,
  shipping_address text not null,
  shipping_country text not null,
  total_amount decimal(10,2) not null,
  shipping_fee decimal(10,2) not null,
  status text default 'pending' check (status in ('pending', 'paid', 'shipped', 'delivered', 'cancelled')),
  payment_method text,
  payment_intent_id text,
  metadata jsonb default '{}'::jsonb, -- Store country detection, analytics tags
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Order Items
create table if not exists public.order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  variant_id uuid references public.product_variants(id),
  quantity integer not null,
  unit_price decimal(10,2) not null
);

-- Abandoned Carts
create table if not exists public.abandoned_carts (
  id uuid default gen_random_uuid() primary key,
  email text not null,
  cart_json jsonb not null,
  status text default 'abandoned' check (status in ('abandoned', 'recovered', 'expired')),
  recovery_step integer default 0, -- 0: none, 1: 1h, 2: 24h, 3: 48h
  last_email_sent_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Captured Emails (Lead capture)
create table if not exists public.captured_emails (
  id uuid default gen_random_uuid() primary key,
  email text not null unique,
  product_id uuid references public.products(id), -- optional, where they were captured
  metadata jsonb default '{}'::jsonb, -- Store detected country, device
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Wholesale Requests
create table if not exists public.wholesale_requests (
  id uuid default gen_random_uuid() primary key,
  full_name text not null,
  company_name text not null,
  phone text not null,
  email text not null,
  country text not null,
  address text not null,
  product_types text,
  estimated_quantity text,
  message text,
  status text default 'pending' check (status in ('pending', 'contacted', 'processed', 'closed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS policies (Check if enabled before enabling)
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.countries_shipping enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.captured_emails enable row level security;
alter table public.wholesale_requests enable row level security;
alter table public.store_settings enable row level security;
alter table public.abandoned_carts enable row level security;
alter table public.product_stats enable row level security;

-- Public read access for some tables
-- Note: In a production script, you might want to drop policies first or use "do" blocks to check if they exist
-- For simplicity in development, we append "OR REPLACE" if supported or wrap in a way that doesn't fail.
-- Supabase doesn't support "CREATE OR REPLACE POLICY" directly, so we drop and create.

drop policy if exists "Allow public read-only access for categories" on public.categories;
create policy "Allow public read-only access for categories" on public.categories for select using (is_active = true);

drop policy if exists "Allow public read-only access for products" on public.products;
create policy "Allow public read-only access for products" on public.products for select using (is_active = true);

drop policy if exists "Allow public read-only access for variants" on public.product_variants;
create policy "Allow public read-only access for variants" on public.product_variants for select using (true);

drop policy if exists "Allow public read-only access for countries" on public.countries_shipping;
create policy "Allow public read-only access for countries" on public.countries_shipping for select using (is_active = true);

drop policy if exists "Allow public read-only access for stats" on public.product_stats;
create policy "Allow public read-only access for stats" on public.product_stats for select using (true);

drop policy if exists "Allow public read-only access for settings" on public.store_settings;
create policy "Allow public read-only access for settings" on public.store_settings for select using (true);

drop policy if exists "Allow public insert for captured_emails" on public.captured_emails;
create policy "Allow public insert for captured_emails" on public.captured_emails for insert with check (true);

drop policy if exists "Allow public all for abandoned_carts" on public.abandoned_carts;
create policy "Allow public all for abandoned_carts" on public.abandoned_carts for all using (true);

drop policy if exists "Allow public insert for wholesale_requests" on public.wholesale_requests;
create policy "Allow public insert for wholesale_requests" on public.wholesale_requests for insert with check (true);

-- 7. STORAGE SETUP
-- Create a bucket for product images if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('products', 'products', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
CREATE POLICY "Public Access" ON storage.objects FOR SELECT USING (bucket_id = 'products');

DROP POLICY IF EXISTS "Admin Upload" ON storage.objects;
CREATE POLICY "Admin Upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'products');

DROP POLICY IF EXISTS "Admin Update" ON storage.objects;
CREATE POLICY "Admin Update" ON storage.objects FOR UPDATE USING (bucket_id = 'products');

DROP POLICY IF EXISTS "Admin Delete" ON storage.objects;
CREATE POLICY "Admin Delete" ON storage.objects FOR DELETE USING (bucket_id = 'products');
