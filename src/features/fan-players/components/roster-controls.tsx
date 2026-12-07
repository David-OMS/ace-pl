"use client";

import { PLAYER_POSITIONS, type PlayerPosition } from "@/config/player-positions";
import { SelectField } from "@/ui/select-field";

import { fanPlayersCopy } from "../copy";
import { FAN_PLAYER_SORTS, type FanPlayerSort } from "../domain/sort-fan-players";

const SORT_OPTIONS = FAN_PLAYER_SORTS.map((value) => ({
  value,
  label: fanPlayersCopy.sort[value],
}));

export function SortSelect(props: {
  value: FanPlayerSort;
  onChange: (value: FanPlayerSort) => void;
}): React.JSX.Element {
  return (
    <div className="w-full sm:w-56">
      <SelectField
        label={fanPlayersCopy.sortLabel}
        options={SORT_OPTIONS}
        value={props.value}
        onChange={(value) => {
          const next = FAN_PLAYER_SORTS.find((sort) => sort === value);
          if (next) props.onChange(next);
        }}
      />
    </div>
  );
}

export function PositionTabs(props: {
  value: PlayerPosition | null;
  onChange: (value: PlayerPosition | null) => void;
}): React.JSX.Element {
  const options: { label: string; value: PlayerPosition | null }[] = [
    { label: fanPlayersCopy.allPositions, value: null },
    ...PLAYER_POSITIONS.map((code) => ({ label: fanPlayersCopy.position(code), value: code })),
  ];
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {options.map((option) => {
        const active = option.value === props.value;
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={active}
            onClick={() => props.onChange(option.value)}
            className={`min-h-11 shrink-0 border-2 border-line px-4 font-bold ${
              active
                ? "bg-ink text-canvas"
                : "bg-surface text-ink hover:bg-accent hover:text-on-accent"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
