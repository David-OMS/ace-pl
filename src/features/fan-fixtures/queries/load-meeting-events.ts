import "server-only";

import type { createPublicSupabaseClient } from "@/lib/supabase/public-client";

import {
  groupMeetingEvents,
  MEETING_EVENT_TYPES,
  type MeetingEvents,
  type RawMeetingEvent,
} from "../domain/group-meeting-events";

type Client = ReturnType<typeof createPublicSupabaseClient>;

/** Goals, cards, penalty saves and MOTM per meeting, split by side (A = the viewer's home club). */
export async function loadMeetingEvents(
  supabase: Client,
  fixtureIds: readonly string[],
  aIds: ReadonlySet<string>,
): Promise<Map<string, MeetingEvents>> {
  if (fixtureIds.length === 0) return new Map();
  const [events, participations] = await Promise.all([
    supabase
      .from("match_events")
      .select("fixture_id, player_id, event_type, quantity, sort_order")
      .in("fixture_id", [...fixtureIds])
      .in("event_type", [...MEETING_EVENT_TYPES])
      .order("sort_order"),
    supabase
      .from("match_participations")
      .select("fixture_id, player_id, team_id")
      .in("fixture_id", [...fixtureIds]),
  ]);
  if (events.error) throw events.error;
  if (participations.error) throw participations.error;

  const names = await loadPlayerNames(
    supabase,
    events.data.map((row) => row.player_id),
  );
  const teamOf = new Map(
    participations.data.map((row) => [`${row.fixture_id}:${row.player_id}`, row.team_id]),
  );
  const raw = new Map<string, RawMeetingEvent[]>();
  for (const row of events.data) {
    const teamId = teamOf.get(`${row.fixture_id}:${row.player_id}`);
    if (!teamId) continue;
    const list = raw.get(row.fixture_id) ?? [];
    list.push({
      eventType: row.event_type,
      playerName: names.get(row.player_id) ?? "—",
      quantity: row.quantity,
      side: aIds.has(teamId) ? "a" : "b",
    });
    raw.set(row.fixture_id, list);
  }
  return new Map(fixtureIds.map((id) => [id, groupMeetingEvents(raw.get(id) ?? [])]));
}

async function loadPlayerNames(
  supabase: Client,
  ids: readonly string[],
): Promise<Map<string, string>> {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const { data, error } = await supabase.from("players").select("id, name").in("id", unique);
  if (error) throw error;
  return new Map(data.map((row) => [row.id, row.name]));
}
