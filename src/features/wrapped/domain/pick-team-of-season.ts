import { FANTASY_FORMATIONS, FANTASY_MAX_PER_CLUB } from "@/config/fantasy";

import type { WrappedPlayer, WrappedSquadPick, WrappedTeamOfSeason } from "../types";
import { byDescending, toPersonRef } from "./person-ref";

const BENCH_SIZE = 2;

type Line = "GK" | "DEF" | "MID" | "FWD";
type Squad = { formation: string; starters: WrappedPlayer[]; bench: WrappedPlayer[] };

/**
 * Highest-scoring legal fantasy squad from season points: 1 GK, a game formation,
 * 2 outfield subs, at most FANTASY_MAX_PER_CLUB from one club. Budget is ignored.
 */
export function pickTeamOfSeason(
  players: readonly WrappedPlayer[],
  budgetMillions: number,
): WrappedTeamOfSeason | null {
  const ranked = players
    .filter((player) => player.fantasyPoints > 0)
    .sort(byDescending((player) => player.fantasyPoints));
  const squads = FANTASY_FORMATIONS.map((formation) => fillSquad(ranked, formation)).filter(
    (squad): squad is Squad => squad !== null,
  );
  if (squads.length === 0) return null;
  const best = squads.reduce((top, squad) => (score(squad) > score(top) ? squad : top));
  return toTeamOfSeason(best, budgetMillions);
}

function fillSquad(ranked: readonly WrappedPlayer[], formation: string): Squad | null {
  const [def, mid, fwd] = formation.split("-").map(Number);
  const room: Record<Line, number> = { GK: 1, DEF: def ?? 0, MID: mid ?? 0, FWD: fwd ?? 0 };
  const perClub = new Map<string, number>();
  const take = (player: WrappedPlayer): boolean => {
    const club = player.teamName ?? player.id;
    if ((perClub.get(club) ?? 0) >= FANTASY_MAX_PER_CLUB) return false;
    perClub.set(club, (perClub.get(club) ?? 0) + 1);
    return true;
  };
  const starters: WrappedPlayer[] = [];
  for (const player of ranked) {
    const line = player.position as Line;
    if (room[line] > 0 && take(player)) {
      room[line] -= 1;
      starters.push(player);
    }
  }
  if (Object.values(room).some((left) => left > 0)) return null;
  const bench = ranked
    .filter((player) => player.position !== "GK" && !starters.includes(player))
    .filter(take)
    .slice(0, BENCH_SIZE);
  return { formation, starters, bench };
}

function score(squad: Squad): number {
  return squad.starters.reduce((sum, player) => sum + player.fantasyPoints, 0);
}

function toTeamOfSeason(squad: Squad, budgetMillions: number): WrappedTeamOfSeason {
  const captain = [...squad.starters].sort(byDescending((player) => player.fantasyPoints))[0];
  const pick = (player: WrappedPlayer): WrappedSquadPick => ({
    ...toPersonRef(player),
    position: player.position,
    points: player.fantasyPoints,
    isCaptain: player === captain,
  });
  const points = score(squad);
  const everyone = [...squad.starters, ...squad.bench];
  return {
    formation: squad.formation,
    starters: squad.starters.map(pick),
    bench: squad.bench.map(pick),
    points,
    pointsWithCaptain: points + (captain?.fantasyPoints ?? 0),
    costMillions: everyone.reduce((sum, player) => sum + player.priceMillions, 0),
    budgetMillions,
  };
}
