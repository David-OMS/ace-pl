import type { FixtureGameDayHeading } from "@/features/fixtures";

import { fanFixturesCopy } from "../copy";

type FanFixtureDayChipsProps = {
  gameDays: readonly FixtureGameDayHeading[];
  selectedId: string | null;
  onSelect: (dayId: string) => void;
};

export function FanFixtureDayChips({
  gameDays,
  selectedId,
  onSelect,
}: FanFixtureDayChipsProps): React.JSX.Element | null {
  if (gameDays.length === 0) return null;

  return (
    <div className="flex gap-2 overflow-x-auto px-1 pb-1">
      {gameDays.map((day) => {
        const active = day.id === selectedId;
        return (
          <button
            key={day.id}
            type="button"
            onClick={() => onSelect(day.id)}
            className={`min-h-11 shrink-0 border-2 border-line px-4 text-xs font-extrabold tracking-wide whitespace-nowrap uppercase ${
              active
                ? "bg-ink text-canvas"
                : "bg-surface text-ink hover:bg-accent hover:text-on-accent"
            }`}
          >
            {fanFixturesCopy.gameDayChip(day.gameweek, day.label)}
          </button>
        );
      })}
    </div>
  );
}
