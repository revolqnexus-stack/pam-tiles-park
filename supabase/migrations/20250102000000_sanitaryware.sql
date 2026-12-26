-- Sri Sudhakar Tiles Studio: sanitaryware catalogue and trending flags
-- Run after 20250101000000_init.sql, in the Supabase SQL editor.
-- Safe to run twice.

-- ───────────────────────── Sanitaryware ─────────────────────────
create table if not exists public.fittings (
  id uuid primary key default gen_random_uuid(),
  -- Id from the Jaquar catalogue import (p001...), null for items added in Admin
  legacy_id text unique,
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  brand text not null default 'Jaquar' check (char_length(brand) between 1 and 60),
  category text not null check (category in (
    'basins', 'wcs-bidets', 'faucets', 'showers', 'shower-enclosures',
    'bathtubs', 'whirlpools', 'spas', 'sauna-steam'
  )),
  series text check (series is null or char_length(series) <= 80),
  name text not null check (char_length(name) between 2 and 160),
  code text not null check (char_length(code) between 2 and 60),
  also_available text[] not null default '{}',
  description text check (description is null or char_length(description) <= 2000),
  -- [{ "label": "Size", "value": "600 × 435 × 185 mm" }]
  specs jsonb not null default '[]'::jsonb,
  -- [{ "src": "https://...", "w": 960, "h": 960, "kind": "photo" | "cutout" }]
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  trending boolean not null default false,
  published boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists fittings_published_idx on public.fittings (published, category, sort_order);

drop trigger if exists fittings_touch on public.fittings;
create trigger fittings_touch before update on public.fittings
  for each row execute function public.touch_updated_at();

alter table public.fittings enable row level security;

drop policy if exists "public read published fittings" on public.fittings;
create policy "public read published fittings" on public.fittings for select to anon, authenticated
  using (published or public.is_staff());

drop policy if exists "staff write fittings" on public.fittings;
create policy "staff write fittings" on public.fittings for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- ───────────────────────── Trending flag for tiles ─────────────────────────
alter table public.products add column if not exists trending boolean not null default false;

-- ───────────────────────── Price enquiries ─────────────────────────
alter table public.enquiries drop constraint if exists enquiries_kind_check;
alter table public.enquiries add constraint enquiries_kind_check
  check (kind in ('general', 'product', 'visit', 'bulk', 'quotation', 'price'));
