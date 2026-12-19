import "server-only";

import { TOTS_VOTE } from "@/config/tots-vote";
import { buildSignInHref, type CurrentUser } from "@/features/auth";

import { tallyTots } from "../domain/tally-tots";
import { TOTS_VOTE_PATH } from "../routes";
import type { TotsStoredBallot, TotsVoteState, TotsViewer } from "../types";
import { findVoterPlayer, loadTotsLeague, type TotsLeague } from "./load-tots-league";
import { readTotsBallots } from "./tots-ballot-store";

export const TOTS_CLOSES_AT_MS = Date.parse(TOTS_VOTE.closesAt);

/**
 * Vote state for this visitor. Ballots stay secret until the deadline: before it you
 * only see your own; after it everyone sees the tallied team. Null hides the section.
 */
export async function loadTotsVote(
  user: CurrentUser | null,
  nowMs: number,
): Promise<TotsVoteState | null> {
  if (!TOTS_VOTE.enabled) return null;
  const league = await loadTotsLeague();
  if (!league) return null;
  const [ballots, voter] = await Promise.all([
    readTotsBallots(league.tournamentId),
    user ? findVoterPlayer(league, user.id) : null,
  ]);
  if (!ballots) return null;

  const phase = nowMs < TOTS_CLOSES_AT_MS ? "open" : "revealed";
  return {
    phase,
    closesAtMs: TOTS_CLOSES_AT_MS,
    viewer: toViewer(user, voter, ballots),
    candidates: league.players.filter((player) => player.id !== voter?.id),
    ballotCount: ballots.length,
    result: phase === "revealed" ? tallyTots(ballots, league.players) : null,
  };
}

function toViewer(
  user: CurrentUser | null,
  voter: TotsLeague["players"][number] | null,
  ballots: readonly TotsStoredBallot[],
): TotsViewer {
  if (!user) return { kind: "guest", signInHref: buildSignInHref(TOTS_VOTE_PATH) };
  if (!voter) return { kind: "fan" };
  const mine = ballots.find((ballot) => ballot.voterPlayerId === voter.id);
  return {
    kind: "player",
    playerId: voter.id,
    firstName: voter.name,
    ballot: mine ? { formation: mine.formation, playerIds: mine.playerIds } : null,
  };
}
