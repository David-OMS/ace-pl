export const PREDICTION_PICKS = ["home", "draw", "away"] as const;

export type PredictionPick = (typeof PREDICTION_PICKS)[number];
export type PredictionCounts = Record<PredictionPick, number>;

export type PollState = {
  fixtureId: string;
  open: boolean;
  counts: PredictionCounts;
  myPick: PredictionPick | null;
};
