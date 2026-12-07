import "server-only";

import { listTournamentFixtures } from "@/features/fixtures";
import { leagueToday } from "@/lib/dates/league-today";

import {
  pickNextGameweekFixtures,
  type NextGameweekFixtures,
} from "../domain/next-gameweek-fixtures";

/** Fixtures of the next game day with an unplayed match (for the Live tab). */
export async function loadNextGameweekFixtures(
  tournamentId: string,
): Promise<NextGameweekFixtures | null> {
  const board = await listTournamentFixtures(tournamentId);
  return pickNextGameweekFixtures(board.groups, leagueToday());
}
