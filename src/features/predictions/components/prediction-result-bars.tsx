import { crestInkForBackground } from "@/theme/crest-ink";

import { predictionCopy } from "../copy";
import { toPercentages, totalVotes } from "../domain/tally-picks";
import { PREDICTION_PICKS, type PollState, type PredictionPick } from "../types";
import type { PollLabels } from "./prediction-vote-buttons";

export type PollColors = Record<PredictionPick, string | null>;

type PredictionResultBarsProps = {
  poll: PollState;
  labels: PollLabels;
  colors: PollColors;
  compact: boolean;
};

/** One split bar in team colours (draw in grey), with a legend underneath. */
export function PredictionResultBars({
  poll,
  labels,
  colors,
  compact,
}: PredictionResultBarsProps): React.JSX.Element {
  const percent = toPercentages(poll.counts);
  const total = totalVotes(poll.counts);
  return (
    <div className="flex flex-col gap-2">
      <div
        className={`flex overflow-hidden border-2 border-line bg-line-soft ${compact ? "h-7" : "h-9"}`}
      >
        {PREDICTION_PICKS.filter((pick) => percent[pick] > 0).map((pick, index) => (
          <span
            key={pick}
            className={`grid origin-left animate-poll-grow place-items-center overflow-hidden text-xs font-bold whitespace-nowrap ${colors[pick] ? "" : "bg-draw"}`}
            style={{
              width: `${percent[pick]}%`,
              backgroundColor: colors[pick] ?? undefined,
              color: colors[pick] ? crestInkForBackground(colors[pick]) : undefined,
              animationDelay: `${index * 120}ms`,
            }}
          >
            {percent[pick] >= 12 ? `${percent[pick]}%` : ""}
          </span>
        ))}
      </div>
      <ul className="flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-muted">
        {PREDICTION_PICKS.map((pick) => (
          <li key={pick} className={poll.myPick === pick ? "font-bold text-ink" : ""}>
            {poll.myPick === pick ? "✓ " : ""}
            {labels[pick]} {percent[pick]}%
          </li>
        ))}
        <li>
          {predictionCopy.totalVotes(total)}
          {poll.open ? "" : ` · ${predictionCopy.closed}`}
        </li>
      </ul>
    </div>
  );
}
