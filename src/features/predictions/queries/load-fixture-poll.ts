import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { tallyPicks } from "../domain/tally-picks";
import { isVotingOpen } from "../domain/voting-window";
import { readLeagueClock } from "../league-clock";
import type { PollState } from "../types";

/**
 * Live (uncached) poll state for one fixture. Uses the service client because the
 * votes table has no public policies; callers must only pass the viewer's own voter id.
 */
export async function loadFixturePoll(
  fixtureId: string,
  voterId: string | null,
): Promise<PollState | null> {
  const supabase = createSupabaseAdminClient();
  const fixture = await supabase
    .from("fixtures")
    .select("id, status, kickoff_time, game_day_id")
    .eq("id", fixtureId)
    .maybeSingle();
  if (fixture.error) throw fixture.error;
  if (!fixture.data) return null;

  const [day, picks] = await Promise.all([
    supabase.from("game_days").select("played_on").eq("id", fixture.data.game_day_id).single(),
    supabase.from("fixture_predictions").select("pick, voter_id").eq("fixture_id", fixtureId),
  ]);
  if (day.error) throw day.error;
  if (picks.error) throw picks.error;

  const { counts, myPick } = tallyPicks(picks.data, voterId);
  const open = isVotingOpen({
    status: fixture.data.status,
    playedOn: day.data.played_on,
    kickoffTime: fixture.data.kickoff_time,
    ...readLeagueClock(),
  });
  return { fixtureId, open, counts, myPick };
}
