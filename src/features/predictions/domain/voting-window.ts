const OPEN_STATUSES = new Set(["draft", "published"]);

export type VotingWindowInput = {
  status: string;
  /** Game day date, `YYYY-MM-DD` (league calendar). */
  playedOn: string;
  /** Postgres `time` in league wall-clock, e.g. "18:30:00". */
  kickoffTime: string;
  today: string;
  /** Current league time as `HH:MM`. */
  nowTime: string;
};

/** Voting is open for upcoming fixtures until kick-off. */
export function isVotingOpen(input: VotingWindowInput): boolean {
  if (!OPEN_STATUSES.has(input.status)) return false;
  if (input.playedOn !== input.today) return input.playedOn > input.today;
  return input.kickoffTime.slice(0, 5) > input.nowTime;
}
