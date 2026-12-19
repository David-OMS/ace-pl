import type { Route } from "next";

import type { PlayerPosition } from "@/config/player-positions";

/** One player's season, as Wrapped needs it. */
export type WrappedPlayer = {
  id: string;
  name: string;
  position: PlayerPosition;
  teamName: string | null;
  teamColor: string | null;
  photoUrl: string | null;
  priceMillions: number;
  fantasyPoints: number;
  apps: number;
  goals: number;
  assists: number;
  saves: number;
  motm: number;
  yellowCards: number;
  redCards: number;
  ownGoals: number;
  /** Fantasy squads that hold this player right now. */
  owners: number;
};

export type WrappedStat = { value: string; label: string };

/** The card a player gets on the "Pick any baller" slide and the download image. */
export type WrappedCard = {
  playerId: string;
  name: string;
  position: PlayerPosition;
  teamName: string | null;
  teamColor: string | null;
  photoUrl: string | null;
  tag: string | null;
  headline: WrappedStat;
  stats: readonly WrappedStat[];
  line: string;
};

export type WrappedTableRow = {
  position: number;
  teamName: string;
  teamColor: string;
  points: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
};

export type WrappedNumbers = {
  teams: number;
  matchdays: number;
  matches: number;
  goals: number;
  ownGoals: number;
  saves: number;
  yellowCards: number;
  redCards: number;
  managers: number;
};

export type WrappedPersonRef = {
  playerId: string;
  name: string;
  teamName: string | null;
  teamColor: string | null;
  photoUrl: string | null;
};

export type WrappedGoldenBoot = {
  player: WrappedPersonRef;
  goals: number;
  assists: number;
  teamGoals: number;
  chasers: readonly { names: readonly string[]; goals: number }[];
};

export type WrappedSquadPick = WrappedPersonRef & {
  position: PlayerPosition;
  points: number;
  isCaptain: boolean;
};

export type WrappedTeamOfSeason = {
  formation: string;
  starters: readonly WrappedSquadPick[];
  bench: readonly WrappedSquadPick[];
  points: number;
  pointsWithCaptain: number;
  costMillions: number;
  budgetMillions: number;
};

export type WrappedManagerRow = {
  rank: number;
  teamName: string;
  managerName: string;
  points: number;
  isMine: boolean;
};

export type WrappedFantasyLeague = {
  managers: number;
  top: readonly WrappedManagerRow[];
  margin: number;
  mostCaptained: { player: WrappedPersonRef; count: number; share: number } | null;
  bestCaptainHaul: {
    player: WrappedPersonRef;
    points: number;
    gameweek: number;
    backers: number;
    managers: number;
  } | null;
  topScorers: readonly { name: string; points: number }[];
  market: {
    transfers: number;
    hitPoints: number;
    mostIn: { name: string; count: number } | null;
    mostOut: { name: string; count: number } | null;
    neverTransferred: number;
    bestGameweek: { teamName: string; points: number; gameweek: number } | null;
    benchRegret: { teamName: string; points: number } | null;
    busiest: { teamName: string; transfers: number; hitPoints: number } | null;
  };
};

/** Signed-in manager's own fantasy season. */
export type WrappedMyFantasy = {
  teamName: string;
  rank: number;
  managers: number;
  points: number;
  gameweeks: readonly { gameweek: number; points: number }[];
  topOfWeek: readonly number[];
  bestCaptain: { name: string; points: number; gameweek: number } | null;
  mvp: { name: string; points: number } | null;
  transfers: number;
  hitPoints: number;
};

export type WrappedSeason = {
  seasonLabel: string;
  numbers: WrappedNumbers;
  table: readonly WrappedTableRow[];
  goldenBoot: WrappedGoldenBoot | null;
  fantasy: WrappedFantasyLeague;
  teamOfSeason: WrappedTeamOfSeason | null;
  cards: readonly WrappedCard[];
  /** Card ids in suggestion order. */
  recommended: readonly string[];
};

/** Who is looking: their own card and fantasy season, when they have them. */
export type WrappedViewer = {
  firstName: string | null;
  card: WrappedCard | null;
  fantasy: WrappedMyFantasy | null;
};

/** What the full-screen takeover says to whoever opens the site. */
export type WrappedGateIntro = {
  name: string | null;
  photoUrl: string | null;
  teamColor: string | null;
  line: string;
  /** Set for visitors who aren't signed in. */
  signInHref: Route | null;
};
