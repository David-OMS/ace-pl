import { FANTASY_SQUAD_SIZE, type FantasyFormation } from "@/config/fantasy";

import { pitchSlotIndex } from "../domain/map-picks-to-pitch-slots";
import { reseatPicksForFormation } from "../domain/reseat-picks-for-formation";
import type { FantasyPickView } from "../queries/get-my-fantasy-team";
import { buildDraftPickView } from "./build-draft-pick-view";

export function applyDraftFormation(args: {
  next: FantasyFormation;
  picks: readonly FantasyPickView[];
  nameById: ReadonlyMap<string, string>;
}): FantasyPickView[] {
  const captainId = args.picks.find((p) => p.isCaptain)?.playerId;
  const viceId = args.picks.find((p) => p.isVice)?.playerId;

  const reseated = reseatPicksForFormation({
    formation: args.next,
    squadSize: FANTASY_SQUAD_SIZE,
    picks: args.picks.map((p) => ({
      playerId: p.playerId,
      position: p.position,
      price: p.price,
      isCaptain: p.isCaptain,
      isVice: p.isVice,
    })),
  });

  const placed = reseated.map((row) => {
    const prior = args.picks.find((pick) => pick.playerId === row.playerId);
    return buildDraftPickView(row, {
      slot: pitchSlotIndex(args.next, row.slotKey),
      name: prior?.name ?? args.nameById.get(row.playerId) ?? "?",
      captainId,
      viceId,
      prior,
    });
  });

  const placedIds = new Set(placed.map((p) => p.playerId));
  const leftovers = args.picks
    .filter((p) => !placedIds.has(p.playerId))
    .map((p, offset) => ({
      ...p,
      isCaptain: false,
      isVice: false,
      isBench: true,
      slot: FANTASY_SQUAD_SIZE + offset,
    }));

  return [...placed, ...leftovers];
}
