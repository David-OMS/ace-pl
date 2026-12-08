"use client";

import { useState, useTransition } from "react";

import { Card } from "@/ui/card";

import { submitPrediction } from "../actions/submit-prediction";
import { predictionCopy } from "../copy";
import type { PollState, PredictionPick } from "../types";
import { PredictionResultBars, type PollColors } from "./prediction-result-bars";
import { PredictionVoteButtons, type PollLabels } from "./prediction-vote-buttons";

type PredictionPollProps = {
  initial: PollState;
  homeName: string;
  awayName: string;
  /** Bar colour per option (team colours); null falls back to the theme colour. */
  colors: PollColors;
  /** "inline" sits under a fixture row; "tile" is centred for the fixtures face-off card. */
  variant?: "card" | "inline" | "tile";
};

export function PredictionPoll({
  initial,
  homeName,
  awayName,
  colors,
  variant = "card",
}: PredictionPollProps): React.JSX.Element {
  const [poll, setPoll] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();
  const labels: PollLabels = { home: homeName, draw: predictionCopy.draw, away: awayName };
  const compact = variant !== "card";

  function vote(pick: PredictionPick): void {
    setFailed(false);
    startTransition(async () => {
      const result = await submitPrediction(poll.fixtureId, pick);
      if (result.ok) setPoll(result.data);
      else setFailed(true);
    });
  }

  // Results only appear once this browser has voted (or voting has closed).
  const body = (
    <>
      {poll.myPick !== null || !poll.open ? (
        <PredictionResultBars poll={poll} labels={labels} colors={colors} compact={compact} />
      ) : (
        <PredictionVoteButtons
          labels={labels}
          colors={colors}
          pending={pending}
          compact={compact}
          tile={variant === "tile"}
          onVote={vote}
        />
      )}
      {failed ? <p className="text-xs text-muted">{predictionCopy.error}</p> : null}
    </>
  );

  if (compact) return <div className="flex flex-col gap-2">{body}</div>;
  return <Card className="flex flex-col gap-3">{body}</Card>;
}
