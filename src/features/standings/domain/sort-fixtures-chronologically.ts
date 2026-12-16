type DatedFixture = {
  id: string;
  /** Lagos-local clock time only (e.g. "19:25:00"); the date lives on the game day. */
  kickoff_time: string;
  game_days: { played_on: string } | null;
};

/**
 * Oldest first: game day date, then kickoff time, then id so equal slots keep a stable order.
 * `kickoff_time` alone is a time of day, so sorting by it mixes up weeks.
 */
export function sortFixturesChronologically<T extends DatedFixture>(fixtures: readonly T[]): T[] {
  return [...fixtures].sort(
    (a, b) =>
      (a.game_days?.played_on ?? "").localeCompare(b.game_days?.played_on ?? "") ||
      a.kickoff_time.localeCompare(b.kickoff_time) ||
      a.id.localeCompare(b.id),
  );
}
