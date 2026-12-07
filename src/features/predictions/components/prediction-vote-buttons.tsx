import { predictionCopy } from "../copy";
import { PREDICTION_PICKS, type PredictionPick } from "../types";

export type PollLabels = Record<PredictionPick, string>;

type PredictionVoteButtonsProps = {
  labels: PollLabels;
  pending: boolean;
  compact: boolean;
  onVote: (pick: PredictionPick) => void;
};

export function PredictionVoteButtons({
  labels,
  pending,
  compact,
  onVote,
}: PredictionVoteButtonsProps): React.JSX.Element {
  const size = compact ? "px-1 py-1.5 text-xs" : "px-2 py-3 text-sm";
  return (
    <>
      <p className={compact ? "text-[11px] text-muted" : "text-sm text-muted"}>
        {predictionCopy.prompt}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {PREDICTION_PICKS.map((pick) => (
          <button
            key={pick}
            type="button"
            disabled={pending}
            onClick={() => onVote(pick)}
            className={`rounded-xl border border-line-soft font-bold break-words transition-transform active:scale-95 disabled:opacity-60 ${size}`}
          >
            {labels[pick]}
          </button>
        ))}
      </div>
    </>
  );
}
