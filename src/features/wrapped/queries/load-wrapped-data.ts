import "server-only";

import type { PlayerPosition } from "@/config/player-positions";
import { WRAPPED } from "@/config/wrapped";
import { listFanPlayers, loadFanStatScope } from "@/features/fan-players";
import { resolveFanTournament } from "@/features/home";
import { getTournamentStandings } from "@/features/standings";
import { fanPublicCache } from "@/lib/cache/fan-public-cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

import { buildWrappedSeason } from "../domain/build-wrapped-season";
import { summarizeMyFantasy } from "../domain/summarize-my-fantasy";
import type { WrappedMyFantasy, WrappedPlayer, WrappedSeason, WrappedTableRow } from "../types";
import { loadFantasyRows } from "./load-fantasy-rows";

/** The shared season plus per-person lookups, cached once for everyone. */
export type WrappedData = {
  season: WrappedSeason;
  playerIdByProfile: Record<string, string>;
  fantasyByOwner: Record<string, WrappedMyFantasy>;
};

export function loadWrappedData(): Promise<WrappedData | null> {
  return fanPublicCache("wrapped-v1", readWrappedData);
}

async function readWrappedData(): Promise<WrappedData | null> {
  const tournament = await resolveFanTournament();
  if (!tournament) return null;
  const [fanPlayers, scope, standings, owners, links, fantasy] = await Promise.all([
    listFanPlayers(),
    loadFanStatScope(tournament.id),
    getTournamentStandings(tournament.id),
    countOwners(),
    profileLinks(),
    loadFantasyRows(tournament.id),
  ]);
  const totals = new Map(scope.totals.map((row) => [row.playerId, row]));
  const players = fanPlayers.map((player) =>
    toWrappedPlayer(player, totals.get(player.id), owners.get(player.id) ?? 0),
  );
  const table = (standings?.rows ?? []).map(toTableRow);
  const season = buildWrappedSeason({
    seasonLabel: WRAPPED.seasonLabel,
    matches: (standings?.rows ?? []).reduce((sum, row) => sum + row.played, 0) / 2,
    matchdays: new Set(fantasy.gameweeks.map((row) => row.gameweek)).size,
    budgetMillions: tournament.fantasyBudget,
    players,
    table,
    fantasy,
  });
  const nameOf = (id: string) => players.find((player) => player.id === id)?.name ?? "";
  const fantasyByOwner = Object.fromEntries(
    fantasy.teams.flatMap((team) => {
      const mine = summarizeMyFantasy(fantasy, team.id, nameOf);
      return mine ? [[team.ownerId, mine]] : [];
    }),
  );
  return { season, playerIdByProfile: links, fantasyByOwner };
}

type FanPlayer = Awaited<ReturnType<typeof listFanPlayers>>[number];
type StatRow = Awaited<ReturnType<typeof loadFanStatScope>>["totals"][number];
type StandingRow = NonNullable<Awaited<ReturnType<typeof getTournamentStandings>>>["rows"][number];

const NO_STATS = {
  apps: 0,
  goals: 0,
  assists: 0,
  saves: 0,
  motm: 0,
  yellowCards: 0,
  redCards: 0,
  ownGoals: 0,
};

function toWrappedPlayer(
  player: FanPlayer,
  row: StatRow | undefined,
  owners: number,
): WrappedPlayer {
  const stats = row ?? NO_STATS;
  return {
    id: player.id,
    name: player.name,
    position: player.position as PlayerPosition,
    teamName: player.teamName,
    teamColor: player.teamColor,
    photoUrl: player.photoUrl,
    priceMillions: player.priceMillions ?? 0,
    fantasyPoints: player.points ?? 0,
    apps: stats.apps,
    goals: stats.goals,
    assists: stats.assists,
    saves: stats.saves,
    motm: stats.motm,
    yellowCards: stats.yellowCards,
    redCards: stats.redCards,
    ownGoals: stats.ownGoals,
    owners,
  };
}

function toTableRow(row: StandingRow): WrappedTableRow {
  return {
    position: row.position,
    teamName: row.teamName,
    teamColor: row.teamColor,
    points: row.points,
    won: row.won,
    drawn: row.drawn,
    lost: row.lost,
    goalsFor: row.goalsFor,
    goalsAgainst: row.goalsAgainst,
  };
}

async function countOwners(): Promise<Map<string, number>> {
  const { data, error } = await createPublicSupabaseClient()
    .from("fantasy_picks")
    .select("player_id")
    .limit(5000);
  if (error) throw error;
  const counts = new Map<string, number>();
  for (const row of data ?? []) counts.set(row.player_id, (counts.get(row.player_id) ?? 0) + 1);
  return counts;
}

async function profileLinks(): Promise<Record<string, string>> {
  const { data, error } = await createPublicSupabaseClient()
    .from("players")
    .select("id, profile_id")
    .not("profile_id", "is", null);
  if (error) throw error;
  return Object.fromEntries((data ?? []).map((row) => [row.profile_id as string, row.id]));
}
