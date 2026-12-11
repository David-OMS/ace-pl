"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { FormFeedback } from "@/ui/form-feedback";
import { SelectField } from "@/ui/select-field";

import { setGoalAssist } from "../actions/set-goal-assist";
import { describeMatchesError, matchesCopy } from "../copy";
import type { MatchEventRow } from "../queries/get-match-entry";
import type { EventPlayerOption } from "./event-fields";

type GoalAssistSelectProps = {
  tournamentId: string;
  fixtureId: string;
  event: MatchEventRow;
  players: readonly EventPlayerOption[];
};

/** Assist picker on a saved goal: teammates of the scorer, or none. Saves on change. */
export function GoalAssistSelect(props: GoalAssistSelectProps): React.JSX.Element {
  const router = useRouter();
  const [value, setValue] = useState(props.event.assistPlayerId ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const scorerTeam = props.players.find((p) => p.id === props.event.playerId)?.teamId;
  const options = [
    { value: "", label: matchesCopy.form.assistNone },
    ...props.players
      .filter((p) => p.teamId === scorerTeam && p.id !== props.event.playerId)
      .map((p) => ({ value: p.id, label: p.name })),
  ];

  function save(next: string): void {
    const previous = value;
    setValue(next);
    setError(null);
    startTransition(async () => {
      const result = await setGoalAssist({
        eventId: props.event.id,
        tournamentId: props.tournamentId,
        fixtureId: props.fixtureId,
        assistPlayerId: next,
      });
      if (result?.ok) router.refresh();
      else {
        setValue(previous);
        setError(describeMatchesError(result?.ok === false ? result.error : "save_failed"));
      }
    });
  }

  return (
    <div className={`flex flex-col gap-1 ${isPending ? "opacity-60" : ""}`}>
      <SelectField
        label={matchesCopy.form.assist}
        options={options}
        value={value}
        onChange={save}
        disabled={isPending}
      />
      <FormFeedback error={error} />
    </div>
  );
}
