"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import { FANTASY_FORMATIONS } from "@/config/fantasy";
import type { PlayerPosition } from "@/config/player-positions";
import type { ActionErrorCode } from "@/lib/action-result";

import { submitTotsVote } from "../actions/submit-tots-vote";
import { totsVoteCopy as copy } from "../copy";
import type { TotsBallot, TotsCandidate } from "../types";
import { TotsPickerSheet } from "./tots-picker-sheet";
import { TotsEmptySlot, TotsPitch, TotsPlayerChip } from "./tots-pitch";
import { type TotsActiveSlot, type TotsSlots, useTotsPicks } from "./use-tots-picks";

type TotsPickerProps = {
  candidates: readonly TotsCandidate[];
  initial: TotsBallot | null;
};

/** Choose a formation, tap each spot to fill it, then submit (or update) the ballot. */
export function TotsPicker({ candidates, initial }: TotsPickerProps): React.JSX.Element {
  const picks = useTotsPicks(initial, candidates);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<ActionErrorCode | null>(null);
  const [saved, setSaved] = useState(false);
  const submit = () => {
    const ballot = picks.ballot;
    if (!ballot) return;
    startTransition(async () => {
      const result = await submitTotsVote(ballot);
      setError(result.ok ? null : result.error);
      setSaved(result.ok);
    });
  };

  if (saved) return <Done onEdit={() => setSaved(false)} />;
  return (
    <div className="flex flex-col gap-4">
      <FormationPills value={picks.formation} onChange={picks.setFormation} />
      <SlotPitch slots={picks.slots} candidates={candidates} onTap={picks.setActive} />
      <div className="flex items-center justify-between text-sm font-bold">
        <span>{copy.picker.progress(picks.count)}</span>
        {error ? <span className="text-hot">{errorText(error)}</span> : null}
      </div>
      <button
        type="button"
        disabled={!picks.ballot || pending}
        onClick={submit}
        className="min-h-13 border-2 border-line bg-accent text-base font-bold text-on-accent shadow-offset disabled:bg-surface-alt disabled:text-muted disabled:shadow-none"
      >
        {pending ? copy.picker.saving : initial ? copy.picker.update : copy.picker.submit}
      </button>
      {picks.active ? (
        <TotsPickerSheet
          active={picks.active}
          slots={picks.slots}
          candidates={candidates}
          onChoose={picks.choose}
          onClose={() => picks.setActive(null)}
        />
      ) : null}
    </div>
  );
}

type SlotPitchProps = {
  slots: TotsSlots;
  candidates: readonly TotsCandidate[];
  onTap: (slot: TotsActiveSlot) => void;
};

/** Every pitch spot is a button: a filled spot shows the player, an empty one its position. */
function SlotPitch({ slots, candidates, onTap }: SlotPitchProps): React.JSX.Element {
  const byId = new Map(candidates.map((player) => [player.id, player]));
  const row = (line: PlayerPosition) =>
    slots[line].map((id, index) => {
      const player = id ? byId.get(id) : undefined;
      return (
        <button
          key={`${line}-${index}`}
          type="button"
          aria-label={player ? `${player.name}, ${line}` : copy.picker.empty(line)}
          onClick={() => onTap({ position: line, index })}
        >
          {player ? <TotsPlayerChip player={player} /> : <TotsEmptySlot label={line} />}
        </button>
      );
    });
  return <TotsPitch rows={{ FWD: row("FWD"), MID: row("MID"), DEF: row("DEF"), GK: row("GK") }} />;
}

type FormationPillsProps = {
  value: string;
  onChange: (next: (typeof FANTASY_FORMATIONS)[number]) => void;
};

function FormationPills({ value, onChange }: FormationPillsProps): React.JSX.Element {
  return (
    <div role="group" aria-label={copy.picker.formation} className="grid grid-cols-4 gap-2">
      {FANTASY_FORMATIONS.map((shape) => (
        <button
          key={shape}
          type="button"
          aria-pressed={shape === value}
          onClick={() => onChange(shape)}
          className="min-h-11 border-2 border-line bg-surface font-bold aria-pressed:bg-hero aria-pressed:text-on-hero"
        >
          {shape}
        </button>
      ))}
    </div>
  );
}

function Done({ onEdit }: { onEdit: () => void }): React.JSX.Element {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 border-2 border-line bg-accent p-5 text-on-accent shadow-offset"
    >
      <p className="font-display text-4xl uppercase">{copy.picker.doneTitle}</p>
      <p>{copy.picker.doneBody}</p>
      <Link
        href="/"
        className="flex min-h-12 items-center justify-center border-2 border-line bg-hero font-bold text-on-hero"
      >
        {copy.picker.backHome}
      </Link>
      <button type="button" onClick={onEdit} className="min-h-11 font-bold underline">
        {copy.picker.keepEditing}
      </button>
    </div>
  );
}

function errorText(code: ActionErrorCode): string {
  const errors = copy.picker.errors;
  if (code === "unauthenticated" || code === "forbidden" || code === "conflict")
    return errors[code];
  return errors.fallback;
}
