import type {
  WrappedCard,
  WrappedGoldenBoot,
  WrappedPlayer,
  WrappedSeason,
  WrappedTableRow,
} from "../types";
import { buildAwardTags } from "./award-tags";
import { buildPlayerCard, type CardContext } from "./build-player-card";
import type { FantasyRows } from "./fantasy-rows";
import { byDescending, toPersonRef } from "./person-ref";
import { pickTeamOfSeason } from "./pick-team-of-season";
import { summarizeFantasyLeague } from "./summarize-fantasy-league";

export type WrappedSeasonInput = {
  seasonLabel: string;
  matches: number;
  matchdays: number;
  budgetMillions: number;
  players: readonly WrappedPlayer[];
  table: readonly WrappedTableRow[];
  fantasy: FantasyRows;
};

/** Everything the league-wide Wrapped slides show. Pure: no I/O. */
export function buildWrappedSeason(input: WrappedSeasonInput): WrappedSeason {
  const players = input.players;
  const fantasy = summarizeFantasyLeague(input.fantasy, players);
  const tags = buildAwardTags(players, {
    mostCaptainedId: fantasy.mostCaptained?.player.playerId ?? null,
  });
  const cards = players
    .filter((player) => player.apps > 0)
    .map((player) => buildPlayerCard(player, cardContext(tags, input.table)));
  return {
    seasonLabel: input.seasonLabel,
    numbers: {
      teams: input.table.length,
      matchdays: input.matchdays,
      matches: input.matches,
      goals: sum(players, (p) => p.goals + p.ownGoals),
      ownGoals: sum(players, (p) => p.ownGoals),
      saves: sum(players, (p) => p.saves),
      yellowCards: sum(players, (p) => p.yellowCards),
      redCards: sum(players, (p) => p.redCards),
      managers: input.fantasy.teams.length,
    },
    table: input.table,
    goldenBoot: goldenBoot(players, input.table),
    fantasy,
    teamOfSeason: pickTeamOfSeason(players, input.budgetMillions),
    cards,
    recommended: recommend(cards, players),
  };
}

function sum(players: readonly WrappedPlayer[], value: (player: WrappedPlayer) => number): number {
  return players.reduce((total, player) => total + value(player), 0);
}

function cardContext(
  tags: ReadonlyMap<string, string>,
  table: readonly WrappedTableRow[],
): CardContext {
  const meanest = [...table].sort((a, b) => a.goalsAgainst - b.goalsAgainst)[0];
  return {
    tags,
    teamGoals: new Map(table.map((row) => [row.teamName, row.goalsFor])),
    teamConceded: new Map(table.map((row) => [row.teamName, row.goalsAgainst])),
    bestDefence: meanest?.teamName ?? null,
  };
}

function goldenBoot(
  players: readonly WrappedPlayer[],
  table: readonly WrappedTableRow[],
): WrappedGoldenBoot | null {
  const scorers = [...players].filter((p) => p.goals > 0).sort(byDescending((p) => p.goals));
  const leader = scorers[0];
  if (!leader) return null;
  const tallies = [...new Set(scorers.slice(1).map((p) => p.goals))].slice(0, 2);
  return {
    player: toPersonRef(leader),
    goals: leader.goals,
    assists: leader.assists,
    teamGoals: table.find((row) => row.teamName === leader.teamName)?.goalsFor ?? leader.goals,
    chasers: tallies.map((goals) => ({
      goals,
      names: scorers.filter((p) => p.goals === goals && p !== leader).map((p) => p.name),
    })),
  };
}

/** Best stories first: goals, assists, awards and fantasy haul. */
function recommend(cards: readonly WrappedCard[], players: readonly WrappedPlayer[]): string[] {
  const byId = new Map(players.map((player) => [player.id, player]));
  const impact = (card: WrappedCard) => {
    const p = byId.get(card.playerId);
    if (!p) return 0;
    const base = p.goals * 4 + p.assists * 3 + p.motm * 3 + p.saves * 0.6 + p.fantasyPoints * 0.3;
    return base + (card.tag ? 6 : 0);
  };
  return [...cards].sort(byDescending(impact)).map((card) => card.playerId);
}
