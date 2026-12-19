"use server";

import { z } from "zod";

import { FANTASY_FORMATIONS } from "@/config/fantasy";
import { getCurrentUser } from "@/features/auth";
import { fail, ok, type ActionResult } from "@/lib/action-result";

import { checkBallot } from "../domain/check-ballot";
import { TOTS_BALLOT_SIZE } from "../domain/formation-slots";
import { findVoterPlayer, loadTotsLeague } from "../queries/load-tots-league";
import { TOTS_CLOSES_AT_MS } from "../queries/load-tots-vote";
import { saveTotsBallot } from "../queries/tots-ballot-store";
import type { TotsBallot } from "../types";

const ballotSchema = z.object({
  formation: z.enum(FANTASY_FORMATIONS),
  playerIds: z.array(z.uuid()).length(TOTS_BALLOT_SIZE),
});

/** Save (or replace) the signed-in league player's Team of the Season ballot. */
export async function submitTotsVote(input: TotsBallot): Promise<ActionResult<TotsBallot>> {
  const parsed = ballotSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_input");
  if (Date.now() >= TOTS_CLOSES_AT_MS) return fail("conflict");

  const user = await getCurrentUser();
  if (!user) return fail("unauthenticated");
  const league = await loadTotsLeague();
  if (!league) return fail("not_found");
  // Only league players vote.
  const voter = await findVoterPlayer(league, user.id);
  if (!voter) return fail("forbidden");

  const positions = new Map(league.players.map((player) => [player.id, player.position]));
  if (checkBallot(parsed.data, positions, voter.id)) return fail("invalid_input");

  const saved = await saveTotsBallot(league.tournamentId, voter.id, parsed.data);
  return saved ? ok(parsed.data) : fail("save_failed");
}
