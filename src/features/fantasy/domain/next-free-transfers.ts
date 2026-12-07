/** Unused free transfers roll over: add this gameweek's allowance, never above the cap. */
export function nextFreeTransfers(
  current: number,
  rule: { perGameweek: number; max: number },
): number {
  const unused = Math.max(0, current);
  return Math.min(rule.max, unused + rule.perGameweek);
}
