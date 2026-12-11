import type { FantasyPickView } from "../queries/get-my-fantasy-team";

export type DraftPickRow = {
  playerId: string;
  position: FantasyPickView["position"];
  price: number;
  isBench: boolean;
  slotKey: string;
};

export type DraftPickContext = {
  slot: number;
  name: string;
  captainId: string | undefined;
  viceId: string | undefined;
  prior: FantasyPickView | undefined;
};

// eslint-disable-next-line complexity -- six direct fallbacks are clearer together
function priorPickValue(prior: FantasyPickView | undefined, row: DraftPickRow) {
  return {
    photoUrl: prior?.photoUrl ?? null,
    rank: prior?.rank ?? ("C" as const),
    purchasePrice: prior?.purchasePrice ?? row.price,
    clubTeamId: prior?.clubTeamId ?? null,
    clubName: prior?.clubName ?? null,
    clubColor: prior?.clubColor ?? null,
  };
}

export function buildDraftPickView(row: DraftPickRow, context: DraftPickContext): FantasyPickView {
  const priorValues = priorPickValue(context.prior, row);
  const isStarter = !row.isBench;
  return {
    playerId: row.playerId,
    name: context.name,
    position: row.position,
    ...priorValues,
    price: row.price,
    slot: context.slot,
    isBench: row.isBench,
    isCaptain: isStarter && row.playerId === context.captainId,
    isVice: isStarter && row.playerId === context.viceId,
  };
}
