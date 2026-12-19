import "server-only";

import type { CurrentUser } from "@/features/auth";

import type { WrappedSeason, WrappedViewer } from "../types";
import { loadWrappedData } from "./load-wrapped-data";

export type WrappedForViewer = { season: WrappedSeason; viewer: WrappedViewer };

/** The shared season, with the signed-in person's own card and fantasy season picked out. */
export async function loadWrapped(user: CurrentUser | null): Promise<WrappedForViewer | null> {
  const data = await loadWrappedData();
  if (!data) return null;
  const playerId = user ? data.playerIdByProfile[user.id] : undefined;
  const card = data.season.cards.find((item) => item.playerId === playerId) ?? null;
  const fantasy = user ? (data.fantasyByOwner[user.id] ?? null) : null;
  const season: WrappedSeason = {
    ...data.season,
    fantasy: {
      ...data.season.fantasy,
      top: data.season.fantasy.top.map((row) => ({
        ...row,
        isMine: fantasy !== null && row.teamName === fantasy.teamName,
      })),
    },
  };
  return {
    season,
    viewer: { firstName: card?.name ?? user?.displayName ?? null, card, fantasy },
  };
}
