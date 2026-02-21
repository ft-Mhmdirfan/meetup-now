-- Events feature schema for Supabase
-- Run this in the Supabase SQL editor or via the CLI.

-- Extensions
create extension if not exists "uuid-ossp";

-- Events table
create table if not exists public.events (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  date text not null,
  time text not null,
  location text not null,
  category text,
  group_size integer not null default 10,
  member_count integer not null default 1,
  host_id uuid not null,
  host_name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Event members table
create table if not exists public.event_members (
  id uuid primary key default uuid_generate_v4(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null,
  user_name text not null,
  joined_at timestamptz not null default now(),
  unique (event_id, user_id)
);

-- Member count helpers
create or replace function public.increment_member_count(event_id uuid)
returns void
language sql
as $$
  update public.events
  set member_count = coalesce(member_count, 0) + 1,
      updated_at   = now()
  where id = event_id;
$$;

create or replace function public.decrement_member_count(event_id uuid)
returns void
language sql
as $$
  update public.events
  set member_count = greatest(coalesce(member_count, 0) - 1, 0),
      updated_at   = now()
  where id = event_id;
$$;

-- RLS policies
alter table public.events enable row level security;
alter table public.event_members enable row level security;

-- Events policies
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'events' and policyname = 'Events - read'
  ) then
    create policy "Events - read" on public.events
      for select using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'events' and policyname = 'Events - insert'
  ) then
    create policy "Events - insert" on public.events
      for insert with check (auth.role() = 'authenticated');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'events' and policyname = 'Events - update (host only)'
  ) then
    create policy "Events - update (host only)" on public.events
      for update using (auth.uid() = host_id);
  end if;
end $$;

-- Event members policies
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'event_members' and policyname = 'Event members - read'
  ) then
    create policy "Event members - read" on public.event_members
      for select using (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'event_members' and policyname = 'Event members - insert'
  ) then
    create policy "Event members - insert" on public.event_members
      for insert with check (auth.role() = 'authenticated');
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'event_members' and policyname = 'Event members - delete (self)'
  ) then
    create policy "Event members - delete (self)" on public.event_members
      for delete using (auth.uid() = user_id);
  end if;
end $$;

-- Helpful: refresh the schema cache (run separately if needed)
-- In Supabase UI: Settings -> API -> Regenerate API.
