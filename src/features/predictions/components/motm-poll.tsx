"use client";

import { useState, useTransition } from "react";

import { Card } from "@/ui/card";
import { TeamCrest } from "@/ui/team-crest";

import { submitMotmVote } from "../actions/submit-motm-vote";
import { predictionCopy } from "../copy";
import type { MotmPollState } from "../queries/load-motm-poll";

export type MotmCandidate = { playerId: string; name: string; position: string };
export type MotmSide = { teamName: string; teamColor: string; players: MotmCandidate[] };

type MotmPollProps = { initial: MotmPollState; sides: [MotmSide, MotmSide] };

/** Fans' player of the match: tap a player, then see the ranking. */
export function MotmPoll({ initial, sides }: MotmPollProps): React.JSX.Element {
  const [poll, setPoll] = useState(initial);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function vote(playerId: string): void {
    setFailed(false);
    startTransition(async () => {
      const result = await submitMotmVote(poll.fixtureId, playerId);
      if (result.ok) setPoll(result.data);
      else setFailed(true);
    });
  }

  const showResults = poll.myPick !== null || !poll.open;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 font-display text-lg uppercase">{predictionCopy.motmTitle}</h2>
      <Card className="flex flex-col gap-3">
        <div aria-live="polite" aria-busy={pending} className="flex flex-col gap-3">
          {showResults ? (
            <MotmResults poll={poll} sides={sides} />
          ) : (
            <>
              <p className="text-sm text-muted">{predictionCopy.motmPrompt}</p>
              <div className="grid grid-cols-2 gap-3">
                {sides.map((side) => (
                  <SideButtons key={side.teamName} side={side} pending={pending} onVote={vote} />
                ))}
              </div>
            </>
          )}
          {failed ? (
            <p role="alert" className="text-xs text-muted">
              {predictionCopy.error}
            </p>
          ) : null}
        </div>
      </Card>
    </section>
  );
}

function SideButtons(args: {
  side: MotmSide;
  pending: boolean;
  onVote: (playerId: string) => void;
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="flex items-center gap-1.5 text-xs font-bold">
        <TeamCrest name={args.side.teamName} color={args.side.teamColor} />
        <span className="truncate">{args.side.teamName}</span>
      </p>
      {args.side.players.map((player) => (
        <button
          key={player.playerId}
          type="button"
          disabled={args.pending}
          onClick={() => args.onVote(player.playerId)}
          className="flex min-h-11 items-center justify-between gap-2 border-2 border-line px-2 text-left text-sm font-bold active:bg-accent active:text-on-accent disabled:opacity-60"
        >
          <span className="truncate">{player.name}</span>
          <span className="text-[0.6875rem] text-muted">{player.position}</span>
        </button>
      ))}
    </div>
  );
}

const RESULTS_SHOWN = 5;

function MotmResults({ poll, sides }: { poll: MotmPollState; sides: [MotmSide, MotmSide] }) {
  const lookup = new Map(
    sides.flatMap((side) => side.players.map((player) => [player.playerId, { player, side }])),
  );
  const top = poll.tally.filter((row) => row.votes > 0).slice(0, RESULTS_SHOWN);
  return (
    <>
      <ol className="flex flex-col gap-2.5">
        {top.map((row, index) => {
          const found = lookup.get(row.playerId);
          const percent = poll.total > 0 ? Math.round((row.votes / poll.total) * 100) : 0;
          return (
            <li key={row.playerId} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className={row.playerId === poll.myPick ? "font-bold" : ""}>
                  {index === 0 ? "★ " : ""}
                  {found?.player.name ?? "?"}
                  {row.playerId === poll.myPick ? ` · ${predictionCopy.yourPick}` : ""}
                </span>
                <span className="font-display">{percent}%</span>
              </div>
              <div className="h-2 bg-line-soft">
                <div
                  className="h-full origin-left animate-poll-grow ring-1 ring-black/25"
                  style={{ width: `${percent}%`, backgroundColor: found?.side.teamColor }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-muted">
        {predictionCopy.totalVotes(poll.total)}
        {poll.open ? "" : ` · ${predictionCopy.closed}`}
      </p>
    </>
  );
}
