import type { Route } from "next";

import type { FantasyFormation } from "@/config/fantasy";
import type { PlayerPosition } from "@/config/player-positions";

export type TotsCandidate = {
  id: string;
  name: string;
  position: PlayerPosition;
  teamName: string;
  teamColor: string;
  photoUrl: string | null;
};

/** A keeper and 6 outfield players in one of the fantasy formations. */
export type TotsBallot = { formation: FantasyFormation; playerIds: string[] };

export type TotsStoredBallot = TotsBallot & { voterPlayerId: string };

export type TotsWinner = TotsCandidate & {
  votes: number;
  /** Share of all ballots that picked this player, 0–100. */
  share: number;
};

export type TotsResult = {
  formation: FantasyFormation;
  ballots: number;
  winners: TotsWinner[];
  /** Every voted-for player by position, most votes first. */
  standings: Record<PlayerPosition, TotsWinner[]>;
};

export type TotsViewer =
  | { kind: "guest"; signInHref: Route }
  /** Signed in, but not linked to a player in this season's league. */
  | { kind: "fan" }
  | { kind: "player"; playerId: string; firstName: string; ballot: TotsBallot | null };

export type TotsPhase = "open" | "revealed";

export type TotsVoteState = {
  phase: TotsPhase;
  closesAtMs: number;
  viewer: TotsViewer;
  /** Players you can vote for (the viewer is never in this list). */
  candidates: TotsCandidate[];
  ballotCount: number;
  result: TotsResult | null;
};
