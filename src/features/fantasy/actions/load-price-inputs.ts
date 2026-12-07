import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import type { PriceChangeWindow } from "../domain/pick-price-change-window";

export type PriceInputs = {
  prices: { playerId: string; price: number }[];
  /** Fantasy teams in the tournament currently owning each player. */
  ownership: Map<string, number>;
  activeTeams: number;
  transfers: { player_in_id: string; player_out_id: string }[];
};

/** Current prices, ownership and the window's transfers for one tournament. */
export async function loadPriceInputs(
  tournamentId: string,
  window: PriceChangeWindow,
): Promise<PriceInputs> {
  const supabase = createSupabaseAdminClient();
  const teams = await supabase.from("fantasy_teams").select("id").eq("tournament_id", tournamentId);
  if (teams.error) throw teams.error;
  const teamIds = teams.data.map((team) => team.id);
  if (teamIds.length === 0)
    return { prices: [], ownership: new Map(), activeTeams: 0, transfers: [] };

  const [prices, picks, transfers] = await Promise.all([
    supabase.from("fantasy_player_prices").select("player_id, price"),
    supabase.from("fantasy_picks").select("player_id").in("team_id", teamIds),
    supabase
      .from("fantasy_transfers")
      .select("player_in_id, player_out_id")
      .in("team_id", teamIds)
      .gt("created_at", new Date(window.fromMs).toISOString())
      .lte("created_at", new Date(window.toMs).toISOString()),
  ]);
  if (prices.error) throw prices.error;
  if (picks.error) throw picks.error;
  if (transfers.error) throw transfers.error;

  const ownership = new Map<string, number>();
  for (const pick of picks.data) {
    ownership.set(pick.player_id, (ownership.get(pick.player_id) ?? 0) + 1);
  }
  return {
    prices: prices.data.map((row) => ({ playerId: row.player_id, price: Number(row.price) })),
    ownership,
    activeTeams: teamIds.length,
    transfers: transfers.data,
  };
}
