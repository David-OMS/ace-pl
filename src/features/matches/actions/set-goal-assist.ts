"use server";

import { z } from "zod";

import { checkAdminAccess } from "@/features/auth";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { logger } from "@/lib/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

import { revalidateAfterMatchEdit } from "./revalidate-after-match-edit";

export type SetGoalAssistState = ActionResult<{ savedAt: number }> | null;

const schema = z.object({
  eventId: z.uuid(),
  tournamentId: z.uuid(),
  fixtureId: z.uuid(),
  /** Empty string clears the assist. */
  assistPlayerId: z.union([z.uuid(), z.literal("")]),
});

/** Add, change or clear the assist on a goal that's already saved. */
export async function setGoalAssist(input: z.input<typeof schema>): Promise<SetGoalAssistState> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return fail("invalid_input");
  const accessError = await checkAdminAccess();
  if (accessError) return fail(accessError);

  const { eventId, tournamentId, fixtureId } = parsed.data;
  const assistId = parsed.data.assistPlayerId || null;
  const supabase = await createSupabaseServerClient();
  const goal = await supabase
    .from("match_events")
    .select("player_id, event_type")
    .eq("id", eventId)
    .eq("fixture_id", fixtureId)
    .maybeSingle();
  if (goal.error || !goal.data || goal.data.event_type !== "goal") return fail("invalid_input");
  if (assistId && !(await sameSide(fixtureId, goal.data.player_id, assistId))) {
    return fail("invalid_input");
  }

  const { error } = await supabase
    .from("match_events")
    .update({ assist_player_id: assistId })
    .eq("id", eventId);
  if (error) {
    logger.error("set_goal_assist_failed", { eventId, error });
    return fail("save_failed");
  }
  await revalidateAfterMatchEdit({ tournamentId, fixtureId });
  return ok({ savedAt: Date.now() });
}

/** The assister must be a different player who turned out for the scorer's side. */
async function sameSide(fixtureId: string, scorerId: string, assistId: string): Promise<boolean> {
  if (scorerId === assistId) return false;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("match_participations")
    .select("player_id, team_id")
    .eq("fixture_id", fixtureId)
    .in("player_id", [scorerId, assistId]);
  if (error) return false;
  const scorer = data.find((row) => row.player_id === scorerId);
  const assist = data.find((row) => row.player_id === assistId);
  return Boolean(scorer && assist && scorer.team_id === assist.team_id);
}
