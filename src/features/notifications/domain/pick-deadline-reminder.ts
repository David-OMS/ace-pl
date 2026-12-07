export type ReminderGameDay = { playedOn: string; gameweek: number };

export type DeadlineReminder = ReminderGameDay & { deadlineMs: number };

/**
 * The gameweek whose deadline falls within the next `windowMs`
 * (the cron runs once on deadline day, so a 24h window catches it exactly once).
 */
export function pickDeadlineReminder(args: {
  days: readonly ReminderGameDay[];
  nowMs: number;
  windowMs: number;
  deadlineMs: (playedOn: string) => number;
}): DeadlineReminder | null {
  for (const day of args.days) {
    const deadline = args.deadlineMs(day.playedOn);
    if (deadline > args.nowMs && deadline - args.nowMs <= args.windowMs) {
      return { ...day, deadlineMs: deadline };
    }
  }
  return null;
}
