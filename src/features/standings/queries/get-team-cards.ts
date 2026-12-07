import "server-only";

import { fanPublicCache } from "@/lib/cache/fan-public-cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

/** Yellow + red cards per team in completed matches (team = who the player turned out for). */
export function getTeamCards(tournamentId: string): Promise<Record<string, number>> {
  return fanPublicCache(`team-cards:${tournamentId}`, () => readTeamCards(tournamentId));
}

async function readTeamCards(tournamentId: string): Promise<Record<string, number>> {
  const supabase = createPublicSupabaseClient();
  const [events, participations] = await Promise.all([
    supabase
      .from("match_events")
      .select("fixture_id, player_id, quantity")
      .eq("tournament_id", tournamentId)
      .in("event_type", ["yellow_card", "red_card"]),
    supabase
      .from("match_participations")
      .select("fixture_id, player_id, team_id")
      .eq("tournament_id", tournamentId),
  ]);
  if (events.error) throw events.error;
  if (participations.error) throw participations.error;

  const teamByAppearance = new Map(
    (participations.data ?? []).map((row) => [`${row.fixture_id}:${row.player_id}`, row.team_id]),
  );
  const totals: Record<string, number> = {};
  for (const event of events.data ?? []) {
    const teamId = teamByAppearance.get(`${event.fixture_id}:${event.player_id}`);
    if (!teamId) continue;
    totals[teamId] = (totals[teamId] ?? 0) + event.quantity;
  }
  return totals;
}
