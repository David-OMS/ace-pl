import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { tallyPicks } from "../domain/tally-picks";
import { isVotingOpen } from "../domain/voting-window";
import { readLeagueClock } from "../league-clock";
import type { PollState } from "../types";

/**
 * Batch version of `loadFixturePoll` for fixture lists (3 queries total).
 * Fixtures with voting closed and no votes are left out — nothing to show.
 */
export async function loadFixturePolls(
  fixtureIds: readonly string[],
  voterId: string | null,
): Promise<Record<string, PollState>> {
  if (fixtureIds.length === 0) return {};
  const supabase = createSupabaseAdminClient();
  const [fixtures, picks] = await Promise.all([
    supabase
      .from("fixtures")
      .select("id, status, kickoff_time, game_day_id")
      .in("id", [...fixtureIds]),
    supabase
      .from("fixture_predictions")
      .select("fixture_id, pick, voter_id")
      .in("fixture_id", [...fixtureIds]),
  ]);
  if (fixtures.error) throw fixtures.error;
  if (picks.error) throw picks.error;

  const dayIds = [...new Set(fixtures.data.map((row) => row.game_day_id))];
  const days = await supabase.from("game_days").select("id, played_on").in("id", dayIds);
  if (days.error) throw days.error;
  const playedOn = new Map(days.data.map((day) => [day.id, day.played_on]));

  const clock = readLeagueClock();
  const out: Record<string, PollState> = {};
  for (const fixture of fixtures.data) {
    const rows = picks.data.filter((row) => row.fixture_id === fixture.id);
    const { counts, myPick } = tallyPicks(rows, voterId);
    const open = isVotingOpen({
      status: fixture.status,
      playedOn: playedOn.get(fixture.game_day_id) ?? "",
      kickoffTime: fixture.kickoff_time,
      ...clock,
    });
    if (!open && rows.length === 0) continue;
    out[fixture.id] = { fixtureId: fixture.id, open, counts, myPick };
  }
  return out;
}
