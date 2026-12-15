-- Moderacja: ukrywanie zgłoszeń i flagi "nadużycie" od użytkowników.
alter table public.reports add column if not exists hidden boolean not null default false;
alter table public.reports add column if not exists flags integer not null default 0;

create index if not exists reports_flags_idx on public.reports (flags desc) where flags > 0;

-- Publicznie widać tylko nieukryte.
drop policy if exists "reports public read" on public.reports;
create policy "reports public read" on public.reports
  for select to anon, authenticated using (not hidden);

-- Limit dotyczy zgłoszeń i flag osobno.
alter table public.submissions add column if not exists kind text not null default 'report';
drop index if exists submissions_ip_created_idx;
create index if not exists submissions_kind_ip_created_idx on public.submissions (kind, ip_hash, created_at desc);

-- Atomowe +1 do flag; automatycznie ukrywa przy 3 flagach. Wywoływane tylko z serwera.
create or replace function public.flag_report(report_id uuid)
returns void language sql security definer set search_path = public as $$
  update public.reports
     set flags = flags + 1,
         hidden = hidden or flags + 1 >= 3
   where id = report_id;
$$;
revoke all on function public.flag_report(uuid) from public, anon, authenticated;
