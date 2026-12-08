export type FreeTransferRule = {
  perGameweek: number;
  max: number;
  /** Gameweeks up to and including this one have unlimited transfers, so nothing banks. */
  unlimitedThroughGameweek: number;
};

/**
 * Free transfers after gameweek `finishedGameweek` ends. Unused ones roll over
 * (GW3 unused → 2 for GW4 → 3 for GW5), capped at `max`. While transfers are
 * still unlimited nothing is saved up, so the first limited week starts at the allowance.
 */
export function nextFreeTransfers(
  current: number,
  finishedGameweek: number | null,
  rule: FreeTransferRule,
): number {
  if (finishedGameweek !== null && finishedGameweek <= rule.unlimitedThroughGameweek) {
    return rule.perGameweek;
  }
  return Math.min(rule.max, Math.max(0, current) + rule.perGameweek);
}
