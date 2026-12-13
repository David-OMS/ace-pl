"use server";

import { z } from "zod";

import { checkAdminAccess } from "@/features/auth";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { logger } from "@/lib/logger";
import { createSupabaseServerClient } from "@/lib/supabase/server-client";

import { takesAssist } from "../domain/assist-candidates";
import { revalidateAfterMatchEdit } from "./revalidate-after-match-edit";

export type SetGoalAssistState = ActionResult<{ savedAt: number }> | null;

const schema = z.object({
  eventId: z.uuid(),
  tournamentId: z.uuid(),
  fixtureId: z.uuid(),
  /** Empty string clears the assist. */
  assistPlayerId: z.union([z.uuid(), z.literal("")]),
});

/** Add, change or clear the assist on a saved goal or own goal. */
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
  if (goal.error || !goal.data || !takesAssist(goal.data.event_type)) return fail("invalid_input");
  const ownGoal = goal.data.event_type === "own_goal";
  if (
    assistId &&
    !(await validAssister({ fixtureId, scorerId: goal.data.player_id, assistId, ownGoal }))
  ) {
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

/** Goal: a teammate of the scorer. Own goal: a player on the side the goal counted for. */
async function validAssister(args: {
  fixtureId: string;
  scorerId: string;
  assistId: string;
  ownGoal: boolean;
}): Promise<boolean> {
  const { fixtureId, scorerId, assistId, ownGoal } = args;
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
  if (!scorer || !assist) return false;
  return ownGoal ? scorer.team_id !== assist.team_id : scorer.team_id === assist.team_id;
}
