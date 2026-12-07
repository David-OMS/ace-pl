-- Price rule is now +0.1m per 7 transfers in, −0.1m per 5 transfers out:
-- log both counts on each automatic change (net_transfers stays as in − out).
alter table public.fantasy_price_changes
  add column transfers_in integer not null default 0,
  add column transfers_out integer not null default 0;
