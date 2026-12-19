"use client";

import { useState } from "react";

import type { FantasyFormation } from "@/config/fantasy";
import type { PlayerPosition } from "@/config/player-positions";

import { formationSlots, TOTS_LINES } from "../domain/formation-slots";
import type { TotsBallot, TotsCandidate } from "../types";

export type TotsSlots = Record<PlayerPosition, (string | null)[]>;
export type TotsActiveSlot = { position: PlayerPosition; index: number };

const DEFAULT_FORMATION: FantasyFormation = "2-2-2";

/** Resize every line to the formation, keeping picks that still fit. */
function fitSlots(formation: FantasyFormation, previous: TotsSlots | null): TotsSlots {
  const counts = formationSlots(formation);
  const fit = (line: PlayerPosition) =>
    Array.from({ length: counts[line] }, (_, index) => previous?.[line][index] ?? null);
  return { GK: fit("GK"), DEF: fit("DEF"), MID: fit("MID"), FWD: fit("FWD") };
}

function slotsFromBallot(ballot: TotsBallot, candidates: readonly TotsCandidate[]): TotsSlots {
  const positionOf = new Map(candidates.map((player) => [player.id, player.position]));
  const filled: TotsSlots = { GK: [], DEF: [], MID: [], FWD: [] };
  for (const id of ballot.playerIds) {
    const position = positionOf.get(id);
    if (position) filled[position].push(id);
  }
  return fitSlots(ballot.formation, filled);
}

/** Formation + one slot per pitch spot; a ballot once all 7 are filled. */
export function useTotsPicks(initial: TotsBallot | null, candidates: readonly TotsCandidate[]) {
  const [formation, setFormationState] = useState(initial?.formation ?? DEFAULT_FORMATION);
  const [slots, setSlots] = useState(() =>
    initial ? slotsFromBallot(initial, candidates) : fitSlots(DEFAULT_FORMATION, null),
  );
  const [active, setActive] = useState<TotsActiveSlot | null>(null);

  const setFormation = (next: FantasyFormation) => {
    setFormationState(next);
    setSlots((current) => fitSlots(next, current));
  };
  const choose = (playerId: string) => {
    if (!active) return;
    setSlots((current) => {
      const line = current[active.position].map((id) => (id === playerId ? null : id));
      line[active.index] = playerId;
      return { ...current, [active.position]: line };
    });
    setActive(null);
  };

  const ids = TOTS_LINES.flatMap((line) => slots[line]).filter((id): id is string => id !== null);
  const ballot: TotsBallot | null =
    ids.length === slots.GK.length + slots.DEF.length + slots.MID.length + slots.FWD.length
      ? { formation, playerIds: ids }
      : null;
  return { formation, setFormation, slots, active, setActive, choose, count: ids.length, ballot };
}
