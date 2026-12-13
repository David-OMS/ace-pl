type Candidate = { id: string; teamId: string };

/** Event types that can carry an assist. */
export function takesAssist(eventType: string): boolean {
  return eventType === "goal" || eventType === "own_goal";
}

/**
 * Who can be credited with the assist: a teammate for a goal, or a player on the other
 * side for an own goal (the team the goal counted for). Never the scorer.
 */
export function assistCandidates<T extends Candidate>(
  players: readonly T[],
  scorerId: string,
  eventType: string,
): T[] {
  const scorer = players.find((p) => p.id === scorerId);
  if (!scorer || !takesAssist(eventType)) return [];
  const ownGoal = eventType === "own_goal";
  return players.filter(
    (p) => p.id !== scorerId && (ownGoal ? p.teamId !== scorer.teamId : p.teamId === scorer.teamId),
  );
}
