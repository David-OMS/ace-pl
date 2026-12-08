import { crestInkForBackground } from "@/theme/crest-ink";

import { predictionCopy } from "../copy";
import { PREDICTION_PICKS, type PredictionPick } from "../types";
import type { PollColors } from "./prediction-result-bars";

export type PollLabels = Record<PredictionPick, string>;

type PredictionVoteButtonsProps = {
  labels: PollLabels;
  /** Team colours fill the home/away buttons; draw stays neutral. */
  colors: PollColors;
  pending: boolean;
  compact: boolean;
  /** Centred small-caps prompt and a narrow Draw button between the teams. */
  tile?: boolean;
  onVote: (pick: PredictionPick) => void;
};

export function PredictionVoteButtons({
  labels,
  colors,
  pending,
  compact,
  tile = false,
  onVote,
}: PredictionVoteButtonsProps): React.JSX.Element {
  const size = compact ? "min-h-11 px-2 py-2 text-sm" : "min-h-12 px-2 py-3 text-base";
  const prompt = tile
    ? "text-xs font-bold tracking-wider text-muted uppercase"
    : compact
      ? "text-sm text-muted"
      : "text-base text-muted";
  return (
    <>
      <p className={prompt}>{predictionCopy.prompt}</p>
      <div className={tile ? "grid grid-cols-[1fr_auto_1fr] gap-2" : "grid grid-cols-3 gap-2"}>
        {PREDICTION_PICKS.map((pick) => {
          const fill = pick === "draw" ? null : colors[pick];
          return (
            <button
              key={pick}
              type="button"
              disabled={pending}
              onClick={() => onVote(pick)}
              className={`rounded-card border-2 border-line font-bold break-words transition-transform active:scale-95 disabled:opacity-60 ${fill ? "" : "bg-surface"} ${size}`}
              style={
                fill ? { backgroundColor: fill, color: crestInkForBackground(fill) } : undefined
              }
            >
              {labels[pick]}
            </button>
          );
        })}
      </div>
    </>
  );
}
