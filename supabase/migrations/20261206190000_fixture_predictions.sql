-- Homepage match poll: visitors predict home win / draw / away win.
-- No login: each browser gets an anonymous voter_id (cookie) set by the server.
-- All reads and writes go through server code (service role), so RLS is on
-- with no public policies, which blocks direct access from the browser.

create table public.fixture_predictions (
  id uuid primary key default gen_random_uuid(),
  fixture_id uuid not null references public.fixtures (id) on delete cascade,
  voter_id uuid not null,
  pick text not null check (pick in ('home', 'draw', 'away')),
  created_at timestamptz not null default now(),
  unique (fixture_id, voter_id)
);

create index fixture_predictions_fixture_idx
  on public.fixture_predictions (fixture_id);

alter table public.fixture_predictions enable row level security;

-- Voting-window rule (closes at kickoff) is enforced in the server action using
-- the project's Lagos date helpers, since fixtures.kickoff_time is a Lagos-local value.
