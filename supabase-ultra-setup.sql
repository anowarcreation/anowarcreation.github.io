-- ANOWAR CREATION ULTRA EDITION — COMPLETE DATABASE & STORAGE SETUP
-- Run this entire script once in Supabase Dashboard -> SQL Editor -> New Query

-- 1. Admin verification helper
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select lower(email) = 'anowarali2707@outlook.com' from auth.users where id = auth.uid()),
    false
  );
$$;
grant execute on function public.is_admin() to authenticated;

-- 2. Portal Services Table (Controls ON/OFF, Pricing & Custom Services across all 34+ services)
create table if not exists public.portal_services (
  service_key text primary key,
  name text not null,
  description text default '',
  icon text default '🛠️',
  price numeric(10,2) not null default 0,
  price_unit text not null default 'per service',
  price_details jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  is_custom boolean not null default false,
  sort_order integer not null default 100,
  updated_at timestamptz not null default now()
);
alter table public.portal_services enable row level security;

drop policy if exists "Public can read portal services" on public.portal_services;
create policy "Public can read portal services" on public.portal_services
  for select to anon, authenticated using (true);

drop policy if exists "Admin can manage portal services" on public.portal_services;
create policy "Admin can manage portal services" on public.portal_services
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Orders Table Admin Policies & Columns
alter table public.orders add column if not exists admin_note text;
alter table public.orders add column if not exists result_file_path text;
alter table public.orders add column if not exists file_path text;

drop policy if exists "Users and admin can view orders" on public.orders;
create policy "Users and admin can view orders" on public.orders
  for select to authenticated using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Admin can update all orders" on public.orders;
create policy "Admin can update all orders" on public.orders
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- 4. Profiles Table Admin Policies
drop policy if exists "Users and admin can view profiles" on public.profiles;
create policy "Users and admin can view profiles" on public.profiles
  for select to authenticated using (auth.uid() = auth_id or public.is_admin());

drop policy if exists "Admin can update all profiles" on public.profiles;
create policy "Admin can update all profiles" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- 5. Storage Buckets for Result PDFs, Customer Uploads, Notices, and Hero Banners
insert into storage.buckets (id, name, public) values ('service-results', 'service-results', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('pdf-orders', 'pdf-orders', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('notice-images', 'notice-images', true) on conflict (id) do update set public = true;
insert into storage.buckets (id, name, public) values ('site-home-banners', 'site-home-banners', true) on conflict (id) do update set public = true;
