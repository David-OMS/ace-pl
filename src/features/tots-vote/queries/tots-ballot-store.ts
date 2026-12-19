import "server-only";

import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { isTotsFormation } from "../domain/formation-slots";
import type { TotsBallot, TotsStoredBallot } from "../types";

/** Every ballot this season; null when the table isn't there yet (section stays hidden). */
export async function readTotsBallots(tournamentId: string): Promise<TotsStoredBallot[] | null> {
  const { data, error } = await createSupabaseAdminClient()
    .from("tots_votes")
    .select("voter_player_id, formation, player_ids")
    .eq("tournament_id", tournamentId)
    .limit(1000);
  if (error) {
    logger.error("load_tots_votes_failed", { error });
    return null;
  }
  return data.flatMap((row) =>
    isTotsFormation(row.formation)
      ? [
          {
            voterPlayerId: row.voter_player_id,
            formation: row.formation,
            playerIds: row.player_ids,
          },
        ]
      : [],
  );
}

/** Insert or replace the voter's ballot. */
export async function saveTotsBallot(
  tournamentId: string,
  voterPlayerId: string,
  ballot: TotsBallot,
): Promise<boolean> {
  const { error } = await createSupabaseAdminClient().from("tots_votes").upsert(
    {
      tournament_id: tournamentId,
      voter_player_id: voterPlayerId,
      formation: ballot.formation,
      player_ids: ballot.playerIds,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "tournament_id,voter_player_id" },
  );
  if (error) logger.error("save_tots_vote_failed", { error });
  return !error;
}
