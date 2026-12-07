-- Automated post-deadline fantasy price changes.
-- fantasy_price_runs: one row per gameweek evaluated (makes the cron idempotent).
-- fantasy_price_changes: audit log of every automatic rise/fall (public, for "price changes" UI).

create table public.fantasy_price_runs (
  game_day_id uuid primary key references public.game_days (id) on delete cascade,
  changed_count integer not null default 0,
  ran_at timestamptz not null default now()
);

alter table public.fantasy_price_runs enable row level security;

create policy "Fantasy price runs are public"
on public.fantasy_price_runs for select
to anon, authenticated
using (true);

create table public.fantasy_price_changes (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (id) on delete cascade,
  game_day_id uuid not null references public.game_days (id) on delete cascade,
  old_price numeric(6, 1) not null,
  new_price numeric(6, 1) not null,
  net_transfers integer not null,
  created_at timestamptz not null default now(),
  unique (player_id, game_day_id)
);

create index fantasy_price_changes_game_day_idx on public.fantasy_price_changes (game_day_id);

alter table public.fantasy_price_changes enable row level security;

create policy "Fantasy price changes are public"
on public.fantasy_price_changes for select
to anon, authenticated
using (true);
