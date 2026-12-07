import type { MatchEventType } from "@/config/match-events";

/** Events shown under a past meeting (saves are a count stat, so they're left out). */
export const MEETING_EVENT_TYPES = [
  "goal",
  "own_goal",
  "penalty_save",
  "yellow_card",
  "red_card",
  "motm",
] as const satisfies readonly MatchEventType[];
export type MeetingEventType = (typeof MEETING_EVENT_TYPES)[number];

export type MeetingEvent = { type: MeetingEventType; playerName: string; count: number };
export type MeetingEvents = { a: MeetingEvent[]; b: MeetingEvent[] };

export type RawMeetingEvent = {
  eventType: MatchEventType;
  playerName: string;
  quantity: number;
  /** "a" / "b" = the side the player turned out for in that match. */
  side: "a" | "b";
};

const isMeetingType = (type: MatchEventType): type is MeetingEventType =>
  (MEETING_EVENT_TYPES as readonly MatchEventType[]).includes(type);

/**
 * One line per player and event type, goals first. An own goal is listed under the
 * side it counted for (the opponents), like a scoreline.
 */
export function groupMeetingEvents(events: readonly RawMeetingEvent[]): MeetingEvents {
  const grouped = { a: new Map<string, MeetingEvent>(), b: new Map<string, MeetingEvent>() };
  for (const event of events) {
    if (!isMeetingType(event.eventType)) continue;
    const side = event.eventType === "own_goal" ? (event.side === "a" ? "b" : "a") : event.side;
    const key = `${event.eventType}:${event.playerName}`;
    const row = grouped[side].get(key) ?? {
      type: event.eventType,
      playerName: event.playerName,
      count: 0,
    };
    row.count += Math.max(1, event.quantity);
    grouped[side].set(key, row);
  }
  const order = (x: MeetingEvent, y: MeetingEvent): number =>
    MEETING_EVENT_TYPES.indexOf(x.type) - MEETING_EVENT_TYPES.indexOf(y.type);
  return { a: [...grouped.a.values()].sort(order), b: [...grouped.b.values()].sort(order) };
}
