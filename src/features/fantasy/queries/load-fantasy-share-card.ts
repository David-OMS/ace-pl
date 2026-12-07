import "server-only";

import type { FantasyShareCardData } from "../components/fantasy-share-card";
import { getFantasyTeamPublicHeader } from "./get-fantasy-team-public";
import { listFantasyGameDays } from "./list-fantasy-game-days";
import { listTeamGameweeks } from "./list-team-gameweeks";

/**
 * Share-image data for a squad's scored gameweek (latest unless `gameDayId` is given).
 * Only locked snapshots are used, so sharing never leaks live picks before a deadline.
 */
export async function loadFantasyShareCard(
  teamId: string,
  gameDayId: string | null,
): Promise<FantasyShareCardData | null> {
  const team = await getFantasyTeamPublicHeader(teamId);
  if (!team) return null;
  const [days, gameweeks] = await Promise.all([
    listFantasyGameDays(team.tournamentId),
    listTeamGameweeks({ teamId: team.id, tournamentId: team.tournamentId }),
  ]);
  const order = new Map(days.map((day, index) => [day.id, index]));
  const sorted = [...gameweeks].sort(
    (a, b) => (order.get(a.gameDayId) ?? 0) - (order.get(b.gameDayId) ?? 0),
  );
  const week = gameDayId
    ? sorted.find((row) => row.gameDayId === gameDayId)
    : sorted[sorted.length - 1];
  if (!week) return null;

  return {
    teamName: team.name,
    ownerName: team.ownerName,
    gameweekLabel: days.find((day) => day.id === week.gameDayId)?.label ?? "GW",
    gameweekPoints: week.points,
    totalPoints: team.totalPoints,
    picks: week.picks,
  };
}
