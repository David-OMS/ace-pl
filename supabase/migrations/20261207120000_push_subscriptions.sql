-- Browser push subscriptions for fantasy deadline reminders.
-- Anyone can opt in from the header bell (no login needed); user_id is filled when signed in.
-- Only server code (service role) reads or writes, so RLS is on with no public policies.

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_id uuid references auth.users (id) on delete set null,
  -- game_days.played_on of the last gameweek this browser was reminded about (dedupes cron runs).
  last_reminded_for date,
  created_at timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
