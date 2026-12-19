import { FANTASY_FORMATIONS, type FantasyFormation } from "@/config/fantasy";
import type { PlayerPosition } from "@/config/player-positions";

export type TotsSlotCounts = Record<PlayerPosition, number>;

/** Pitch rows from the front: forwards on top, keeper at the bottom. */
export const TOTS_LINES = ["FWD", "MID", "DEF", "GK"] as const satisfies readonly PlayerPosition[];

export const TOTS_BALLOT_SIZE = 7;

export function isTotsFormation(value: string): value is FantasyFormation {
  return (FANTASY_FORMATIONS as readonly string[]).includes(value);
}

/** "3-2-1" → 1 GK, 3 DEF, 2 MID, 1 FWD. */
export function formationSlots(formation: FantasyFormation): TotsSlotCounts {
  const [def, mid, fwd] = formation.split("-").map(Number) as [number, number, number];
  return { GK: 1, DEF: def, MID: mid, FWD: fwd };
}
