"use server";

import { z } from "zod";

import { fail, ok, type ActionResult } from "@/lib/action-result";
import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { loadMotmPoll, type MotmPollState } from "../queries/load-motm-poll";
import { ensureVoterId } from "../voter-cookie";

const UNIQUE_VIOLATION = "23505";
const inputSchema = z.object({ fixtureId: z.uuid(), playerId: z.uuid() });

export async function submitMotmVote(
  fixtureId: string,
  playerId: string,
): Promise<ActionResult<MotmPollState>> {
  const parsed = inputSchema.safeParse({ fixtureId, playerId });
  if (!parsed.success) return fail("invalid_input");

  const voterId = await ensureVoterId();
  const before = await loadMotmPoll(parsed.data.fixtureId, voterId);
  if (!before) return fail("not_found");
  if (before.myPick !== null) return ok(before);
  if (!before.open) return fail("conflict");
  // Only players who played this match can be voted for.
  if (!before.tally.some((row) => row.playerId === parsed.data.playerId)) {
    return fail("invalid_input");
  }

  const { error } = await createSupabaseAdminClient().from("fixture_motm_votes").insert({
    fixture_id: parsed.data.fixtureId,
    player_id: parsed.data.playerId,
    voter_id: voterId,
  });
  if (error && error.code !== UNIQUE_VIOLATION) {
    logger.error("submit_motm_vote_failed", { error });
    return fail("save_failed");
  }
  const after = await loadMotmPoll(parsed.data.fixtureId, voterId);
  return after ? ok(after) : fail("request_failed");
}
