import "server-only";

import { revalidatePath } from "next/cache";

import { rankFromPrice } from "@/config/fantasy-ranks";
import { FANTASY_PRICE_RULES } from "@/config/fantasy-price-rules";
import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { calculatePriceChanges, type PriceChange } from "../domain/calculate-price-changes";
import { gameweekDeadlineMs } from "../domain/gameweek-deadline-ms";
import { pickPriceChangeWindow } from "../domain/pick-price-change-window";
import { loadPriceInputs } from "./load-price-inputs";

export type PriceRunResult =
  | { status: "nothing_due" }
  | { status: "done"; gameDayId: string; changes: readonly PriceChange[] };

/** Post-deadline price rises/falls for the active tournament (cron, once per gameweek). */
export async function runAutomaticPriceChanges(
  tournamentId: string,
  nowMs: number,
): Promise<PriceRunResult> {
  const supabase = createSupabaseAdminClient();
  const [days, runs] = await Promise.all([
    supabase
      .from("game_days")
      .select("id, played_on")
      .eq("tournament_id", tournamentId)
      .order("played_on"),
    supabase.from("fantasy_price_runs").select("game_day_id"),
  ]);
  if (days.error) throw days.error;
  if (runs.error) throw runs.error;

  const window = pickPriceChangeWindow({
    days: days.data.map((day) => ({ id: day.id, playedOn: day.played_on })),
    alreadyRun: new Set(runs.data.map((run) => run.game_day_id)),
    nowMs,
    deadlineMs: gameweekDeadlineMs,
  });
  if (!window) return { status: "nothing_due" };

  // Claim the gameweek first so overlapping cron calls can't double-apply.
  const claim = await supabase.from("fantasy_price_runs").insert({ game_day_id: window.gameDayId });
  if (claim.error) {
    if (claim.error.code === "23505") return { status: "nothing_due" };
    throw claim.error;
  }

  const inputs = await loadPriceInputs(tournamentId, window);
  const changes = calculatePriceChanges(inputs.players, FANTASY_PRICE_RULES);
  await applyChanges(window.gameDayId, changes);
  return { status: "done", gameDayId: window.gameDayId, changes };
}

async function applyChanges(gameDayId: string, changes: readonly PriceChange[]): Promise<void> {
  const supabase = createSupabaseAdminClient();
  for (const change of changes) {
    const { error } = await supabase
      .from("fantasy_player_prices")
      .update({ price: change.newPrice, rank: rankFromPrice(change.newPrice) })
      .eq("player_id", change.playerId);
    if (error) {
      logger.error("auto_price_update_failed", { error, playerId: change.playerId });
      continue;
    }
    const log = await supabase.from("fantasy_price_changes").insert({
      player_id: change.playerId,
      game_day_id: gameDayId,
      old_price: change.oldPrice,
      new_price: change.newPrice,
      net_transfers: change.transfersIn - change.transfersOut,
      transfers_in: change.transfersIn,
      transfers_out: change.transfersOut,
    });
    if (log.error) logger.error("auto_price_log_failed", { error: log.error });
  }
  const done = await supabase
    .from("fantasy_price_runs")
    .update({ changed_count: changes.length })
    .eq("game_day_id", gameDayId);
  if (done.error) throw done.error;
  revalidatePath("/", "layout");
}
