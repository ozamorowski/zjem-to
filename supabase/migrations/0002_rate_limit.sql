-- Limit zgłoszeń: hash IP + czas. Brak polityk RLS = dostęp tylko z serwera (secret key).
create table if not exists public.submissions (
  id         bigint generated always as identity primary key,
  ip_hash    text not null,
  created_at timestamptz not null default now()
);

create index if not exists submissions_ip_created_idx on public.submissions (ip_hash, created_at desc);

alter table public.submissions enable row level security;
