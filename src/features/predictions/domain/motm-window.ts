/** Days after the game day that fans can still vote for player of the match. */
export const MOTM_VOTING_DAYS = 3;

/** Open once the result is in (completed), until a few days after the game day. */
export function isMotmVotingOpen(input: {
  status: string;
  /** Game day `YYYY-MM-DD`. */
  playedOn: string;
  /** League today `YYYY-MM-DD`. */
  today: string;
}): boolean {
  if (input.status !== "completed") return false;
  const closes = new Date(`${input.playedOn}T00:00:00Z`);
  closes.setUTCDate(closes.getUTCDate() + MOTM_VOTING_DAYS);
  return input.today <= closes.toISOString().slice(0, 10);
}

export type MotmTally = { playerId: string; votes: number };

/** Votes per player, most first; ties keep candidate order. */
export function tallyMotm(
  rows: readonly { player_id: string; voter_id: string }[],
  candidateIds: readonly string[],
  voterId: string | null,
): { tally: MotmTally[]; myPick: string | null; total: number } {
  const counts = new Map(candidateIds.map((id) => [id, 0]));
  let myPick: string | null = null;
  for (const row of rows) {
    if (!counts.has(row.player_id)) continue;
    counts.set(row.player_id, (counts.get(row.player_id) ?? 0) + 1);
    if (voterId !== null && row.voter_id === voterId) myPick = row.player_id;
  }
  const tally = [...counts].map(([playerId, votes]) => ({ playerId, votes }));
  tally.sort((a, b) => b.votes - a.votes);
  return { tally, myPick, total: tally.reduce((sum, row) => sum + row.votes, 0) };
}
