-- Zjem to: zgłoszenia wyrzuconego jedzenia
create extension if not exists pgcrypto;

create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  lat         double precision not null check (lat between -90 and 90),
  lng         double precision not null check (lng between -180 and 180),
  reported_at timestamptz not null default now(),
  food_type   text check (food_type in ('pieczywo', 'mieso_kosci', 'resztki_obiadowe', 'inne')),
  comment     text check (char_length(comment) <= 500),
  photo_path  text,
  created_at  timestamptz not null default now()
);

create index if not exists reports_reported_at_idx on public.reports (reported_at desc);
create index if not exists reports_lat_lng_idx on public.reports (lat, lng);

-- Wszystko publiczne do odczytu. Zapis tylko przez serwer (secret key) -> rate limit + captcha.
alter table public.reports enable row level security;

drop policy if exists "reports public read" on public.reports;
create policy "reports public read" on public.reports
  for select to anon, authenticated using (true);

-- Zdjęcia: publiczny bucket, upload tylko przez serwer.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('report-photos', 'report-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
