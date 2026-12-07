import { PREDICTION_PICKS, type PredictionCounts, type PredictionPick } from "../types";

type PickRow = { pick: string; voter_id: string };

export function isPick(value: string): value is PredictionPick {
  return PREDICTION_PICKS.some((pick) => pick === value);
}

export function tallyPicks(
  rows: readonly PickRow[],
  voterId: string | null,
): { counts: PredictionCounts; myPick: PredictionPick | null } {
  const counts: PredictionCounts = { home: 0, draw: 0, away: 0 };
  let myPick: PredictionPick | null = null;
  for (const row of rows) {
    if (!isPick(row.pick)) continue;
    counts[row.pick] += 1;
    if (voterId !== null && row.voter_id === voterId) myPick = row.pick;
  }
  return { counts, myPick };
}

export function totalVotes(counts: PredictionCounts): number {
  return counts.home + counts.draw + counts.away;
}

export function toPercentages(counts: PredictionCounts): PredictionCounts {
  const total = totalVotes(counts);
  if (total === 0) return { home: 0, draw: 0, away: 0 };
  return {
    home: Math.round((counts.home / total) * 100),
    draw: Math.round((counts.draw / total) * 100),
    away: Math.round((counts.away / total) * 100),
  };
}
