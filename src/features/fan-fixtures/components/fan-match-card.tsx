import type { Route } from "next";

import { PredictionPoll, type PollState } from "@/features/predictions";
import { formatKickoffTime } from "@/lib/dates/format-kickoff-time";
import { crestInkForBackground } from "@/theme/crest-ink";
import { SoftNavLink } from "@/ui/soft-nav-link";
import { TeamCrest } from "@/ui/team-crest";

import type { FanFixtureRowData } from "./fan-fixture-row";

type FanMatchCardProps = {
  fixture: FanFixtureRowData;
  href: Route;
  poll: PollState | null;
};

/** Upcoming match as a kit-coloured card: each half in the club colour, kickoff in the middle. */
export function FanMatchCard({ fixture, href, poll }: FanMatchCardProps): React.JSX.Element {
  return (
    <article className="overflow-hidden rounded-card border-2 border-line bg-surface shadow-offset">
      <SoftNavLink
        href={href}
        className="grid min-h-20 grid-cols-[1fr_auto_1fr] items-stretch sm:min-h-24"
      >
        <KitSide name={fixture.homeTeamName} color={fixture.homeTeamColor} />
        <KickoffStack time={formatKickoffTime(fixture.kickoffTime)} />
        <KitSide name={fixture.awayTeamName} color={fixture.awayTeamColor} away />
      </SoftNavLink>
      {poll ? (
        <div className="border-t-2 border-line p-3 sm:p-4">
          <PredictionPoll
            variant="inline"
            initial={poll}
            homeName={fixture.homeTeamName}
            awayName={fixture.awayTeamName}
            colors={{ home: fixture.homeTeamColor, draw: null, away: fixture.awayTeamColor }}
          />
        </div>
      ) : null}
    </article>
  );
}

function KitSide(props: { name: string; color: string; away?: boolean }): React.JSX.Element {
  return (
    <span
      className={`flex min-w-0 items-center gap-3 p-3 font-bold sm:p-4 sm:text-lg ${props.away ? "flex-row-reverse text-right" : ""}`}
      style={{ backgroundColor: props.color, color: crestInkForBackground(props.color) }}
    >
      <TeamCrest name={props.name} color={props.color} size="lg" />
      <span className="min-w-0 leading-tight [overflow-wrap:anywhere]">{props.name}</span>
    </span>
  );
}

/** "6:30 pm" as a big "6:30" over a small "PM", like a stadium board. */
function KickoffStack({ time }: { time: string }): React.JSX.Element {
  const [clock = time, meridiem = ""] = time.split(" ");
  return (
    <span className="flex flex-col items-center justify-center border-x-2 border-line bg-surface px-4 text-center sm:px-6">
      <span className="font-display text-2xl leading-none sm:text-3xl">{clock}</span>
      {meridiem ? (
        <span className="mt-1 text-xs font-bold text-muted uppercase">{meridiem}</span>
      ) : null}
    </span>
  );
}
