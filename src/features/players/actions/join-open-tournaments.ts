import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { logger } from "@/lib/logger";
import type { Database } from "@/types/database";

/** Tournaments a new player joins straight away (unassigned until an admin picks a team). */
const OPEN_STATUSES = ["setup", "active"] as const;

/**
 * Put a newly registered player on the roster of every tournament that isn't finished,
 * so they show up under "Add players" on team pages. Best effort: failures are logged.
 */
export async function joinOpenTournaments(
  supabase: SupabaseClient<Database>,
  playerId: string,
): Promise<void> {
  const tournaments = await supabase
    .from("tournaments")
    .select("id")
    .in("status", [...OPEN_STATUSES]);
  if (tournaments.error) {
    logger.error("player_join_tournaments_failed", { playerId, error: tournaments.error });
    return;
  }
  if (tournaments.data.length === 0) return;
  const { error } = await supabase.from("tournament_players").upsert(
    tournaments.data.map((row) => ({ tournament_id: row.id, player_id: playerId })),
    { onConflict: "tournament_id,player_id", ignoreDuplicates: true },
  );
  if (error) logger.error("player_join_tournaments_failed", { playerId, error });
}
