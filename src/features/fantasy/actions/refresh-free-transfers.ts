import "server-only";

import { FANTASY_FREE_TRANSFERS_PER_GW, FANTASY_MAX_BANKED_TRANSFERS } from "@/config/fantasy";
import { logger } from "@/lib/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

import { nextFreeTransfers } from "../domain/next-free-transfers";

/**
 * New gameweek: every team gains the per-GW allowance on top of what it didn't use,
 * capped at FANTASY_MAX_BANKED_TRANSFERS. Teams are updated in groups by new value.
 */
export async function refreshFreeTransfers(tournamentId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("fantasy_teams")
    .select("id, free_transfers")
    .eq("tournament_id", tournamentId);
  if (error) {
    logger.error("fantasy_free_transfers_refresh_failed", { tournamentId, error });
    return;
  }

  const idsByValue = new Map<number, string[]>();
  for (const team of data ?? []) {
    const value = nextFreeTransfers(team.free_transfers, {
      perGameweek: FANTASY_FREE_TRANSFERS_PER_GW,
      max: FANTASY_MAX_BANKED_TRANSFERS,
    });
    idsByValue.set(value, [...(idsByValue.get(value) ?? []), team.id]);
  }

  for (const [value, ids] of idsByValue) {
    const { error: updateError } = await supabase
      .from("fantasy_teams")
      .update({ free_transfers: value })
      .in("id", ids);
    if (updateError) {
      logger.error("fantasy_free_transfers_refresh_failed", {
        tournamentId,
        value,
        error: updateError,
      });
    }
  }
}
