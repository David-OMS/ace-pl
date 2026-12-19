/** Raw fantasy rows Wrapped summarises (gameweek = 1-based game day order). */
export type FantasyTeamRow = {
  id: string;
  name: string;
  ownerId: string;
  managerName: string;
  totalPoints: number;
};

export type TeamGameweekRow = { teamId: string; gameweek: number; points: number };

export type GameweekPickRow = {
  teamId: string;
  gameweek: number;
  playerId: string;
  isCaptain: boolean;
  isBench: boolean;
  inXi: boolean;
  rawPoints: number;
  appliedPoints: number;
};

export type TransferRow = {
  teamId: string;
  playerInId: string;
  playerOutId: string;
  pointCost: number;
};

export type FantasyRows = {
  teams: readonly FantasyTeamRow[];
  gameweeks: readonly TeamGameweekRow[];
  picks: readonly GameweekPickRow[];
  transfers: readonly TransferRow[];
};

/** Teams by total points, best first (name breaks ties). */
export function rankTeams(teams: readonly FantasyTeamRow[]): FantasyTeamRow[] {
  return [...teams].sort((a, b) => b.totalPoints - a.totalPoints || a.name.localeCompare(b.name));
}

/** Count by key, then the biggest bucket (first key wins a tie). */
export function topCount<T>(
  items: readonly T[],
  key: (item: T) => string,
): { key: string; count: number } | null {
  const counts = new Map<string, number>();
  for (const item of items) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  let best: { key: string; count: number } | null = null;
  for (const [k, count] of counts) if (!best || count > best.count) best = { key: k, count };
  return best;
}

/** Sum by key, then the biggest total. */
export function topSum<T>(
  items: readonly T[],
  key: (item: T) => string,
  value: (item: T) => number,
): { key: string; total: number } | null {
  const sums = new Map<string, number>();
  for (const item of items) sums.set(key(item), (sums.get(key(item)) ?? 0) + value(item));
  let best: { key: string; total: number } | null = null;
  for (const [k, total] of sums) if (!best || total > best.total) best = { key: k, total };
  return best;
}
