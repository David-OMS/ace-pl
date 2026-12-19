import Link from "next/link";

import { totsVoteCopy as copy } from "../copy";
import { TOTS_VOTE_PATH } from "../routes";
import type { TotsBallot, TotsCandidate, TotsVoteState } from "../types";
import { groupByLine, TotsPitch, TotsPlayerChip } from "./tots-pitch";
import { TotsSectionFrame } from "./tots-section-frame";

type TotsVotedCardProps = {
  state: TotsVoteState;
  ballot: TotsBallot;
  name: string;
  nowMs: number;
};

/** Home after voting: your 7 on the pitch and a way back in to change them. */
export function TotsVotedCard({
  state,
  ballot,
  name,
  nowMs,
}: TotsVotedCardProps): React.JSX.Element {
  const byId = new Map(state.candidates.map((player) => [player.id, player]));
  const picks = ballot.playerIds.flatMap((id): TotsCandidate[] => {
    const player = byId.get(id);
    return player ? [player] : [];
  });
  const lines = groupByLine(picks);
  const rows = {
    FWD: lines.FWD.map((player) => <TotsPlayerChip key={player.id} player={player} />),
    MID: lines.MID.map((player) => <TotsPlayerChip key={player.id} player={player} />),
    DEF: lines.DEF.map((player) => <TotsPlayerChip key={player.id} player={player} />),
    GK: lines.GK.map((player) => <TotsPlayerChip key={player.id} player={player} />),
  };
  return (
    <TotsSectionFrame
      tone="hero"
      eyebrow={copy.voted.eyebrow}
      chip={copy.voted.chip}
      title={[copy.voted.title(name), ballot.formation]}
      pitch={<TotsPitch rows={rows} />}
    >
      <p className="text-[15px] text-on-hero/80">
        {copy.voted.timeLeft(formatLeft(state.closesAtMs - nowMs))}
      </p>
      <Link
        href={TOTS_VOTE_PATH}
        className="flex min-h-12 items-center justify-center border-2 border-on-hero text-base font-bold"
      >
        {copy.voted.change}
      </Link>
    </TotsSectionFrame>
  );
}

function formatLeft(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  return `${days}d ${hours}h ${minutes % 60}m`;
}
