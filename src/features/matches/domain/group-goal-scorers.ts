import { resolveEventTeam } from "./resolve-event-team";

export type GoalScorerLine = {
  playerName: string;
  assistName: string | null;
  /** Own goal: listed under the side it counted for, shown with "(OG)". */
  isOwnGoal: boolean;
};

type GoalEvent = {
  eventType: string;
  playerId: string;
  playerName: string;
  assistPlayerName: string | null;
};

type LineupPlayer = { playerId: string; teamId: string };

/** Goal lines for the scoreboard, home/away under each crest (own goals under the side they helped). */
export function groupGoalScorers(args: {
  homeTeamId: string;
  awayTeamId: string;
  lineup: readonly LineupPlayer[];
  events: readonly GoalEvent[];
}): { home: GoalScorerLine[]; away: GoalScorerLine[] } {
  const home: GoalScorerLine[] = [];
  const away: GoalScorerLine[] = [];

  for (const event of args.events) {
    if (event.eventType !== "goal" && event.eventType !== "own_goal") continue;
    const teamId = resolveEventTeam(event.playerId, args.lineup);
    if (!teamId) continue;
    const isOwnGoal = event.eventType === "own_goal";
    const line = {
      playerName: event.playerName,
      assistName: isOwnGoal ? null : event.assistPlayerName,
      isOwnGoal,
    };
    const forHome = teamId === args.homeTeamId ? !isOwnGoal : isOwnGoal;
    if (teamId !== args.homeTeamId && teamId !== args.awayTeamId) continue;
    (forHome ? home : away).push(line);
  }

  return { home, away };
}
