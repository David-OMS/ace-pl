import type { PlayerPosition } from "@/config/player-positions";
import { TOTS_VOTE } from "@/config/tots-vote";

export const totsVoteCopy = {
  pageTitle: "Team of the Season vote",
  eyebrowOpen: `Vote now · Season ${TOTS_VOTE.seasonLabel}`,
  closesChip: "Closes 25 Dec",
  title: ["Pick your", "Team of the Season"] as const,
  intro:
    "Choose a keeper and 6 outfield players. The most-voted 7 become the Players' Team of the Season, revealed on Christmas Day.",
  countdownAria: "Time left to vote",
  cta: "Pick your 7",
  signIn: "Sign in to vote",
  playersOnly: "Voting is for league players only. The team drops on Christmas Day.",
  footnote: "One vote per player. You can change it until Fri 25 Dec, 12:00 noon.",
  voted: {
    eyebrow: `Team of the Season · ${TOTS_VOTE.seasonLabel}`,
    chip: "Voted",
    title: (name: string) => `Your vote is in, ${name}`,
    timeLeft: (left: string) => `Voting closes in ${left}`,
    change: "Change my vote",
  },
  reveal: {
    eyebrow: `Revealed · 25 Dec ${TOTS_VOTE.seasonLabel}`,
    title: ["The Players'", "Team of the Season"] as const,
    formation: (formation: string, ballots: number) =>
      `${formation} · voted by ${ballots} ${ballots === 1 ? "player" : "players"}`,
    hits: (hits: number) => `Your picks that made it: ${hits} of 7`,
    seeAll: "See every vote",
    none: "No votes were cast.",
  },
  picker: {
    eyebrow: `Season ${TOTS_VOTE.seasonLabel}`,
    title: "Pick your 7",
    formation: "Formation",
    progress: (count: number) => `${count}/7 picked`,
    submit: "Submit my vote",
    update: "Update my vote",
    saving: "Saving…",
    sheetTitle: (position: PlayerPosition) => `Choose a ${positionNames[position]}`,
    close: "Close",
    pick: "Pick",
    picked: "Picked",
    moveHere: "Move here",
    empty: (position: PlayerPosition) => `Add ${position}`,
    doneTitle: "Your vote is in",
    doneBody: "You can change it until Fri 25 Dec, 12:00 noon.",
    backHome: "Back to home",
    keepEditing: "Change my vote",
    errors: {
      unauthenticated: "Sign in again to vote.",
      forbidden: "Only league players can vote.",
      conflict: "Voting has closed.",
      fallback: "Couldn't save your vote. Try again.",
    },
  },
  rules: {
    title: "The rules",
    items: [
      "Only league players can vote: one ballot each.",
      "Pick a keeper and 6 outfield players in any fantasy formation (2-2-2, 3-2-1, 2-3-1 or 3-1-2).",
      "You can't vote for yourself.",
      "Change your vote as often as you like until Fri 25 Dec, 12:00 noon.",
      "Votes stay secret until the deadline.",
      "The winning team uses the formation picked most, filled with the most-voted players in each position.",
    ],
  },
  results: {
    title: "Every vote",
    votes: (count: number) => `${count} ${count === 1 ? "vote" : "votes"}`,
  },
  share: (share: number) => `${share}%`,
} as const;

const positionNames: Record<PlayerPosition, string> = {
  GK: "keeper",
  DEF: "defender",
  MID: "midfielder",
  FWD: "forward",
};
