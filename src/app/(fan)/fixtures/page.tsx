import type { Metadata } from "next";

import { fanFixturesCopy, FanFixturesScreen, getFanFixtureBoard } from "@/features/fan-fixtures";
import { loadFixturePolls, readVoterId } from "@/features/predictions/server";
import { leagueToday } from "@/lib/dates/league-today";

export const metadata: Metadata = { title: fanFixturesCopy.title };

type FixturesPageProps = {
  searchParams: Promise<{ day?: string }>;
};

export default async function FanFixturesPage({
  searchParams,
}: FixturesPageProps): Promise<React.JSX.Element> {
  const params = await searchParams;
  const data = await getFanFixtureBoard();

  if (!data) {
    return <p className="px-4 py-4 text-sm text-muted">{fanFixturesCopy.noTournament}</p>;
  }

  const fixtureIds = data.board.groups.flatMap((group) => group.fixtures.map((row) => row.id));
  const polls = await loadFixturePolls(fixtureIds, await readVoterId());

  return (
    <FanFixturesScreen
      polls={polls}
      board={data.board}
      scores={Object.fromEntries(data.scores)}
      tournamentName={data.tournamentName}
      initialGameDayId={params.day ?? null}
      todayIso={leagueToday()}
    />
  );
}
