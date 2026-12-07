import type { Metadata, Route } from "next";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth";
import {
  FantasyPublicTeamScreen,
  FantasyTheme,
  fantasyCopy,
  FANTASY_PATH,
  getFantasyTeamPublicHeader,
  listFantasyGameDays,
  listGameDayPointSummaries,
  listGameDayTopPlayers,
  listTeamGameweeks,
} from "@/features/fantasy";

export const metadata: Metadata = { title: fantasyCopy.viewSquad };

type PublicTeamPageProps = {
  params: Promise<{ teamId: string }>;
  searchParams: Promise<{ gw?: string }>;
};

export default async function FantasyPublicTeamPage({
  params,
  searchParams,
}: PublicTeamPageProps): Promise<React.JSX.Element> {
  // Request time for cutting off future gameweeks in the GW browser.
  // eslint-disable-next-line react-hooks/purity -- server request clock
  const nowMs = Date.now();
  const { teamId } = await params;
  const { gw } = await searchParams;
  const team = await getFantasyTeamPublicHeader(teamId);
  if (!team) notFound();

  const user = await getCurrentUser();
  // Own squad: open it on the same gameweek (e.g. from the "Highest" link).
  if (user?.id === team.userId) redirect(gw ? (`${FANTASY_PATH}?gw=${gw}` as Route) : FANTASY_PATH);

  const [gameDays, gameweeks, summaries] = await Promise.all([
    listFantasyGameDays(team.tournamentId),
    listTeamGameweeks({ teamId: team.id, tournamentId: team.tournamentId }),
    listGameDayPointSummaries(team.tournamentId),
  ]);
  const selectedGameDayId = gw ?? null;
  const topPlayers =
    selectedGameDayId && gameweeks.some((week) => week.gameDayId === selectedGameDayId)
      ? await listGameDayTopPlayers(selectedGameDayId)
      : [];

  return (
    <FantasyTheme>
      <FantasyPublicTeamScreen
        team={team}
        gameDays={gameDays}
        gameweeks={gameweeks}
        selectedGameDayId={selectedGameDayId}
        topPlayers={topPlayers}
        summaries={summaries}
        nowMs={nowMs}
      />
    </FantasyTheme>
  );
}
