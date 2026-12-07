-- TurfZone Supabase Schema
-- Run this in your Supabase SQL Editor (Project -> SQL Editor -> New Query).

create table if not exists public.turf_state (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.turf_state enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update on table public.turf_state to anon, authenticated;

-- Allow the TurfZone web client (anon key) and Express server to read and sync state.
-- If you restrict client access with Supabase Auth later, tighten these policies to authenticated users.
drop policy if exists "Allow public read turf_state" on public.turf_state;
create policy "Allow public read turf_state"
  on public.turf_state
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert turf_state" on public.turf_state;
create policy "Allow public insert turf_state"
  on public.turf_state
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow public update turf_state" on public.turf_state;
create policy "Allow public update turf_state"
  on public.turf_state
  for update
  to anon, authenticated
  using (true)
  with check (true);

-- Enable Realtime updates so bookings, blocks, and tournament scores sync across tabs/devices.
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'turf_state'
  ) then
    alter publication supabase_realtime add table public.turf_state;
  end if;
end $$;
