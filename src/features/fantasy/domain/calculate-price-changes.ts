export type PriceSnapshot = {
  playerId: string;
  price: number;
  /** Managers who transferred this player in during the window. */
  transfersIn: number;
  /** Managers who transferred this player out during the window. */
  transfersOut: number;
};

export type PriceChangeRules = {
  floor: number;
  ceiling: number;
  step: number;
  /** One step up per this many transfers in. */
  inPerRise: number;
  /** One step down per this many transfers out. */
  outPerFall: number;
  maxStepsPerGw: number;
};

export type PriceChange = {
  playerId: string;
  oldPrice: number;
  newPrice: number;
  delta: number;
  transfersIn: number;
  transfersOut: number;
};

function clampPrice(price: number, rules: PriceChangeRules): number {
  const stepped = Math.round(price / rules.step) * rules.step;
  return Math.min(rules.ceiling, Math.max(rules.floor, Number(stepped.toFixed(1))));
}

/** Net steps for one player: rises from transfers in minus falls from transfers out, capped. */
export function priceSteps(
  player: Pick<PriceSnapshot, "transfersIn" | "transfersOut">,
  rules: PriceChangeRules,
): number {
  const rises = Math.floor(player.transfersIn / rules.inPerRise);
  const falls = Math.floor(player.transfersOut / rules.outPerFall);
  const steps = rises - falls;
  return Math.max(-rules.maxStepsPerGw, Math.min(rules.maxStepsPerGw, steps));
}

/** Projected price after applying this window's transfers (no change → same price). */
export function projectPrice(player: PriceSnapshot, rules: PriceChangeRules): number {
  return clampPrice(player.price + priceSteps(player, rules) * rules.step, rules);
}

/** One gameweek evaluation (ACE PL rule: +0.1m per 2 in, −0.1m per 2 out). */
export function calculatePriceChanges(
  players: readonly PriceSnapshot[],
  rules: PriceChangeRules,
): PriceChange[] {
  const out: PriceChange[] = [];
  for (const player of players) {
    const newPrice = projectPrice(player, rules);
    if (newPrice === player.price) continue;
    out.push({
      playerId: player.playerId,
      oldPrice: player.price,
      newPrice,
      delta: Number((newPrice - player.price).toFixed(1)),
      transfersIn: player.transfersIn,
      transfersOut: player.transfersOut,
    });
  }
  return out;
}
