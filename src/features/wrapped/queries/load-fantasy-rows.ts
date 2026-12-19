import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

import type { FantasyRows, GameweekPickRow } from "../domain/fantasy-rows";

const PAGE = 1000;

type Page<T> = PromiseLike<{ data: T[] | null; error: unknown }>;

/** PostgREST caps a response at 1000 rows; read every page. */
async function readAll<T>(page: (from: number, to: number) => Page<T>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if ((data ?? []).length < PAGE) return rows;
  }
}

/** Every fantasy team, gameweek score, scored pick and transfer for one tournament. */
export async function loadFantasyRows(tournamentId: string): Promise<FantasyRows> {
  const supabase = createPublicSupabaseClient();
  const [teams, gameDays] = await Promise.all([
    supabase
      .from("fantasy_teams")
      .select("id, name, user_id, total_points")
      .eq("tournament_id", tournamentId),
    supabase
      .from("game_days")
      .select("id")
      .eq("tournament_id", tournamentId)
      .order("played_on", { ascending: true }),
  ]);
  if (teams.error) throw teams.error;
  if (gameDays.error) throw gameDays.error;
  const gameweekOf = new Map((gameDays.data ?? []).map((day, index) => [day.id, index + 1]));
  const teamIds = (teams.data ?? []).map((team) => team.id);
  const [names, gameweeks, picks, transfers] = await Promise.all([
    managerNames((teams.data ?? []).map((team) => team.user_id)),
    readGameweeks(gameweekOf),
    readPicks(gameweekOf),
    readTransfers(teamIds),
  ]);
  return {
    teams: (teams.data ?? []).map((team) => ({
      id: team.id,
      name: team.name,
      ownerId: team.user_id,
      managerName: names.get(team.user_id) ?? "",
      totalPoints: team.total_points,
    })),
    gameweeks: gameweeks.filter((row) => teamIds.includes(row.teamId)),
    picks: picks.filter((row) => teamIds.includes(row.teamId)),
    transfers,
  };
}

async function managerNames(userIds: readonly string[]): Promise<Map<string, string>> {
  if (userIds.length === 0) return new Map();
  const { data, error } = await createPublicSupabaseClient()
    .from("profiles")
    .select("id, display_name")
    .in("id", [...userIds]);
  if (error) throw error;
  return new Map((data ?? []).map((row) => [row.id, row.display_name]));
}

async function readGameweeks(gameweekOf: ReadonlyMap<string, number>) {
  const supabase = createPublicSupabaseClient();
  const rows = await readAll((from, to) =>
    supabase
      .from("fantasy_team_gameweeks")
      .select("team_id, game_day_id, points")
      .order("team_id")
      .order("game_day_id")
      .range(from, to),
  );
  return rows.flatMap((row) => {
    const gameweek = gameweekOf.get(row.game_day_id);
    return gameweek ? [{ teamId: row.team_id, gameweek, points: row.points }] : [];
  });
}

async function readPicks(gameweekOf: ReadonlyMap<string, number>): Promise<GameweekPickRow[]> {
  const supabase = createPublicSupabaseClient();
  const rows = await readAll((from, to) =>
    supabase
      .from("fantasy_gameweek_picks")
      .select(
        "team_id, game_day_id, player_id, is_captain, is_bench, in_xi, raw_points, applied_points",
      )
      .order("team_id")
      .order("game_day_id")
      .order("player_id")
      .range(from, to),
  );
  return rows.flatMap((row) => {
    const gameweek = gameweekOf.get(row.game_day_id);
    if (!gameweek) return [];
    return [
      {
        teamId: row.team_id,
        gameweek,
        playerId: row.player_id,
        isCaptain: row.is_captain,
        isBench: row.is_bench,
        inXi: row.in_xi,
        rawPoints: row.raw_points ?? 0,
        appliedPoints: row.applied_points ?? 0,
      },
    ];
  });
}

/** Transfers are private per manager, so only league-wide totals leave the server. */
async function readTransfers(teamIds: readonly string[]) {
  if (teamIds.length === 0) return [];
  const supabase = createSupabaseAdminClient();
  const rows = await readAll((from, to) =>
    supabase
      .from("fantasy_transfers")
      .select("team_id, player_in_id, player_out_id, point_cost")
      .in("team_id", [...teamIds])
      .order("created_at")
      .range(from, to),
  );
  return rows.map((row) => ({
    teamId: row.team_id,
    playerInId: row.player_in_id,
    playerOutId: row.player_out_id,
    pointCost: row.point_cost,
  }));
}
