import "server-only";

import webpush from "web-push";

import { publicEnv } from "@/lib/env/public-env";
import { serverEnv } from "@/lib/env/server-env";
import { logger } from "@/lib/logger";

const GONE = new Set([404, 410]);

export type PushRow = { endpoint: string; p256dh: string; auth: string };
export type PushOutcome = "sent" | "gone" | "failed";

/** Set VAPID keys; false when push isn't configured (env vars missing). */
export function configureWebPush(): boolean {
  const publicKey = publicEnv.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!publicKey || !serverEnv.VAPID_PRIVATE_KEY || !serverEnv.VAPID_SUBJECT) return false;
  webpush.setVapidDetails(serverEnv.VAPID_SUBJECT, publicKey, serverEnv.VAPID_PRIVATE_KEY);
  return true;
}

/** One push; "gone" means the browser unsubscribed and the row can be deleted. */
export async function pushOne(row: PushRow, payload: string): Promise<PushOutcome> {
  try {
    await webpush.sendNotification(
      { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
      payload,
      { TTL: 6 * 60 * 60 },
    );
    return "sent";
  } catch (error) {
    if (error instanceof webpush.WebPushError && GONE.has(error.statusCode)) return "gone";
    logger.error("push_send_failed", { error });
    return "failed";
  }
}
