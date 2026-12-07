import { formatGameDay } from "@/lib/dates/format-game-day";

import { fanFixturesCopy } from "../copy";
import type { MeetingEvent } from "../domain/group-meeting-events";
import type { HeadToHeadMeetingWithEvents } from "../queries/load-head-to-head";

/** One past meeting: date and score, then each side's scorers, cards and MOTM. */
export function HeadToHeadMeeting({
  meeting,
}: {
  meeting: HeadToHeadMeetingWithEvents;
}): React.JSX.Element {
  const { a, b } = meeting.events;
  return (
    <li className="flex flex-col gap-2 border-b border-dashed border-line-soft py-3 text-sm last:border-b-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted">{formatGameDay(meeting.playedOn)}</span>
        <span className="font-display text-lg whitespace-nowrap">
          {meeting.aGoals} – {meeting.bGoals}
        </span>
      </div>
      {a.length + b.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-1">
          <EventList events={a} />
          <EventList events={b} alignEnd />
        </div>
      ) : null}
    </li>
  );
}

function EventList(props: { events: readonly MeetingEvent[]; alignEnd?: boolean }) {
  return (
    <ul className={`flex min-w-0 flex-col gap-1 ${props.alignEnd ? "items-end text-right" : ""}`}>
      {props.events.map((event) => (
        <li
          key={`${event.type}:${event.playerName}`}
          className={`flex max-w-full items-center gap-1.5 ${props.alignEnd ? "flex-row-reverse" : ""}`}
        >
          <EventMark type={event.type} />
          <span className="truncate">
            {event.playerName}
            {event.count > 1 ? ` ×${event.count}` : ""}
            {event.type === "own_goal" ? ` ${fanFixturesCopy.h2h.ownGoal}` : ""}
          </span>
        </li>
      ))}
    </ul>
  );
}

const CARD = "inline-block h-3.5 w-2.5 shrink-0 rounded-[2px] border border-line";

function EventMark({ type }: { type: MeetingEvent["type"] }): React.JSX.Element {
  const label = fanFixturesCopy.eventTypes[type];
  if (type === "yellow_card") return <span aria-label={label} className={`${CARD} bg-hazard`} />;
  if (type === "red_card") return <span aria-label={label} className={`${CARD} bg-loss`} />;
  const symbol = type === "motm" ? "★" : type === "penalty_save" ? "🧤" : "⚽";
  return (
    <span aria-label={label} className="w-4 shrink-0 text-center text-xs leading-none">
      {symbol}
    </span>
  );
}
