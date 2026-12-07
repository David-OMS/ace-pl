import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server-client";

export type GameDayPointsSummary = {
  gameDayId: string;
  average: number;
  highest: number;
  /** Team that scored `highest` (first one on ties). */
  highestTeamId: string;
};

/** Average and highest fantasy team points (and who scored it) per game day in a tournament. */
export async function listGameDayPointSummaries(
  tournamentId: string,
): Promise<readonly GameDayPointsSummary[]> {
  const supabase = await createSupabaseServerClient();
  const { data: teams, error: teamsError } = await supabase
    .from("fantasy_teams")
    .select("id")
    .eq("tournament_id", tournamentId);
  if (teamsError) throw teamsError;
  const teamIds = (teams ?? []).map((row) => row.id);
  if (teamIds.length === 0) return [];

  const { data, error } = await supabase
    .from("fantasy_team_gameweeks")
    .select("game_day_id, team_id, points")
    .in("team_id", teamIds);
  if (error) throw error;

  type Row = { team_id: string; points: number };
  const buckets = new Map<string, Row[]>();
  for (const row of data ?? []) {
    const list = buckets.get(row.game_day_id) ?? [];
    list.push(row);
    buckets.set(row.game_day_id, list);
  }

  return [...buckets.entries()].map(([gameDayId, rows]) => {
    const top = rows.reduce((best, row) => (row.points > best.points ? row : best));
    return {
      gameDayId,
      average: Math.round(rows.reduce((sum, row) => sum + row.points, 0) / rows.length),
      highest: top.points,
      highestTeamId: top.team_id,
    };
  });
}
