-- Fans' player of the match: one vote per browser per finished fixture.
-- Same anonymous voter_id cookie as fixture_predictions. Server code (service role)
-- does all reads/writes, so RLS is on with no public policies.

create table public.fixture_motm_votes (
  id uuid primary key default gen_random_uuid(),
  fixture_id uuid not null references public.fixtures (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  voter_id uuid not null,
  created_at timestamptz not null default now(),
  unique (fixture_id, voter_id)
);

create index fixture_motm_votes_fixture_idx on public.fixture_motm_votes (fixture_id);

alter table public.fixture_motm_votes enable row level security;
