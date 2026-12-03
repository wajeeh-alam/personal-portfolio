-- Life Story email subscribers.
-- Run this in the Supabase SQL editor or with the Supabase CLI.
--
-- Visitors never touch this table directly: RLS is on with no policies, so only the
-- server functions in /api (using the service-role key) can read or write rows.
-- The only thing exposed to visitors is the confirmed-subscriber count.

create table if not exists public.life_story_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and position('@' in email) > 1),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  confirm_token uuid not null default gen_random_uuid() unique,
  unsubscribe_token uuid not null default gen_random_uuid() unique,
  confirmation_sent_at timestamptz,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists life_story_subscribers_status_idx
  on public.life_story_subscribers (status);

alter table public.life_story_subscribers enable row level security;

create or replace function public.life_story_subscriber_count()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::integer
  from public.life_story_subscribers
  where status = 'confirmed';
$$;

revoke all on function public.life_story_subscriber_count() from public;
grant execute on function public.life_story_subscriber_count() to anon, authenticated;
