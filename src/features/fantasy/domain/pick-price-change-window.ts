export type PriceWindowDay = { id: string; playedOn: string };

export type PriceChangeWindow = {
  gameDayId: string;
  /** Transfers made after this instant count (previous deadline; 0 for the first GW). */
  fromMs: number;
  /** ...up to and including this deadline. */
  toMs: number;
};

/** Only evaluate a deadline this recent, so a first run never backfills old gameweeks. */
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Latest gameweek whose deadline has passed (within the last week) and hasn't been priced yet.
 * Window = transfers made for that gameweek: (previous deadline, this deadline].
 */
export function pickPriceChangeWindow(args: {
  days: readonly PriceWindowDay[];
  alreadyRun: ReadonlySet<string>;
  nowMs: number;
  deadlineMs: (playedOn: string) => number;
}): PriceChangeWindow | null {
  const deadlines = args.days.map((day) => ({ id: day.id, ms: args.deadlineMs(day.playedOn) }));
  const passed = deadlines.filter((d) => d.ms <= args.nowMs);
  const latest = passed[passed.length - 1];
  if (!latest || args.nowMs - latest.ms > MAX_AGE_MS) return null;
  if (args.alreadyRun.has(latest.id)) return null;
  const previous = passed[passed.length - 2];
  return { gameDayId: latest.id, fromMs: previous?.ms ?? 0, toMs: latest.ms };
}

export type TransferCounts = { transfersIn: number; transfersOut: number };

/** Transfers in and out per player from transfer rows. */
export function transferCountsByPlayer(
  rows: readonly { player_in_id: string; player_out_id: string }[],
): Map<string, TransferCounts> {
  const counts = new Map<string, TransferCounts>();
  const bump = (id: string, key: keyof TransferCounts): void => {
    const row = counts.get(id) ?? { transfersIn: 0, transfersOut: 0 };
    row[key] += 1;
    counts.set(id, row);
  };
  for (const row of rows) {
    bump(row.player_in_id, "transfersIn");
    bump(row.player_out_id, "transfersOut");
  }
  return counts;
}

/** The open window for the monitor: since the last passed deadline, up to the next one. */
export function currentTransferWindow(args: {
  days: readonly PriceWindowDay[];
  nowMs: number;
  deadlineMs: (playedOn: string) => number;
}): PriceChangeWindow | null {
  const deadlines = args.days.map((day) => ({ id: day.id, ms: args.deadlineMs(day.playedOn) }));
  const next = deadlines.find((d) => d.ms > args.nowMs);
  if (!next) return null;
  const previous = [...deadlines].reverse().find((d) => d.ms <= args.nowMs);
  return { gameDayId: next.id, fromMs: previous?.ms ?? 0, toMs: args.nowMs };
}
