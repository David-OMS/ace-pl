import type { PlayerPosition } from "@/config/player-positions";
import { WrappedPhoto } from "@/features/wrapped";

import { TOTS_LINES } from "../domain/formation-slots";
import type { TotsCandidate } from "../types";

const STRIPES =
  "bg-[repeating-linear-gradient(180deg,var(--color-pitch)_0_40px,var(--color-pitch-alt)_40px_80px)]";

/** Striped pitch with one row per line, forwards on top. */
export function TotsPitch({
  rows,
}: {
  rows: Record<PlayerPosition, React.ReactNode[]>;
}): React.JSX.Element {
  return (
    <div
      className={`flex flex-col gap-3 border-2 border-on-hero px-2 py-4 text-on-hero ${STRIPES}`}
    >
      {TOTS_LINES.map((line) => (
        <div key={line} className="flex justify-evenly">
          {rows[line]}
        </div>
      ))}
    </div>
  );
}

type PlayerChipProps = {
  player: TotsCandidate;
  /** Small label under the name, e.g. a vote share. */
  badge?: string;
};

export function TotsPlayerChip({ player, badge }: PlayerChipProps): React.JSX.Element {
  return (
    <div className="flex w-[4.75rem] flex-col items-center">
      <WrappedPhoto
        name={player.name}
        photoUrl={player.photoUrl}
        teamColor={player.teamColor}
        className="size-12"
      />
      <span className="mt-1 max-w-full truncate bg-hero px-1.5 text-xs font-bold text-on-hero">
        {player.name}
      </span>
      {badge ? (
        <span className="bg-accent px-1.5 text-[11px] font-bold text-on-accent">{badge}</span>
      ) : null}
    </div>
  );
}

export function TotsEmptySlot({ label }: { label: string }): React.JSX.Element {
  const keeper = label === "GK";
  return (
    <span
      className={`flex size-12 items-center justify-center border-2 border-dashed text-sm font-bold ${keeper ? "border-accent text-accent" : "border-on-hero"}`}
    >
      {label}
    </span>
  );
}

/** Players grouped into pitch lines, keeping ballot order inside each line. */
export function groupByLine<T extends { position: PlayerPosition }>(
  players: readonly T[],
): Record<PlayerPosition, T[]> {
  return {
    FWD: players.filter((player) => player.position === "FWD"),
    MID: players.filter((player) => player.position === "MID"),
    DEF: players.filter((player) => player.position === "DEF"),
    GK: players.filter((player) => player.position === "GK"),
  };
}
