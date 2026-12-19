import type { PlayerPosition } from "@/config/player-positions";

import type { TotsBallot } from "../types";
import { formationSlots, TOTS_BALLOT_SIZE } from "./formation-slots";

export type BallotProblem = "size" | "duplicate" | "unknown_player" | "self_vote" | "positions";

/**
 * The vote rules: 7 different league players, never yourself, filling the formation
 * exactly (1 GK and the formation's DEF / MID / FWD counts).
 */
export function checkBallot(
  ballot: TotsBallot,
  positionById: ReadonlyMap<string, PlayerPosition>,
  voterPlayerId: string,
): BallotProblem | null {
  const ids = ballot.playerIds;
  if (ids.length !== TOTS_BALLOT_SIZE) return "size";
  if (new Set(ids).size !== ids.length) return "duplicate";
  if (ids.includes(voterPlayerId)) return "self_vote";
  if (ids.some((id) => !positionById.has(id))) return "unknown_player";

  const needed = formationSlots(ballot.formation);
  const counts: Record<PlayerPosition, number> = { GK: 0, DEF: 0, MID: 0, FWD: 0 };
  for (const id of ids) counts[positionById.get(id) as PlayerPosition] += 1;
  const fits = (Object.keys(needed) as PlayerPosition[]).every(
    (position) => counts[position] === needed[position],
  );
  return fits ? null : "positions";
}
