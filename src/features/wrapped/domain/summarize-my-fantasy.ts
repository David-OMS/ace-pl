import type { WrappedMyFantasy } from "../types";
import { type FantasyRows, rankTeams, topSum } from "./fantasy-rows";

/** One manager's fantasy season, or null when they have no team. */
export function summarizeMyFantasy(
  rows: FantasyRows,
  teamId: string,
  nameOf: (playerId: string) => string,
): WrappedMyFantasy | null {
  const ranked = rankTeams(rows.teams);
  const rank = ranked.findIndex((team) => team.id === teamId);
  const team = ranked[rank];
  if (!team) return null;
  const mine = rows.picks.filter((pick) => pick.teamId === teamId);
  const captain = mine
    .filter((pick) => pick.isCaptain)
    .sort((a, b) => b.appliedPoints - a.appliedPoints || a.gameweek - b.gameweek)[0];
  const mvp = topSum(
    mine.filter((pick) => pick.inXi),
    (pick) => pick.playerId,
    (pick) => pick.appliedPoints,
  );
  const transfers = rows.transfers.filter((row) => row.teamId === teamId);
  return {
    teamName: team.name,
    rank: rank + 1,
    managers: rows.teams.length,
    points: team.totalPoints,
    gameweeks: rows.gameweeks
      .filter((row) => row.teamId === teamId)
      .sort((a, b) => a.gameweek - b.gameweek)
      .map((row) => ({ gameweek: row.gameweek, points: row.points })),
    topOfWeek: weeksTopped(rows, teamId),
    bestCaptain: captain
      ? {
          name: nameOf(captain.playerId),
          points: captain.appliedPoints,
          gameweek: captain.gameweek,
        }
      : null,
    mvp: mvp ? { name: nameOf(mvp.key), points: mvp.total } : null,
    transfers: transfers.length,
    hitPoints: transfers.reduce((sum, row) => sum + row.pointCost, 0),
  };
}

function weeksTopped(rows: FantasyRows, teamId: string): number[] {
  const best = new Map<number, number>();
  for (const row of rows.gameweeks) {
    best.set(row.gameweek, Math.max(best.get(row.gameweek) ?? 0, row.points));
  }
  return rows.gameweeks
    .filter(
      (row) => row.teamId === teamId && row.points > 0 && row.points === best.get(row.gameweek),
    )
    .map((row) => row.gameweek)
    .sort((a, b) => a - b);
}
