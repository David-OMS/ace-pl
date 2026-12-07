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
    <div className="grid grid-cols-3 gap-2 text-center">
      <ScoreCell value={average} label={fantasyCopy.averagePoints} />
      <ScoreCell value={points} label={fantasyCopy.gameweekPoints} emphasize />
      {highestHref && highest !== null ? (
        <SoftNavLink
          href={highestHref}
          className="rounded-lg active:opacity-70"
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
    <div className="flex flex-col items-center gap-0.5">
      <p className={args.emphasize ? "font-display text-4xl" : "font-display text-2xl"}>
        {display}
      </p>
      <p className="text-[10px] font-bold tracking-wide text-muted uppercase">
        {args.label}
        {args.linked ? " ›" : ""}
      </p>
    </div>
  );
}
