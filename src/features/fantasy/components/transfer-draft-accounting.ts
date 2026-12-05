import { sellPrice } from "../domain/sell-price";
import type { FantasyPickView } from "../queries/get-my-fantasy-team";

export function removalRefund(args: {
  previousIds: readonly string[];
  remainingPicks: readonly FantasyPickView[];
  teamPicks: readonly FantasyPickView[];
}): number {
  return args.previousIds
    .filter((id) => !args.remainingPicks.some((pick) => pick.playerId === id))
    .reduce((refund, id) => {
      const outgoing = args.teamPicks.find((pick) => pick.playerId === id);
      return outgoing ? refund + sellPrice(outgoing.price) : refund;
    }, 0);
}

export function purchaseSpent(args: {
  picks: readonly FantasyPickView[];
  purchasePriceById: ReadonlyMap<string, number>;
}): number {
  return args.picks.reduce(
    (sum, pick) => sum + (args.purchasePriceById.get(pick.playerId) ?? pick.purchasePrice),
    0,
  );
}
