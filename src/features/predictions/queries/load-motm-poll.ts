import "server-only";

import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { isMotmVotingOpen, tallyMotm, type MotmTally } from "../domain/motm-window";
import { readLeagueClock } from "../league-clock";

export type MotmPollState = {
  fixtureId: string;
  open: boolean;
  tally: MotmTally[];
  myPick: string | null;
  total: number;
};

/**
 * Fans' player-of-the-match state for a finished fixture. Candidates are players who
 * actually played. Null while the match isn't completed (nothing to vote on yet).
 */
export async function loadMotmPoll(
  fixtureId: string,
  voterId: string | null,
): Promise<MotmPollState | null> {
  const supabase = createSupabaseAdminClient();
  const fixture = await supabase
    .from("fixtures")
    .select("status, game_day_id")
    .eq("id", fixtureId)
    .maybeSingle();
  if (fixture.error) throw fixture.error;
  if (!fixture.data || fixture.data.status !== "completed") return null;

  const [day, played, votes] = await Promise.all([
    supabase.from("game_days").select("played_on").eq("id", fixture.data.game_day_id).single(),
    supabase
      .from("match_participations")
      .select("player_id")
      .eq("fixture_id", fixtureId)
      .eq("status", "played"),
    supabase.from("fixture_motm_votes").select("player_id, voter_id").eq("fixture_id", fixtureId),
  ]);
  if (day.error) throw day.error;
  if (played.error) throw played.error;
  if (votes.error) {
    // Table missing until the migration is applied: hide the vote, keep the page working.
    logger.error("load_motm_votes_failed", { error: votes.error });
    return null;
  }

  const candidates = played.data.map((row) => row.player_id);
  if (candidates.length === 0) return null;
  const { tally, myPick, total } = tallyMotm(votes.data, candidates, voterId);
  const open = isMotmVotingOpen({
    status: fixture.data.status,
    playedOn: day.data.played_on,
    today: readLeagueClock().today,
  });
  return { fixtureId, open, tally, myPick, total };
}
