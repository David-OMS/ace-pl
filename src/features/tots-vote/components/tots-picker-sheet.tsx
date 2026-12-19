"use client";

import { useEffect } from "react";

import { WrappedPhoto } from "@/features/wrapped";

import { totsVoteCopy as copy } from "../copy";
import type { TotsCandidate } from "../types";
import type { TotsActiveSlot, TotsSlots } from "./use-tots-picks";

type TotsPickerSheetProps = {
  active: TotsActiveSlot;
  slots: TotsSlots;
  candidates: readonly TotsCandidate[];
  onChoose: (playerId: string) => void;
  onClose: () => void;
};

/** Bottom sheet listing everyone in the tapped spot's position (never yourself). */
export function TotsPickerSheet({
  active,
  slots,
  candidates,
  onChoose,
  onClose,
}: TotsPickerSheetProps): React.JSX.Element {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const line = slots[active.position];
  const options = candidates.filter((player) => player.position === active.position);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/60" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="tots-sheet-title"
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[75vh] w-full max-w-xl flex-col border-2 border-line bg-canvas text-ink"
      >
        <div className="flex items-center justify-between border-b-2 border-line px-4 py-3">
          <h2 id="tots-sheet-title" className="font-display text-2xl uppercase">
            {copy.picker.sheetTitle(active.position)}
          </h2>
          <button type="button" onClick={onClose} className="min-h-11 px-2 font-bold">
            {copy.picker.close}
          </button>
        </div>
        <ul className="overflow-y-auto">
          {options.map((player) => (
            <SheetRow
              key={player.id}
              player={player}
              at={line.indexOf(player.id)}
              activeIndex={active.index}
              onChoose={onChoose}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}

type SheetRowProps = {
  player: TotsCandidate;
  /** Where this player already sits in the line, or -1. */
  at: number;
  activeIndex: number;
  onChoose: (playerId: string) => void;
};

function SheetRow({ player, at, activeIndex, onChoose }: SheetRowProps): React.JSX.Element {
  const here = at === activeIndex;
  const label = here ? copy.picker.picked : at >= 0 ? copy.picker.moveHere : copy.picker.pick;
  return (
    <li className="flex items-center gap-3 border-b border-line-soft px-4 py-2">
      <WrappedPhoto
        name={player.name}
        photoUrl={player.photoUrl}
        teamColor={player.teamColor}
        className="size-11"
      />
      <span className="flex flex-1 flex-col">
        <span className="font-bold">{player.name}</span>
        <span className="text-sm text-muted">{player.teamName}</span>
      </span>
      <button
        type="button"
        disabled={here}
        onClick={() => onChoose(player.id)}
        className="min-h-11 min-w-24 border-2 border-line bg-accent px-3 text-sm font-bold text-on-accent disabled:bg-surface disabled:text-muted"
      >
        {label}
      </button>
    </li>
  );
}
