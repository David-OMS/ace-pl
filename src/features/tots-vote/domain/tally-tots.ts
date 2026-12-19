import { FANTASY_FORMATIONS, type FantasyFormation } from "@/config/fantasy";
import type { PlayerPosition } from "@/config/player-positions";

import type { TotsBallot, TotsCandidate, TotsResult, TotsWinner } from "../types";
import { formationSlots, TOTS_LINES } from "./formation-slots";

/**
 * The Players' Team of the Season: the formation picked most often, filled with the
 * most-voted players in each position. Ties go to the earlier formation / player name.
 */
export function tallyTots(
  ballots: readonly TotsBallot[],
  candidates: readonly TotsCandidate[],
): TotsResult | null {
  if (ballots.length === 0) return null;
  const formation = winningFormation(ballots);
  const votes = new Map<string, number>();
  for (const ballot of ballots) {
    for (const id of ballot.playerIds) votes.set(id, (votes.get(id) ?? 0) + 1);
  }
  const share = (count: number) => Math.round((count / ballots.length) * 100);
  const ranked = candidates
    .map((player): TotsWinner => {
      const count = votes.get(player.id) ?? 0;
      return { ...player, votes: count, share: share(count) };
    })
    .filter((player) => player.votes > 0)
    .sort((a, b) => b.votes - a.votes || a.name.localeCompare(b.name));

  const byPosition = (position: PlayerPosition) =>
    ranked.filter((player) => player.position === position);
  const standings = {
    GK: byPosition("GK"),
    DEF: byPosition("DEF"),
    MID: byPosition("MID"),
    FWD: byPosition("FWD"),
  };
  const slots = formationSlots(formation);
  const winners = TOTS_LINES.flatMap((line) => standings[line].slice(0, slots[line]));
  return { formation, ballots: ballots.length, winners, standings };
}

function winningFormation(ballots: readonly TotsBallot[]): FantasyFormation {
  const counts = new Map<FantasyFormation, number>();
  for (const ballot of ballots) {
    counts.set(ballot.formation, (counts.get(ballot.formation) ?? 0) + 1);
  }
  return FANTASY_FORMATIONS.reduce((best, shape) =>
    (counts.get(shape) ?? 0) > (counts.get(best) ?? 0) ? shape : best,
  );
}

/** How many of your 7 made the final team. */
export function countHits(ballot: TotsBallot, result: TotsResult): number {
  const winners = new Set(result.winners.map((player) => player.id));
  return ballot.playerIds.filter((id) => winners.has(id)).length;
}
