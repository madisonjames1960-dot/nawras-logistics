-- Nawras Logistics: database schema (replaces the Base44 entities).
-- All app data is read and written by the server with the service role key.
-- Row level security is ON for every table with no public policies, so the
-- browser (anon / authenticated keys) can never read or write tables directly.

create extension if not exists pgcrypto;

-- Keeps updated_date current on every update.
create or replace function public.touch_updated_date() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_date = now();
  return new;
end $$;

-- ---------- Users (profile next to Supabase Auth) ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null default '',
  full_name text not null default '',
  role text not null default 'user' check (role in ('admin', 'user')),
  staff_role text not null default 'none' check (staff_role in ('none', 'operations', 'driver')),
  phone text not null default '',
  company text not null default '',
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);
create index profiles_email_idx on public.profiles (lower(email));

-- A profile row for every new sign-up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, lower(coalesce(new.email, '')), coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Shared columns: id, created_date, updated_date, created_by_id, created_by
-- ---------- Shipments ----------
create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid,
  created_by text,
  tracking_number text not null unique,
  service_type text check (service_type in ('domestic', 'international', 'express', 'business')),
  shipping_method text check (shipping_method in ('air_freight', 'sea_freight', 'road_freight', 'express_courier')),
  status text not null default 'created' check (status in (
    'created', 'awaiting_collection', 'collected', 'at_origin_facility', 'processing', 'dispatched', 'in_transit',
    'arrived_destination_country', 'customs_clearance', 'at_destination_facility', 'out_for_delivery', 'delivered',
    'delivery_failed', 'on_hold', 'customs_issue', 'returned', 'cancelled')),
  priority text check (priority in ('standard', 'express')),
  origin_country text, origin_city text, origin_facility_id text, origin_facility_name text,
  destination_country text, destination_city text, destination_facility_id text, destination_facility_name text,
  sender_name text, sender_company text, sender_phone text, sender_email text, sender_address text,
  recipient_name text, recipient_company text, recipient_phone text, recipient_email text, recipient_address text,
  package_count numeric, weight_kg numeric, dimensions text, declared_value numeric, currency text, contents text,
  customs_status text check (customs_status in ('not_required', 'pending', 'in_clearance', 'cleared', 'held')),
  customs_reference text,
  documents jsonb not null default '[]'::jsonb,
  assigned_driver_id text, assigned_driver_name text,
  current_facility_id text, current_facility_name text,
  last_location text,
  last_update_at timestamptz,
  estimated_delivery date,
  delivered_at timestamptz,
  internal_notes text,
  customer_email text,
  is_demo boolean not null default false
);
create index shipments_created_idx on public.shipments (created_date desc);
create index shipments_status_idx on public.shipments (status);
create index shipments_customer_idx on public.shipments (lower(customer_email));
create index shipments_driver_idx on public.shipments (assigned_driver_id);

create table public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  shipment_id uuid not null references public.shipments (id) on delete cascade,
  tracking_number text,
  status text, title text, description text,
  location_name text, facility_id text, city text, country text,
  lat double precision, lng double precision,
  occurred_at timestamptz not null default now(),
  recorded_by_name text, recorded_by_email text,
  internal_note text,
  visibility text not null default 'customer' check (visibility in ('customer', 'internal'))
);
create index shipment_events_shipment_idx on public.shipment_events (shipment_id, occurred_at);

create table public.facilities (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  name text not null, code text,
  type text check (type in ('hub', 'warehouse', 'distribution_center', 'airport_office')),
  city text, country text, address text, phone text, contact_name text,
  lat double precision, lng double precision,
  is_active boolean not null default true
);

create table public.drivers (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  full_name text not null, phone text, email text, license_number text,
  vehicle_type text, vehicle_plate text,
  status text check (status in ('available', 'on_route', 'off_duty')),
  facility_id text, facility_name text,
  user_email text, notes text,
  is_active boolean not null default true
);
create index drivers_user_email_idx on public.drivers (lower(user_email));

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  name text not null, company text, email text, phone text,
  country text, city text, address text,
  type text check (type in ('sender', 'recipient', 'both')),
  notes text
);

create table public.saved_addresses (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  label text, contact_name text, phone text, address_line text,
  city text, country text, postal_code text,
  is_default boolean not null default false
);
create index saved_addresses_owner_idx on public.saved_addresses (created_by_id);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  user_email text, shipment_id text, tracking_number text,
  title text, body text, link text,
  is_read boolean not null default false
);
create index notifications_user_idx on public.notifications (lower(user_email), created_date desc);

create table public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  name text, email text, phone text, subject text, message text,
  type text check (type in ('general', 'quote', 'shipment', 'claim')),
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved', 'closed')),
  source text check (source in ('website', 'portal')),
  reference text, admin_reply text
);
create index support_tickets_owner_idx on public.support_tickets (created_by_id);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  actor_email text, actor_name text, action text,
  entity_type text, entity_id text, summary text,
  metadata jsonb not null default '{}'::jsonb
);

create table public.app_settings (
  id uuid primary key default gen_random_uuid(),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by_id uuid, created_by text,
  company_name text, support_email text, support_phone text, whatsapp text,
  address jsonb not null default '{}'::jsonb,
  hours jsonb not null default '{}'::jsonb,
  tracking_prefix text default 'NB',
  default_currency text default 'EGP',
  default_origin_country text default 'Egypt',
  notify_customers_on_movement boolean not null default true,
  social jsonb not null default '{}'::jsonb
);

-- updated_date triggers + RLS on (no policies: server-only access)
do $$
declare t text;
begin
  foreach t in array array['profiles','shipments','shipment_events','facilities','drivers','customers',
                           'saved_addresses','notifications','support_tickets','audit_logs','app_settings']
  loop
    execute format('create trigger %I before update on public.%I for each row execute function public.touch_updated_date()', t || '_touch', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- Counts for dashboards and reports, grouped by a column or by month.
create or replace function public.count_by(p_table text, p_column text)
returns table (key text, count bigint)
language plpgsql set search_path = '' as $$
begin
  if p_table not in ('shipments') or p_column not in ('status', 'service_type', 'destination_city', 'origin_city', 'shipping_method') then
    raise exception 'not allowed';
  end if;
  return query execute format('select %I::text as key, count(*)::bigint from public.%I group by 1', p_column, p_table);
end $$;

create or replace function public.count_by_month(p_table text, p_column text)
returns table (key text, count bigint)
language plpgsql set search_path = '' as $$
begin
  if p_table not in ('shipments') or p_column not in ('created_date', 'delivered_at') then
    raise exception 'not allowed';
  end if;
  return query execute format(
    'select to_char(date_trunc(''month'', %I), ''YYYY-MM'') as key, count(*)::bigint from public.%I where %I is not null group by 1 order by 1',
    p_column, p_table, p_column);
end $$;

revoke execute on function public.count_by(text, text) from public, anon, authenticated;
revoke execute on function public.count_by_month(text, text) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
grant execute on function public.count_by(text, text) to service_role;
grant execute on function public.count_by_month(text, text) to service_role;

-- Private file storage for shipment documents (signed URLs only).
insert into storage.buckets (id, name, public, file_size_limit)
values ('shipment-documents', 'shipment-documents', false, 10485760)
on conflict (id) do nothing;
