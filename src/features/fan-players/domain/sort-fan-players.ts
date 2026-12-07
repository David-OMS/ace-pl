import { PLAYER_POSITIONS } from "@/config/player-positions";

import type { FanPlayerListItem } from "./filter-fan-players";

export const FAN_PLAYER_SORTS = ["position", "points", "price", "team"] as const;
export type FanPlayerSort = (typeof FAN_PLAYER_SORTS)[number];

type Compare = (a: FanPlayerListItem, b: FanPlayerListItem) => number;

const byName: Compare = (a, b) => a.name.localeCompare(b.name);
const byPosition: Compare = (a, b) =>
  PLAYER_POSITIONS.indexOf(a.position) - PLAYER_POSITIONS.indexOf(b.position);
const byTeam: Compare = (a, b) => {
  if (!a.teamName || !b.teamName) return Number(!a.teamName) - Number(!b.teamName);
  return a.teamName.localeCompare(b.teamName);
};

/** Each sort falls back to position, then name, so ties stay in a stable, readable order. */
const COMPARES: Record<FanPlayerSort, readonly Compare[]> = {
  position: [byPosition, byName],
  points: [(a, b) => (b.points ?? 0) - (a.points ?? 0), byPosition, byName],
  price: [(a, b) => (b.priceMillions ?? 0) - (a.priceMillions ?? 0), byPosition, byName],
  team: [byTeam, byPosition, byName],
};

export function sortFanPlayers(
  players: readonly FanPlayerListItem[],
  sort: FanPlayerSort,
): FanPlayerListItem[] {
  const compares = COMPARES[sort];
  return [...players].sort((a, b) => {
    for (const compare of compares) {
      const result = compare(a, b);
      if (result !== 0) return result;
    }
    return 0;
  });
}
