import type { Route } from "next";

export const WRAPPED_PATH = "/wrapped" as Route;

/** Start the story after the intro (the takeover already showed it). */
export const WRAPPED_FROM_GATE_PATH = "/wrapped?from=start" as Route;

export function wrappedImagePath(playerId: string): string {
  return `/api/wrapped/players/${playerId}/image`;
}
