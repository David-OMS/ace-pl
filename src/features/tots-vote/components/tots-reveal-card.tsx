import Link from "next/link";

import { totsVoteCopy as copy } from "../copy";
import { countHits } from "../domain/tally-tots";
import { TOTS_VOTE_PATH } from "../routes";
import type { TotsResult, TotsVoteState } from "../types";
import { groupByLine, TotsPitch, TotsPlayerChip } from "./tots-pitch";
import { TotsSectionFrame } from "./tots-section-frame";

/** Christmas Day: the Players' Team of the Season with each player's share of the vote. */
export function TotsRevealCard({ state }: { state: TotsVoteState }): React.JSX.Element {
  const { result, viewer } = state;
  const ballot = viewer.kind === "player" ? viewer.ballot : null;
  return (
    <TotsSectionFrame
      tone="hot"
      eyebrow={copy.reveal.eyebrow}
      chip={null}
      title={copy.reveal.title}
      pitch={result ? <ResultPitch result={result} /> : null}
    >
      {result ? (
        <>
          <p className="text-[15px] font-bold">
            {copy.reveal.formation(result.formation, result.ballots)}
          </p>
          {ballot ? (
            <p className="border-2 border-line bg-surface px-3 py-2 text-sm font-bold text-ink">
              {copy.reveal.hits(countHits(ballot, result))}
            </p>
          ) : null}
          <Link
            href={TOTS_VOTE_PATH}
            className="flex min-h-12 items-center justify-center gap-2 border-2 border-line bg-hero text-base font-bold text-on-hero"
          >
            {copy.reveal.seeAll}
            <span aria-hidden="true">→</span>
          </Link>
        </>
      ) : (
        <p>{copy.reveal.none}</p>
      )}
    </TotsSectionFrame>
  );
}

export function ResultPitch({ result }: { result: TotsResult }): React.JSX.Element {
  const lines = groupByLine(result.winners);
  const chip = (player: TotsResult["winners"][number]) => (
    <TotsPlayerChip key={player.id} player={player} badge={copy.share(player.share)} />
  );
  return (
    <TotsPitch
      rows={{
        FWD: lines.FWD.map(chip),
        MID: lines.MID.map(chip),
        DEF: lines.DEF.map(chip),
        GK: lines.GK.map(chip),
      }}
    />
  );
}
