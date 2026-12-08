import "server-only";

import {
  FANTASY_FREE_TRANSFERS_PER_GW,
  FANTASY_MAX_BANKED_TRANSFERS,
  FANTASY_UNLIMITED_THROUGH_GAMEWEEK,
} from "@/config/fantasy";
import { logger } from "@/lib/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

import { nextFreeTransfers } from "../domain/next-free-transfers";

/**
 * Game day `gameDayId` just finished: every team gains the per-GW allowance on top of what it
 * didn't use (capped), except after the unlimited weeks. Teams are updated in groups by value.
 */
export async function refreshFreeTransfers(tournamentId: string, gameDayId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const finishedGameweek = await gameweekNumber(tournamentId, gameDayId);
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
    const value = nextFreeTransfers(team.free_transfers, finishedGameweek, {
      perGameweek: FANTASY_FREE_TRANSFERS_PER_GW,
      max: FANTASY_MAX_BANKED_TRANSFERS,
      unlimitedThroughGameweek: FANTASY_UNLIMITED_THROUGH_GAMEWEEK,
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

/** 1-based gameweek number of a game day in its tournament (null if it can't be found). */
async function gameweekNumber(tournamentId: string, gameDayId: string): Promise<number | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("game_days")
    .select("id")
    .eq("tournament_id", tournamentId)
    .order("played_on");
  if (error) {
    logger.error("fantasy_free_transfers_gameweek_failed", { tournamentId, error });
    return null;
  }
  const index = data.findIndex((row) => row.id === gameDayId);
  return index >= 0 ? index + 1 : null;
}
