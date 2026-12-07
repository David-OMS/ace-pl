"use server";

import { fail, ok, type ActionResult } from "@/lib/action-result";
import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { loadFixturePoll } from "../queries/load-fixture-poll";
import { predictionInputSchema } from "../schemas/prediction-input-schema";
import type { PollState } from "../types";
import { ensureVoterId } from "../voter-cookie";

const UNIQUE_VIOLATION = "23505";

export async function submitPrediction(
  fixtureId: string,
  pick: string,
): Promise<ActionResult<PollState>> {
  const parsed = predictionInputSchema.safeParse({ fixtureId, pick });
  if (!parsed.success) return fail("invalid_input");

  const voterId = await ensureVoterId();
  const before = await loadFixturePoll(parsed.data.fixtureId, voterId);
  if (!before) return fail("not_found");
  if (before.myPick !== null) return ok(before);
  if (!before.open) return fail("conflict");

  const { error } = await createSupabaseAdminClient()
    .from("fixture_predictions")
    .insert({ fixture_id: parsed.data.fixtureId, voter_id: voterId, pick: parsed.data.pick });
  if (error && error.code !== UNIQUE_VIOLATION) {
    logger.error("submit_prediction_failed", { error });
    return fail("save_failed");
  }

  const after = await loadFixturePoll(parsed.data.fixtureId, voterId);
  return after ? ok(after) : fail("request_failed");
}
