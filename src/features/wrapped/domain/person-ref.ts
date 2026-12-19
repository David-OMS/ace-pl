import type { WrappedPersonRef, WrappedPlayer } from "../types";

export function toPersonRef(player: WrappedPlayer): WrappedPersonRef {
  return {
    playerId: player.id,
    name: player.name,
    teamName: player.teamName,
    teamColor: player.teamColor,
    photoUrl: player.photoUrl,
  };
}

/** Highest first; ties keep a stable alphabetical order. */
export function byDescending<T extends { name: string }>(
  value: (item: T) => number,
): (a: T, b: T) => number {
  return (a, b) => value(b) - value(a) || a.name.localeCompare(b.name);
}
