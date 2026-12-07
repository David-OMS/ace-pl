import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  fanFixturesCopy,
  FanFixtureDetailScreen,
  FanHeadToHead,
  getFanFixtureDetail,
  loadBorrowTeamNames,
  loadHeadToHead,
} from "@/features/fan-fixtures";
import type { MatchEntry } from "@/features/matches";
import { MotmPoll, type MotmSide } from "@/features/predictions";
import { loadMotmPoll, PredictionCard, readVoterId } from "@/features/predictions/server";

export const metadata: Metadata = { title: fanFixturesCopy.detailTitle };

export default async function FanFixtureDetailPage({
  params,
}: PageProps<"/fixtures/[fixtureId]">): Promise<React.JSX.Element> {
  const { fixtureId } = await params;
  const detail = await getFanFixtureDetail(fixtureId);
  if (!detail) notFound();

  const { match } = detail;
  const playerIds = [...match.homePlayers, ...match.awayPlayers].map((row) => row.playerId);
  const [borrowFrom, h2h, motmPoll] = await Promise.all([
    loadBorrowTeamNames(match.tournamentId, playerIds),
    loadHeadToHead({
      fixtureId: match.fixtureId,
      tournamentId: match.tournamentId,
      a: { id: match.homeTeamId, name: match.homeTeamName },
      b: { id: match.awayTeamId, name: match.awayTeamName },
    }),
    loadMotmPoll(match.fixtureId, await readVoterId()),
  ]);

  const poll =
    match.status === "draft" || match.status === "published" ? (
      <PredictionCard
        fixture={{
          id: match.fixtureId,
          homeTeamName: match.homeTeamName,
          homeTeamColor: match.homeTeamColor,
          awayTeamName: match.awayTeamName,
          awayTeamColor: match.awayTeamColor,
        }}
      />
    ) : null;

  return (
    <FanFixtureDetailScreen
      detail={detail}
      borrowFrom={borrowFrom}
      poll={poll}
      motm={motmPoll ? <MotmPoll initial={motmPoll} sides={motmSides(match)} /> : null}
      headToHead={
        <FanHeadToHead
          h2h={h2h}
          home={{ id: match.homeTeamId, name: match.homeTeamName, color: match.homeTeamColor }}
          away={{ id: match.awayTeamId, name: match.awayTeamName, color: match.awayTeamColor }}
        />
      }
    />
  );
}

function motmSides(match: MatchEntry): [MotmSide, MotmSide] {
  const side = (name: string, color: string, players: MatchEntry["homePlayers"]): MotmSide => ({
    teamName: name,
    teamColor: color,
    players: players
      .filter((player) => player.status === "played")
      .map((player) => ({
        playerId: player.playerId,
        name: player.name,
        position: player.position,
      })),
  });
  return [
    side(match.homeTeamName, match.homeTeamColor, match.homePlayers),
    side(match.awayTeamName, match.awayTeamColor, match.awayPlayers),
  ];
}
