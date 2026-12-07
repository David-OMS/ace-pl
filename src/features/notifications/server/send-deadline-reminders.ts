import "server-only";

import { gameweekDeadlineMs } from "@/features/fantasy";
import { resolveFanTournament } from "@/features/home";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { notificationsCopy } from "../copy";
import { pickDeadlineReminder, type DeadlineReminder } from "../domain/pick-deadline-reminder";
import { configureWebPush, pushOne } from "./push-one";

const WINDOW_MS = 24 * 60 * 60 * 1000;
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
  if (!configureWebPush()) return { status: "not_configured" };
  const reminder = await findReminder(nowMs);
  if (!reminder) return { status: "no_deadline" };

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
