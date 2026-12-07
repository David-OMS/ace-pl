export type HeadToHeadMeeting = {
  fixtureId: string;
  playedOn: string;
  /** Goals for the side the viewer calls "home" in this match (team A). */
  aGoals: number;
  bGoals: number;
  /** True when team A was the home side in that meeting. */
  aWasHome: boolean;
};

export type HeadToHeadRecord = { aWins: number; draws: number; bWins: number };

/** W/D/L record from team A's point of view. */
export function summarizeHeadToHead(meetings: readonly HeadToHeadMeeting[]): HeadToHeadRecord {
  const record = { aWins: 0, draws: 0, bWins: 0 };
  for (const meeting of meetings) {
    if (meeting.aGoals > meeting.bGoals) record.aWins += 1;
    else if (meeting.aGoals < meeting.bGoals) record.bWins += 1;
    else record.draws += 1;
  }
  return record;
}
