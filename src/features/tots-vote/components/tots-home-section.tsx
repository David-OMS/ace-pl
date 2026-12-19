import Link from "next/link";

import { DeadlineCountdown } from "@/features/home";

import { totsVoteCopy as copy } from "../copy";
import { formationSlots, TOTS_LINES } from "../domain/formation-slots";
import { TOTS_VOTE_PATH } from "../routes";
import type { TotsVoteState } from "../types";
import { TotsEmptySlot, TotsPitch } from "./tots-pitch";
import { TotsRevealCard } from "./tots-reveal-card";
import { TotsSectionFrame } from "./tots-section-frame";
import { TotsVotedCard } from "./tots-voted-card";

type TotsHomeSectionProps = { state: TotsVoteState; nowMs: number };

/** Vote while it's open, your ballot once you've voted, the team after 25 Dec. */
export function TotsHomeSection({ state, nowMs }: TotsHomeSectionProps): React.JSX.Element {
  if (state.phase === "revealed") return <TotsRevealCard state={state} />;
  const { viewer } = state;
  if (viewer.kind === "player" && viewer.ballot) {
    return (
      <TotsVotedCard state={state} ballot={viewer.ballot} name={viewer.firstName} nowMs={nowMs} />
    );
  }
  return (
    <TotsSectionFrame
      tone="hero"
      eyebrow={copy.eyebrowOpen}
      chip={copy.closesChip}
      title={copy.title}
      pitch={<EmptyPitch />}
    >
      <p className="text-[15px] leading-snug text-on-hero/80">{copy.intro}</p>
      <DeadlineCountdown
        deadlineMs={state.closesAtMs}
        initialNowMs={nowMs}
        ariaLabel={copy.countdownAria}
      />
      <OpenAction state={state} />
    </TotsSectionFrame>
  );
}

function OpenAction({ state }: { state: TotsVoteState }): React.JSX.Element {
  const { viewer } = state;
  if (viewer.kind === "fan") {
    return <p className="border-2 border-on-hero/40 p-3 text-sm">{copy.playersOnly}</p>;
  }
  const href = viewer.kind === "guest" ? viewer.signInHref : TOTS_VOTE_PATH;
  return (
    <div className="flex flex-col gap-2">
      <Link
        href={href}
        className="flex min-h-13 items-center justify-center gap-2 border-2 border-accent bg-accent text-base font-bold text-on-accent"
      >
        {viewer.kind === "guest" ? copy.signIn : copy.cta}
        <span aria-hidden="true">→</span>
      </Link>
      <p className="text-center text-[13px] text-on-hero/70">{copy.footnote}</p>
    </div>
  );
}

function EmptyPitch(): React.JSX.Element {
  const slots = formationSlots("2-2-2");
  const rows = Object.fromEntries(
    TOTS_LINES.map((line) => [
      line,
      Array.from({ length: slots[line] }, (_, index) => <TotsEmptySlot key={index} label={line} />),
    ]),
  ) as Record<(typeof TOTS_LINES)[number], React.ReactNode[]>;
  return (
    <div aria-hidden="true">
      <TotsPitch rows={rows} />
    </div>
  );
}
