-- Gamarra TV Multimedia: esquema inicial para Supabase
-- Ejecutar en el SQL Editor de un proyecto nuevo.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'editor' check (role in ('admin','editor')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text,
  body text,
  cover_image text,
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tv_channels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  stream_url text,
  logo_url text,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.radio_stations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  stream_url text,
  logo_url text,
  description text,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  image_url text,
  video_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.program_schedule (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references public.programs(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  notes text,
  check (ends_at > starts_at)
);

create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text,
  image_url text not null,
  target_url text,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  media_type text not null check (media_type in ('image','video','audio')),
  media_url text not null,
  thumbnail_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.news enable row level security;
alter table public.tv_channels enable row level security;
alter table public.radio_stations enable row level security;
alter table public.programs enable row level security;
alter table public.program_schedule enable row level security;
alter table public.banners enable row level security;
alter table public.media_items enable row level security;

-- Lectura pública del contenido publicado/activo.
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read published news" on public.news for select using (status = 'published');
create policy "Public read active tv" on public.tv_channels for select using (is_active = true);
create policy "Public read active radio" on public.radio_stations for select using (is_active = true);
create policy "Public read active programs" on public.programs for select using (is_active = true);
create policy "Public read schedule" on public.program_schedule for select using (true);
create policy "Public read active banners" on public.banners for select using (is_active = true);
create policy "Public read published media" on public.media_items for select using (is_published = true);

-- Las políticas de escritura y roles administrativos se configurarán al conectar Auth.
