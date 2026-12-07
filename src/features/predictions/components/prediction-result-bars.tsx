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

export function PredictionResultBars({
  poll,
  labels,
  colors,
  compact,
}: PredictionResultBarsProps): React.JSX.Element {
  const percent = toPercentages(poll.counts);
  return (
    <>
      <ul className={`flex flex-col ${compact ? "gap-1.5" : "gap-3"}`}>
        {PREDICTION_PICKS.map((pick) => (
          <li key={pick} className="flex flex-col gap-1">
            <div
              className={`flex items-center justify-between gap-2 ${compact ? "text-xs" : "text-sm"}`}
            >
              <span className={poll.myPick === pick ? "font-bold" : "text-muted"}>
                {labels[pick]}
                {poll.myPick === pick ? ` · ${predictionCopy.yourPick}` : ""}
              </span>
              <span className="font-display">{percent[pick]}%</span>
            </div>
            <div className={`${compact ? "h-1.5" : "h-2"} rounded-full bg-line-soft`}>
              <div
                className={`h-full origin-left animate-poll-grow rounded-full ${colors[pick] ? "" : "bg-hero"} ${percent[pick] > 0 ? "ring-1 ring-black/25" : ""}`}
                style={{ width: `${percent[pick]}%`, backgroundColor: colors[pick] ?? undefined }}
              />
            </div>
          </li>
        ))}
      </ul>
      <p className={compact ? "text-[11px] text-muted" : "text-xs text-muted"}>
        {predictionCopy.totalVotes(totalVotes(poll.counts))}
        {poll.open ? "" : ` · ${predictionCopy.closed}`}
      </p>
    </>
  );
}
