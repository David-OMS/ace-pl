import "server-only";

import { FANTASY_PRICE_RULES } from "@/config/fantasy-price-rules";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { loadPriceInputs } from "../actions/load-price-inputs";
import { projectPrice } from "../domain/calculate-price-changes";
import { gameweekDeadlineMs } from "../domain/gameweek-deadline-ms";
import { currentTransferWindow } from "../domain/pick-price-change-window";

export type TransferMonitorRow = {
  playerId: string;
  name: string;
  position: string;
  price: number;
  projected: number;
  transfersIn: number;
  transfersOut: number;
};

export type RecentPriceChange = {
  name: string;
  oldPrice: number;
  newPrice: number;
  transfersIn: number;
  transfersOut: number;
};

export type TransferMonitor = {
  /** Deadline (ms) when the projected changes will apply; null when no gameweek is ahead. */
  deadlineMs: number | null;
  rows: TransferMonitorRow[];
  recent: RecentPriceChange[];
};

/** Admin view: this gameweek's transfers per player and what they'll do to prices. */
export async function loadTransferMonitor(
  tournamentId: string,
  nowMs: number,
): Promise<TransferMonitor> {
  const supabase = createSupabaseAdminClient();
  const [days, recent] = await Promise.all([
    supabase
      .from("game_days")
      .select("id, played_on")
      .eq("tournament_id", tournamentId)
      .order("played_on"),
    supabase
      .from("fantasy_price_changes")
      .select("player_id, old_price, new_price, transfers_in, transfers_out, created_at")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);
  if (days.error) throw days.error;
  if (recent.error) throw recent.error;

  const window = currentTransferWindow({
    days: days.data.map((day) => ({ id: day.id, playedOn: day.played_on })),
    nowMs,
    deadlineMs: gameweekDeadlineMs,
  });
  const [rows, names] = await Promise.all([
    window ? monitorRows(tournamentId, window) : Promise.resolve([]),
    playerNames(recent.data.map((row) => row.player_id)),
  ]);
  const next = days.data.find((day) => day.id === window?.gameDayId);
  return {
    deadlineMs: next ? gameweekDeadlineMs(next.played_on) : null,
    rows,
    recent: recent.data.map((row) => ({
      name: names.get(row.player_id)?.name ?? "?",
      oldPrice: Number(row.old_price),
      newPrice: Number(row.new_price),
      transfersIn: row.transfers_in,
      transfersOut: row.transfers_out,
    })),
  };
}

async function monitorRows(
  tournamentId: string,
  window: { fromMs: number; toMs: number },
): Promise<TransferMonitorRow[]> {
  const { players } = await loadPriceInputs(tournamentId, window);
  const active = players.filter((row) => row.transfersIn > 0 || row.transfersOut > 0);
  if (active.length === 0) return [];
  const names = await createSupabaseAdminClient()
    .from("players")
    .select("id, name, position")
    .in(
      "id",
      active.map((row) => row.playerId),
    );
  if (names.error) throw names.error;
  const byId = new Map(names.data.map((row) => [row.id, row]));

  return active
    .map((row) => ({
      playerId: row.playerId,
      name: byId.get(row.playerId)?.name ?? "?",
      position: byId.get(row.playerId)?.position ?? "",
      price: row.price,
      projected: projectPrice(row, FANTASY_PRICE_RULES),
      transfersIn: row.transfersIn,
      transfersOut: row.transfersOut,
    }))
    .sort((a, b) => b.transfersIn + b.transfersOut - (a.transfersIn + a.transfersOut));
}

async function playerNames(
  ids: readonly string[],
): Promise<Map<string, { name: string; position: string }>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await createSupabaseAdminClient()
    .from("players")
    .select("id, name, position")
    .in("id", [...new Set(ids)]);
  if (error) throw error;
  return new Map(data.map((row) => [row.id, row]));
}
