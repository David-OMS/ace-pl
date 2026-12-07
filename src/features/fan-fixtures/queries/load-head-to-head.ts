import "server-only";

import type { FormResult } from "@/features/standings";
import { getTournamentForm } from "@/features/standings";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

import {
  summarizeHeadToHead,
  type HeadToHeadMeeting,
  type HeadToHeadRecord,
} from "../domain/summarize-head-to-head";
import type { MeetingEvents } from "../domain/group-meeting-events";
import { loadFanFixtureScores } from "./load-fan-fixture-scores";
import { loadMeetingEvents } from "./load-meeting-events";

export type HeadToHeadMeetingWithEvents = HeadToHeadMeeting & { events: MeetingEvents };

export type HeadToHead = {
  meetings: HeadToHeadMeetingWithEvents[];
  record: HeadToHeadRecord;
  aForm: readonly FormResult[];
  bForm: readonly FormResult[];
};

const MAX_MEETINGS = 5;

/**
 * Previous finished meetings between two clubs (matched by name, so earlier
 * tournaments count) plus each side's current-tournament form.
 */
export async function loadHeadToHead(args: {
  fixtureId: string;
  tournamentId: string;
  a: { id: string; name: string };
  b: { id: string; name: string };
}): Promise<HeadToHead> {
  const supabase = createPublicSupabaseClient();
  const [teams, form] = await Promise.all([
    supabase.from("teams").select("id, name").in("name", [args.a.name, args.b.name]),
    getTournamentForm(args.tournamentId),
  ]);
  if (teams.error) throw teams.error;
  const aIds = new Set(teams.data.filter((t) => t.name === args.a.name).map((t) => t.id));
  const bIds = new Set(teams.data.filter((t) => t.name === args.b.name).map((t) => t.id));
  const meetings = await loadMeetings({ fixtureId: args.fixtureId, aIds, bIds });
  const formOf = (teamId: string) => form.find((row) => row.teamId === teamId)?.results ?? [];
  const shown = meetings.slice(0, MAX_MEETINGS);
  const events = await loadMeetingEvents(
    supabase,
    shown.map((meeting) => meeting.fixtureId),
    aIds,
  );
  return {
    meetings: shown.map((meeting) => ({
      ...meeting,
      events: events.get(meeting.fixtureId) ?? { a: [], b: [] },
    })),
    record: summarizeHeadToHead(meetings),
    aForm: formOf(args.a.id),
    bForm: formOf(args.b.id),
  };
}

/** Finished fixtures between the two name-matched clubs, newest first. */
async function loadMeetings(args: {
  fixtureId: string;
  aIds: ReadonlySet<string>;
  bIds: ReadonlySet<string>;
}): Promise<HeadToHeadMeeting[]> {
  const supabase = createPublicSupabaseClient();
  const ids = [...args.aIds, ...args.bIds];

  const fixtures = await supabase
    .from("fixtures")
    .select("id, status, home_team_id, away_team_id, game_days!inner(played_on)")
    .in("home_team_id", ids)
    .in("away_team_id", ids)
    .in("status", ["completed", "walkover"])
    .neq("id", args.fixtureId);
  if (fixtures.error) throw fixtures.error;

  const pairs = fixtures.data.filter(
    (row) =>
      (args.aIds.has(row.home_team_id) && args.bIds.has(row.away_team_id)) ||
      (args.bIds.has(row.home_team_id) && args.aIds.has(row.away_team_id)),
  );
  const scores = await loadFanFixtureScores(
    pairs.map((row) => ({
      id: row.id,
      status: row.status,
      homeTeamId: row.home_team_id,
      awayTeamId: row.away_team_id,
    })),
    supabase,
  );

  return pairs
    .flatMap((row) => {
      const score = scores.get(row.id);
      if (!score) return [];
      const aWasHome = args.aIds.has(row.home_team_id);
      return [
        {
          fixtureId: row.id,
          playedOn: row.game_days.played_on,
          aGoals: aWasHome ? score.homeGoals : score.awayGoals,
          bGoals: aWasHome ? score.awayGoals : score.homeGoals,
          aWasHome,
        },
      ];
    })
    .sort((x, y) => y.playedOn.localeCompare(x.playedOn));
}
