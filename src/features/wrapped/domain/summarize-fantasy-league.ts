import type { WrappedFantasyLeague, WrappedPersonRef, WrappedPlayer } from "../types";
import { type FantasyRows, rankTeams, topCount, topSum } from "./fantasy-rows";
import { byDescending, toPersonRef } from "./person-ref";

const TOP_MANAGERS = 5;
const TOP_SCORERS = 6;

type Lookup = (playerId: string) => WrappedPlayer | undefined;

/** League-wide fantasy facts for the fantasy slides. */
export function summarizeFantasyLeague(
  rows: FantasyRows,
  players: readonly WrappedPlayer[],
): WrappedFantasyLeague {
  const byId = new Map(players.map((player) => [player.id, player]));
  const lookup: Lookup = (id) => byId.get(id);
  const ranked = rankTeams(rows.teams);
  return {
    managers: rows.teams.length,
    top: ranked.slice(0, TOP_MANAGERS).map((team, index) => ({
      rank: index + 1,
      teamName: team.name,
      managerName: team.managerName,
      points: team.totalPoints,
      isMine: false,
    })),
    margin: (ranked[0]?.totalPoints ?? 0) - (ranked[1]?.totalPoints ?? 0),
    mostCaptained: mostCaptained(rows, lookup),
    bestCaptainHaul: bestCaptainHaul(rows, lookup),
    topScorers: [...players]
      .sort(byDescending((player) => player.fantasyPoints))
      .slice(0, TOP_SCORERS)
      .map((player) => ({ name: player.name, points: player.fantasyPoints })),
    market: summarizeMarket(rows, lookup),
  };
}

function ref(lookup: Lookup, id: string): WrappedPersonRef | null {
  const player = lookup(id);
  return player ? toPersonRef(player) : null;
}

function mostCaptained(rows: FantasyRows, lookup: Lookup): WrappedFantasyLeague["mostCaptained"] {
  const captains = rows.picks.filter((pick) => pick.isCaptain);
  const top = topCount(captains, (pick) => pick.playerId);
  const player = top ? ref(lookup, top.key) : null;
  if (!top || !player) return null;
  return { player, count: top.count, share: top.count / captains.length };
}

function bestCaptainHaul(
  rows: FantasyRows,
  lookup: Lookup,
): WrappedFantasyLeague["bestCaptainHaul"] {
  const captains = rows.picks.filter((pick) => pick.isCaptain);
  const best = [...captains].sort(
    (a, b) => b.appliedPoints - a.appliedPoints || a.gameweek - b.gameweek,
  )[0];
  const player = best ? ref(lookup, best.playerId) : null;
  if (!best || !player) return null;
  const sameWeek = (gameweek: number) => (row: { gameweek: number }) => row.gameweek === gameweek;
  return {
    player,
    points: best.appliedPoints,
    gameweek: best.gameweek,
    backers: captains.filter(
      (pick) => pick.gameweek === best.gameweek && pick.playerId === best.playerId,
    ).length,
    managers: rows.gameweeks.filter(sameWeek(best.gameweek)).length,
  };
}

function summarizeMarket(rows: FantasyRows, lookup: Lookup): WrappedFantasyLeague["market"] {
  const nameOf = (id: string) => rows.teams.find((team) => team.id === id)?.name ?? "";
  const named = (top: { key: string; count: number } | null) =>
    top ? { name: lookup(top.key)?.name ?? "", count: top.count } : null;
  const busiest = topCount(rows.transfers, (row) => row.teamId);
  const bench = topSum(
    rows.picks.filter((pick) => pick.isBench),
    (pick) => pick.teamId,
    (pick) => pick.rawPoints,
  );
  const bestWeek = [...rows.gameweeks].sort((a, b) => b.points - a.points)[0];
  const moved = new Set(rows.transfers.map((row) => row.teamId));
  const hitsFor = (teamId: string) =>
    rows.transfers.filter((row) => row.teamId === teamId).reduce((s, r) => s + r.pointCost, 0);
  return {
    transfers: rows.transfers.length,
    hitPoints: rows.transfers.reduce((sum, row) => sum + row.pointCost, 0),
    mostIn: named(topCount(rows.transfers, (row) => row.playerInId)),
    mostOut: named(topCount(rows.transfers, (row) => row.playerOutId)),
    neverTransferred: rows.teams.filter((team) => !moved.has(team.id)).length,
    bestGameweek: bestWeek
      ? { teamName: nameOf(bestWeek.teamId), points: bestWeek.points, gameweek: bestWeek.gameweek }
      : null,
    benchRegret: bench ? { teamName: nameOf(bench.key), points: bench.total } : null,
    busiest: busiest
      ? { teamName: nameOf(busiest.key), transfers: busiest.count, hitPoints: hitsFor(busiest.key) }
      : null,
  };
}
