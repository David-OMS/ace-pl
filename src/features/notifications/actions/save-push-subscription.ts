"use server";

import { getCurrentUser } from "@/features/auth";
import { fail, ok, type ActionResult } from "@/lib/action-result";
import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { pushSubscriptionSchema } from "../schemas/push-subscription-schema";

export async function savePushSubscription(input: unknown): Promise<ActionResult<null>> {
  const parsed = pushSubscriptionSchema.safeParse(input);
  if (!parsed.success) return fail("invalid_input");

  const user = await getCurrentUser();
  const { error } = await createSupabaseAdminClient()
    .from("push_subscriptions")
    .upsert(
      {
        endpoint: parsed.data.endpoint,
        p256dh: parsed.data.keys.p256dh,
        auth: parsed.data.keys.auth,
        user_id: user?.id ?? null,
      },
      { onConflict: "endpoint" },
    );
  if (error) {
    logger.error("save_push_subscription_failed", { error });
    return fail("save_failed");
  }
  return ok(null);
}

export async function removePushSubscription(endpoint: unknown): Promise<ActionResult<null>> {
  const parsed = pushSubscriptionSchema.shape.endpoint.safeParse(endpoint);
  if (!parsed.success) return fail("invalid_input");
  const { error } = await createSupabaseAdminClient()
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", parsed.data);
  if (error) {
    logger.error("remove_push_subscription_failed", { error });
    return fail("save_failed");
  }
  return ok(null);
}
