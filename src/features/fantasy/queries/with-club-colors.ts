import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server-client";

type ClubbedPick = {
  playerId: string;
  clubTeamId: string | null;
  clubName: string | null;
  clubColor?: string | null;
};

/** Fill each pick's club (and kit colour for the pitch shirt) from tournament memberships. */
export async function withClubColors<T extends ClubbedPick>(
  picks: readonly T[],
  tournamentId: string,
): Promise<T[]> {
  const playerIds = [...new Set(picks.map((pick) => pick.playerId))];
  if (playerIds.length === 0) return [...picks];
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("team_memberships")
    .select("player_id, team_id, teams!inner(name, color)")
    .eq("tournament_id", tournamentId)
    .in("player_id", playerIds);
  if (error) throw error;
  const clubByPlayer = new Map((data ?? []).map((row) => [row.player_id, row]));
  return picks.map((pick) => {
    const club = clubByPlayer.get(pick.playerId);
    if (!club) return pick;
    return {
      ...pick,
      clubTeamId: pick.clubTeamId ?? club.team_id,
      clubName: pick.clubName ?? club.teams.name,
      clubColor: club.teams.color,
    };
  });
}
