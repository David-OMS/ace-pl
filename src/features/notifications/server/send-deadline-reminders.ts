import "server-only";

import webpush from "web-push";

import { gameweekDeadlineMs } from "@/features/fantasy";
import { resolveFanTournament } from "@/features/home";
import { publicEnv } from "@/lib/env/public-env";
import { serverEnv } from "@/lib/env/server-env";
import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { notificationsCopy } from "../copy";
import { pickDeadlineReminder, type DeadlineReminder } from "../domain/pick-deadline-reminder";

const WINDOW_MS = 24 * 60 * 60 * 1000;
const GONE = new Set([404, 410]);
const TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export type ReminderRunResult =
  | { status: "not_configured" | "no_deadline" }
  | { status: "sent"; gameweek: number; sent: number; removed: number };

/** Push "deadline tonight" to every opted-in browser once per gameweek. */
export async function sendDeadlineReminders(nowMs: number): Promise<ReminderRunResult> {
  const publicKey = publicEnv.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!publicKey || !serverEnv.VAPID_PRIVATE_KEY || !serverEnv.VAPID_SUBJECT) {
    return { status: "not_configured" };
  }
  const reminder = await findReminder(nowMs);
  if (!reminder) return { status: "no_deadline" };

  webpush.setVapidDetails(serverEnv.VAPID_SUBJECT, publicKey, serverEnv.VAPID_PRIVATE_KEY);
  const supabase = createSupabaseAdminClient();
  const subs = await supabase
    .from("push_subscriptions")
    .select("id, endpoint, p256dh, auth, last_reminded_for");
  if (subs.error) throw subs.error;

  const due = subs.data.filter((row) => row.last_reminded_for !== reminder.playedOn);
  const payload = JSON.stringify({
    title: notificationsCopy.reminderTitle(reminder.gameweek),
    body: notificationsCopy.reminderBody(TIME_FORMAT.format(new Date(reminder.deadlineMs))),
    url: "/fantasy",
    tag: `deadline-${reminder.playedOn}`,
  });
  const results = await Promise.all(due.map((row) => pushOne(row, payload)));

  const sentIds = due.filter((_, i) => results[i] === "sent").map((row) => row.id);
  const goneIds = due.filter((_, i) => results[i] === "gone").map((row) => row.id);
  await markAndPrune(sentIds, goneIds, reminder.playedOn);
  return {
    status: "sent",
    gameweek: reminder.gameweek,
    sent: sentIds.length,
    removed: goneIds.length,
  };
}

async function findReminder(nowMs: number): Promise<DeadlineReminder | null> {
  const tournament = await resolveFanTournament();
  if (!tournament) return null;
  const { data, error } = await createSupabaseAdminClient()
    .from("game_days")
    .select("played_on")
    .eq("tournament_id", tournament.id)
    .order("played_on");
  if (error) throw error;
  const days = data.map((day, index) => ({ playedOn: day.played_on, gameweek: index + 1 }));
  return pickDeadlineReminder({ days, nowMs, windowMs: WINDOW_MS, deadlineMs: gameweekDeadlineMs });
}

async function pushOne(
  row: { endpoint: string; p256dh: string; auth: string },
  payload: string,
): Promise<"sent" | "gone" | "failed"> {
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

async function markAndPrune(sentIds: string[], goneIds: string[], playedOn: string): Promise<void> {
  const supabase = createSupabaseAdminClient();
  if (sentIds.length > 0) {
    const { error } = await supabase
      .from("push_subscriptions")
      .update({ last_reminded_for: playedOn })
      .in("id", sentIds);
    if (error) throw error;
  }
  if (goneIds.length > 0) {
    const { error } = await supabase.from("push_subscriptions").delete().in("id", goneIds);
    if (error) throw error;
  }
}
