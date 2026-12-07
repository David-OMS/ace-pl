import type { FixtureStatus } from "@/config/fixture-status";
import type { MatchEventType, ParticipationStatus } from "@/config/match-events";

export const fanFixturesCopy = {
  title: "Fixtures",
  back: "Fixtures",
  noTournament: "No tournament yet.",
  emptyDay: "No matches on this day.",
  emptyPast: "No results yet.",
  upcomingPill: "Upcoming",
  pastPill: "Full time",
  sections: {
    upcoming: (dayLabel: string): string => dayLabel,
    past: (dayLabel: string): string => dayLabel,
  },
  gameDayChip: (gameweek: number, dateLabel: string): string =>
    gameweek > 0 ? `GW ${gameweek} · ${dateLabel}` : dateLabel,
  detailTitle: "Match",
  h2h: {
    title: "Head to head",
    draws: "Draws",
    firstMeeting: "First meeting between these clubs.",
    form: "Current form (oldest → latest)",
    noForm: "No games yet",
  },
  lineups: "Lineups",
  squadsTitle: "Squads",
  playedTitle: "Who played",
  events: "Events",
  noEvents: "No events recorded yet.",
  noLineups: "No played list yet.",
  noSquads: "No players on these teams yet.",
  emptySquad: "No players listed yet.",
  loan: "Loan",
  keeper: "Goalkeeper",
  captain: "Captain",
  captainMark: "C",
  borrowNote: (playerName: string, fromTeam: string, forTeam: string): string =>
    `${playerName} — borrowed from ${fromTeam}, played for ${forTeam}`,
  participation: {
    played: "Played",
    unused_sub: "Sub",
    absent: "Absent",
  } satisfies Record<ParticipationStatus, string>,
  eventTypes: {
    goal: "Goal",
    own_goal: "Own goal",
    saves: "Saves",
    penalty_save: "Penalty save",
    yellow_card: "Yellow",
    red_card: "Red",
    motm: "MOTM",
  } satisfies Record<MatchEventType, string>,
  statuses: {
    draft: "Draft",
    published: "Scheduled",
    completed: "Played",
    postponed: "Postponed",
    void: "Void",
    walkover: "Walkover",
  } satisfies Record<FixtureStatus, string>,
  scoreFromGoals: "From goals",
  notFound: "That match was not found.",
} as const;
