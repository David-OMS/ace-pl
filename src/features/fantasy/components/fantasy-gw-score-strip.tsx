import type { Route } from "next";

import { SoftNavLink } from "@/ui/soft-nav-link";

import { fantasyCopy } from "../copy";

type FantasyGwScoreStripProps = {
  average: number | null;
  points: number | null;
  highest: number | null;
  /** Squad page of the manager who scored `highest`, when known. */
  highestHref: Route | null;
};

export function FantasyGwScoreStrip({
  average,
  points,
  highest,
  highestHref,
}: FantasyGwScoreStripProps): React.JSX.Element {
  const highestCell = <ScoreCell value={highest} label={fantasyCopy.highestPoints} linked />;
  return (
    <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
      <ScoreCell value={average} label={fantasyCopy.averagePoints} />
      <ScoreCell value={points} label={fantasyCopy.gameweekPoints} emphasize />
      {highestHref && highest !== null ? (
        <SoftNavLink
          href={highestHref}
          className="block h-full border-2 border-line bg-surface shadow-[4px_4px_0_var(--ace-hot)] transition-transform active:translate-0.5"
          aria-label={fantasyCopy.viewHighestSquad}
        >
          {highestCell}
        </SoftNavLink>
      ) : (
        <ScoreCell value={highest} label={fantasyCopy.highestPoints} />
      )}
    </div>
  );
}

function ScoreCell(args: {
  value: number | null;
  label: string;
  emphasize?: boolean;
  linked?: boolean;
}): React.JSX.Element {
  const display = args.value === null ? "—" : String(args.value);
  return (
    <div
      className={`flex h-full flex-col items-center justify-center gap-0.5 px-1 py-2.5 ${
        args.linked ? "" : "border-2 border-line"
      } ${args.emphasize ? "bg-accent text-on-accent" : args.linked ? "" : "bg-surface"}`}
    >
      <p className={`font-display leading-none ${args.emphasize ? "text-5xl" : "text-3xl"}`}>
        {display}
      </p>
      <p
        className={`text-[0.6875rem] font-bold tracking-wide uppercase ${args.emphasize ? "" : "text-muted"}`}
      >
        {args.label}
        {args.linked ? " ›" : ""}
      </p>
    </div>
  );
}
