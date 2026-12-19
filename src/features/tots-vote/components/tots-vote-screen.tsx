import Link from "next/link";

import { totsVoteCopy as copy } from "../copy";
import type { TotsVoteState } from "../types";
import { TotsPicker } from "./tots-picker";
import { ResultPitch } from "./tots-reveal-card";
import { TotsResultsList } from "./tots-results-list";
import { TotsRules } from "./tots-rules";

/** The vote page: the picker for league players, the rules for everyone, results after 25 Dec. */
export function TotsVoteScreen({ state }: { state: TotsVoteState }): React.JSX.Element {
  const revealed = state.phase === "revealed";
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 px-4 py-5">
      <header>
        <p className="text-xs font-bold tracking-[0.15em] uppercase">
          {revealed ? copy.reveal.eyebrow : copy.picker.eyebrow}
        </p>
        <h1 className="font-display text-5xl uppercase">
          {revealed ? copy.reveal.title.join(" ") : copy.picker.title}
        </h1>
      </header>
      {revealed ? <Revealed state={state} /> : <Open state={state} />}
      <TotsRules />
    </div>
  );
}

function Open({ state }: { state: TotsVoteState }): React.JSX.Element {
  const { viewer } = state;
  if (viewer.kind === "player") {
    return <TotsPicker candidates={state.candidates} initial={viewer.ballot} />;
  }
  if (viewer.kind === "guest") {
    return (
      <Link
        href={viewer.signInHref}
        className="flex min-h-13 items-center justify-center border-2 border-line bg-accent font-bold text-on-accent shadow-offset"
      >
        {copy.signIn}
      </Link>
    );
  }
  return <p className="border-2 border-line bg-surface p-4 font-bold">{copy.playersOnly}</p>;
}

function Revealed({ state }: { state: TotsVoteState }): React.JSX.Element {
  if (!state.result) return <p className="font-bold">{copy.reveal.none}</p>;
  return (
    <>
      <p className="font-bold">
        {copy.reveal.formation(state.result.formation, state.result.ballots)}
      </p>
      <ResultPitch result={state.result} />
      <TotsResultsList result={state.result} />
    </>
  );
}
