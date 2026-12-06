"use client";

import { useState, useTransition } from "react";

import { Card } from "@/ui/card";

import { submitPrediction } from "../actions/submit-prediction";
import { predictionCopy } from "../copy";
import { toPercentages, totalVotes } from "../domain/tally-picks";
import { PREDICTION_PICKS, type PollState, type PredictionPick } from "../types";

type PredictionPollProps = {
  initial: PollState;
  homeName: string;
  awayName: string;
};

type Labels = Record<PredictionPick, string>;

export function PredictionPoll({
  initial,
  homeName,
  awayName,
}: PredictionPollProps): React.JSX.Element {
  const [poll, setPoll] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const labels: Labels = { home: homeName, draw: predictionCopy.draw, away: awayName };

  function vote(pick: PredictionPick): void {
    setFailed(false);
    startTransition(async () => {
      const result = await submitPrediction(poll.fixtureId, pick);
      if (result.ok) setPoll(result.data);
      else setFailed(true);
    });
  }

  const showResults = poll.myPick !== null || !poll.open;

  return (
    <Card className="flex flex-col gap-3">
      {showResults ? (
        <ResultBars poll={poll} labels={labels} />
      ) : (
        <VoteButtons labels={labels} pending={pending} onVote={vote} />
      )}
      {failed ? <p className="text-xs text-muted">{predictionCopy.error}</p> : null}
    </Card>
  );
}

type VoteButtonsProps = {
  labels: Labels;
  pending: boolean;
  onVote: (pick: PredictionPick) => void;
};

function VoteButtons({ labels, pending, onVote }: VoteButtonsProps): React.JSX.Element {
  return (
    <>
      <p className="text-sm text-muted">{predictionCopy.prompt}</p>
      <div className="grid grid-cols-3 gap-2">
        {PREDICTION_PICKS.map((pick) => (
          <button
            key={pick}
            type="button"
            disabled={pending}
            onClick={() => onVote(pick)}
            className="rounded-xl border border-line-soft px-2 py-3 text-sm font-bold break-words disabled:opacity-60"
          >
            {labels[pick]}
          </button>
        ))}
      </div>
    </>
  );
}

function ResultBars({ poll, labels }: { poll: PollState; labels: Labels }): React.JSX.Element {
  const percent = toPercentages(poll.counts);
  return (
    <>
      <ul className="flex flex-col gap-3">
        {PREDICTION_PICKS.map((pick) => (
          <li key={pick} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className={poll.myPick === pick ? "font-bold" : "text-muted"}>
                {labels[pick]}
                {poll.myPick === pick ? ` · ${predictionCopy.yourPick}` : ""}
              </span>
              <span className="font-display">{percent[pick]}%</span>
            </div>
            <div className="h-2 rounded-full bg-line-soft">
              <div className="h-2 rounded-full bg-hero" style={{ width: `${percent[pick]}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted">
        {predictionCopy.totalVotes(totalVotes(poll.counts))}
        {poll.open ? "" : ` · ${predictionCopy.closed}`}
      </p>
    </>
  );
}
