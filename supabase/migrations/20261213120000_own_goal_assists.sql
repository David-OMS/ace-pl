-- Own goals can now carry an assist (the player whose pressure/cross forced it).
-- The assister is on the side that benefited; the app checks that, the database
-- only widens which event types may have an assist.
do $$
declare
  existing text;
begin
  select conname into existing
  from pg_constraint
  where conrelid = 'public.match_events'::regclass
    and contype = 'c'
    and pg_get_constraintdef(oid) ilike '%assist_player_id IS NULL%event_type%goal%';
  if existing is not null then
    execute format('alter table public.match_events drop constraint %I', existing);
  end if;
end $$;

alter table public.match_events
  add constraint match_events_assist_goal_types
  check (assist_player_id is null or event_type in ('goal', 'own_goal'));
