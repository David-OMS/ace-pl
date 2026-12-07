import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import type { PriceSnapshot } from "../domain/calculate-price-changes";
import { transferCountsByPlayer, type PriceChangeWindow } from "../domain/pick-price-change-window";

/** Every priced player with this window's transfers in / out (tournament's teams only). */
export async function loadPriceInputs(
  tournamentId: string,
  window: Pick<PriceChangeWindow, "fromMs" | "toMs">,
): Promise<{ players: PriceSnapshot[] }> {
  const supabase = createSupabaseAdminClient();
  const teams = await supabase.from("fantasy_teams").select("id").eq("tournament_id", tournamentId);
  if (teams.error) throw teams.error;
  const teamIds = teams.data.map((team) => team.id);

  const [prices, transfers] = await Promise.all([
    supabase.from("fantasy_player_prices").select("player_id, price"),
    teamIds.length === 0
      ? Promise.resolve({ data: [], error: null })
      : supabase
          .from("fantasy_transfers")
          .select("player_in_id, player_out_id")
          .in("team_id", teamIds)
          .gt("created_at", new Date(window.fromMs).toISOString())
          .lte("created_at", new Date(window.toMs).toISOString()),
  ]);
  if (prices.error) throw prices.error;
  if (transfers.error) throw transfers.error;

  const counts = transferCountsByPlayer(transfers.data);
  return {
    players: prices.data.map((row) => ({
      playerId: row.player_id,
      price: Number(row.price),
      transfersIn: counts.get(row.player_id)?.transfersIn ?? 0,
      transfersOut: counts.get(row.player_id)?.transfersOut ?? 0,
    })),
  };
}
