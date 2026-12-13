"use client";

import { useActionState, useTransition } from "react";

import { FormFeedback } from "@/ui/form-feedback";

import { removeMatchEvent, type RemoveMatchEventState } from "../actions/remove-match-event";
import { describeMatchesError, matchesCopy } from "../copy";
import type { MatchEventRow } from "../queries/get-match-entry";
import type { EventPlayerOption } from "./event-fields";
import { takesAssist } from "../domain/assist-candidates";
import { GoalAssistSelect } from "./goal-assist-select";

type MatchEventsListProps = {
  tournamentId: string;
  fixtureId: string;
  events: readonly MatchEventRow[];
  locked: boolean;
  /** Both sides' players, for editing the assist on a saved goal. */
  players?: readonly EventPlayerOption[];
};

export function MatchEventsList({
  tournamentId,
  fixtureId,
  events,
  locked,
  players = [],
}: MatchEventsListProps): React.JSX.Element {
  if (events.length === 0) {
    return <p className="text-sm text-muted">{matchesCopy.noEvents}</p>;
  }

  return (
    <ul className="flex flex-col divide-y divide-line-soft">
      {events.map((event) => (
        <EventRow
          key={event.id}
          tournamentId={tournamentId}
          fixtureId={fixtureId}
          event={event}
          locked={locked}
          players={players}
        />
      ))}
    </ul>
  );
}

type EventRowProps = {
  tournamentId: string;
  fixtureId: string;
  event: MatchEventRow;
  locked: boolean;
  players: readonly EventPlayerOption[];
};

function EventRow(props: EventRowProps): React.JSX.Element {
  const { event, locked, players } = props;
  const detail =
    event.eventType === "saves"
      ? `${event.quantity}`
      : event.assistPlayerName
        ? `· ${event.assistPlayerName}`
        : "";

  return (
    <li className="flex flex-col gap-2 py-2 text-sm">
      <div className="flex items-center gap-2">
        <span className="w-24 font-bold uppercase">{matchesCopy.eventTypes[event.eventType]}</span>
        <span className="flex-1 font-bold">
          {event.playerName} {detail}
        </span>
        {locked ? null : <RemoveEventButton {...props} />}
      </div>
      {!locked && takesAssist(event.eventType) && players.length > 0 ? (
        <GoalAssistSelect
          tournamentId={props.tournamentId}
          fixtureId={props.fixtureId}
          event={event}
          players={players}
        />
      ) : null}
    </li>
  );
}

function RemoveEventButton(props: EventRowProps): React.JSX.Element {
  const [state, formAction] = useActionState<RemoveMatchEventState, FormData>(
    removeMatchEvent,
    null,
  );
  const [isPending, startTransition] = useTransition();
  return (
    <>
      <button
        type="button"
        disabled={isPending}
        className="min-h-11 px-2 text-xs font-bold text-hot underline disabled:opacity-50"
        onClick={() => {
          const formData = new FormData();
          formData.set("eventId", props.event.id);
          formData.set("tournamentId", props.tournamentId);
          formData.set("fixtureId", props.fixtureId);
          startTransition(() => formAction(formData));
        }}
      >
        {matchesCopy.form.remove}
      </button>
      <FormFeedback error={state?.ok === false ? describeMatchesError(state.error) : null} />
    </>
  );
}
