-- Sri Sudhakar Tiles Studio: initial schema
-- Run with the Supabase CLI (`supabase db push`) or paste into the SQL editor.
--
-- Security model
--   * The website only ever uses the public anon key.
--   * Visitors can read published catalogue content and insert enquiries.
--   * Staff (rows in public.staff linked to auth.users) can manage everything.
--   * There is no public sign up. Create staff users in the Supabase dashboard
--     (Authentication → Users), then insert their id into public.staff.

create extension if not exists "pgcrypto";

-- ───────────────────────── Staff ─────────────────────────
create table public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  role text not null default 'editor' check (role in ('owner', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.staff where user_id = auth.uid());
$$;

revoke all on function public.is_staff() from public;
grant execute on function public.is_staff() to anon, authenticated;

-- ───────────────────────── Shared trigger ─────────────────────────
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ───────────────────────── Catalogue ─────────────────────────
create table public.categories (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  summary text,
  sort_order int not null default 0
);

create table public.brands (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  -- Only upgrade from 'listed' after the owner confirms it
  relationship text not null default 'listed'
    check (relationship in ('listed', 'confirmed-stockist', 'authorised-dealer')),
  logo_url text,
  logo_permission boolean not null default false,
  show_on_site boolean not null default true,
  sort_order int not null default 0
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (char_length(name) between 2 and 120),
  category_id text not null references public.categories (id),
  collections text[] not null default '{}',
  appearance text,
  finish text not null check (finish in ('glossy', 'matte', 'satin', 'structured')),
  length_mm int check (length_mm between 20 and 4000),
  width_mm int check (width_mm between 20 and 4000),
  brand_id text references public.brands (id),
  reference_code text,
  spaces text[] not null default '{}',
  usage text,
  description text,
  -- Verified specifications only: [{ "label": "...", "value": "..." }]
  specifications jsonb not null default '[]'::jsonb,
  image_url text not null,
  room_image_url text,
  featured boolean not null default false,
  published boolean not null default false,
  is_demo boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_published_sort_idx on public.products (published, sort_order);
create index products_category_idx on public.products (category_id);

create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  url text not null,
  alt text not null,
  sort_order int not null default 0
);

-- ───────────────────────── Editorial ─────────────────────────
create table public.inspiration_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  space text not null,
  image_url text not null,
  alt text not null,
  note text,
  related_product_slugs text[] not null default '{}',
  -- true only for photos of real projects, used with the customer's permission
  is_showroom_project boolean not null default false,
  published boolean not null default false,
  sort_order int not null default 0
);

create table public.homepage_banners (
  id uuid primary key default gen_random_uuid(),
  eyebrow text,
  headline text not null,
  body text,
  image_url text not null,
  alt text not null,
  cta_label text,
  cta_href text check (cta_href is null or cta_href ~ '^(/|https://)'),
  active boolean not null default false,
  starts_at timestamptz,
  ends_at timestamptz,
  sort_order int not null default 0
);

create table public.featured_collections (
  category_id text primary key references public.categories (id) on delete cascade,
  sort_order int not null default 0
);

-- ───────────────────────── Enquiries ─────────────────────────
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('general', 'product', 'visit', 'bulk', 'quotation')),
  name text not null check (char_length(name) between 1 and 80),
  phone text check (phone is null or char_length(phone) <= 20),
  locality text check (locality is null or char_length(locality) <= 80),
  product_slug text check (product_slug is null or char_length(product_slug) <= 120),
  summary text not null check (char_length(summary) <= 2000),
  details jsonb not null default '{}'::jsonb,
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'won', 'closed')),
  staff_notes text,
  created_at timestamptz not null default now()
);

create index enquiries_created_idx on public.enquiries (created_at desc);

-- ───────────────────────── Row Level Security ─────────────────────────
alter table public.staff enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.inspiration_items enable row level security;
alter table public.homepage_banners enable row level security;
alter table public.featured_collections enable row level security;
alter table public.enquiries enable row level security;

-- Staff can see the staff list; only the owner role is managed via the dashboard
create policy "staff read staff" on public.staff for select to authenticated using (public.is_staff());

-- Public reads
create policy "public read categories" on public.categories for select to anon, authenticated using (true);
create policy "public read brands" on public.brands for select to anon, authenticated using (show_on_site or public.is_staff());
create policy "public read published products" on public.products for select to anon, authenticated using (published or public.is_staff());
create policy "public read product images" on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and (p.published or public.is_staff())));
create policy "public read inspiration" on public.inspiration_items for select to anon, authenticated using (published or public.is_staff());
create policy "public read banners" on public.homepage_banners for select to anon, authenticated
  using ((active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at > now())) or public.is_staff());
create policy "public read featured" on public.featured_collections for select to anon, authenticated using (true);

-- Staff writes
create policy "staff write categories" on public.categories for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff write brands" on public.brands for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff write products" on public.products for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff write product images" on public.product_images for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff write inspiration" on public.inspiration_items for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff write banners" on public.homepage_banners for all to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff write featured" on public.featured_collections for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Enquiries: anyone may create a new one, only staff may read or change them
create policy "anyone create enquiry" on public.enquiries for insert to anon, authenticated
  with check (status = 'new' and staff_notes is null);
create policy "staff read enquiries" on public.enquiries for select to authenticated using (public.is_staff());
create policy "staff update enquiries" on public.enquiries for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy "staff delete enquiries" on public.enquiries for delete to authenticated using (public.is_staff());

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('surfaces', 'surfaces', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "public read surfaces" on storage.objects for select to anon, authenticated using (bucket_id = 'surfaces');
create policy "staff upload surfaces" on storage.objects for insert to authenticated with check (bucket_id = 'surfaces' and public.is_staff());
create policy "staff update surfaces" on storage.objects for update to authenticated using (bucket_id = 'surfaces' and public.is_staff());
create policy "staff delete surfaces" on storage.objects for delete to authenticated using (bucket_id = 'surfaces' and public.is_staff());
