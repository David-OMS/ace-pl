import "server-only";

import { ADMIN_PLAYER_PRICES_PATH } from "@/features/players";
import { logger } from "@/lib/logger";
import { createSupabaseAdminClient } from "@/lib/supabase/admin-client";

import { priceRunMessage } from "../domain/price-run-message";
import { configureWebPush, pushOne } from "./push-one";

type RunChange = { playerId: string; oldPrice: number; newPrice: number };

/** Push the result of an automatic price run to every admin's opted-in browsers. */
export async function notifyAdminsOfPriceRun(run: {
  gameDayId: string;
  changes: readonly RunChange[];
}): Promise<{ sent: number }> {
  if (!configureWebPush()) return { sent: 0 };
  const supabase = createSupabaseAdminClient();
  const admins = await supabase.from("profiles").select("id").eq("is_admin", true);
  if (admins.error) throw admins.error;
  const adminIds = admins.data.map((row) => row.id);
  if (adminIds.length === 0) return { sent: 0 };

  const [subs, names, gameweek] = await Promise.all([
    supabase.from("push_subscriptions").select("endpoint, p256dh, auth").in("user_id", adminIds),
    loadNames(run.changes.map((change) => change.playerId)),
    gameweekNumber(run.gameDayId),
  ]);
  if (subs.error) throw subs.error;

  const message = priceRunMessage(
    gameweek,
    run.changes.map((change) => ({ ...change, name: names.get(change.playerId) ?? "Player" })),
  );
  const payload = JSON.stringify({
    ...message,
    url: ADMIN_PLAYER_PRICES_PATH,
    tag: `prices-${run.gameDayId}`,
  });
  const results = await Promise.all(subs.data.map((row) => pushOne(row, payload)));
  const sent = results.filter((result) => result === "sent").length;
  logger.info("admin_price_push", { sent, admins: adminIds.length });
  return { sent };
}

async function loadNames(ids: readonly string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await createSupabaseAdminClient()
    .from("players")
    .select("id, name")
    .in("id", [...ids]);
  if (error) throw error;
  return new Map(data.map((row) => [row.id, row.name]));
}

/** 1-based position of the game day in its tournament (GW number), or null. */
async function gameweekNumber(gameDayId: string): Promise<number | null> {
  const supabase = createSupabaseAdminClient();
  const day = await supabase
    .from("game_days")
    .select("tournament_id")
    .eq("id", gameDayId)
    .maybeSingle();
  if (day.error || !day.data) return null;
  const days = await supabase
    .from("game_days")
    .select("id")
    .eq("tournament_id", day.data.tournament_id)
    .order("played_on");
  if (days.error) return null;
  const index = days.data.findIndex((row) => row.id === gameDayId);
  return index >= 0 ? index + 1 : null;
}
