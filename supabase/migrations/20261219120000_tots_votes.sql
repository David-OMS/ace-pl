-- Players' Team of the Season: one ballot per league player per tournament.
-- A ballot is a fantasy formation plus 7 players (GK + 6 outfield), never the voter.
-- Server code (service role) does all reads/writes, so RLS is on with no public policies.

create table public.tots_votes (
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  voter_player_id uuid not null references public.players (id) on delete cascade,
  formation text not null check (formation in ('2-2-2', '3-2-1', '2-3-1', '3-1-2')),
  player_ids uuid[] not null check (
    cardinality(player_ids) = 7 and not (voter_player_id = any (player_ids))
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (tournament_id, voter_player_id)
);

alter table public.tots_votes enable row level security;
