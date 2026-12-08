import type { Route } from "next";

import { PredictionPoll, type PollState } from "@/features/predictions";
import { formatKickoffTime } from "@/lib/dates/format-kickoff-time";
import { SoftNavLink } from "@/ui/soft-nav-link";
import { TeamCrest } from "@/ui/team-crest";

import { fanFixturesCopy } from "../copy";
import type { FanFixtureRowData } from "./fan-fixture-row";

type FanMatchCardProps = {
  fixture: FanFixtureRowData;
  href: Route;
  poll: PollState | null;
};

/** Face-off tile: big crests either side of the kickoff, names under them, then the poll. */
export function FanMatchCard({ fixture, href, poll }: FanMatchCardProps): React.JSX.Element {
  return (
    <article className="flex h-full flex-col gap-4 rounded-card border-2 border-line bg-surface p-4 text-center shadow-offset sm:p-5">
      <SoftNavLink href={href} className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
        <FaceOffSide name={fixture.homeTeamName} color={fixture.homeTeamColor} />
        <KickoffStack time={formatKickoffTime(fixture.kickoffTime)} />
        <FaceOffSide name={fixture.awayTeamName} color={fixture.awayTeamColor} />
      </SoftNavLink>
      {poll ? (
        <PredictionPoll
          variant="tile"
          initial={poll}
          homeName={fixture.homeTeamName}
          awayName={fixture.awayTeamName}
          colors={{ home: fixture.homeTeamColor, draw: null, away: fixture.awayTeamColor }}
        />
      ) : null}
      <SoftNavLink
        href={href}
        className="mt-auto border-t-2 border-dashed border-line-soft pt-3 text-xs font-bold tracking-wider uppercase hover:text-muted"
      >
        {fanFixturesCopy.matchDetails}
      </SoftNavLink>
    </article>
  );
}

function FaceOffSide(props: { name: string; color: string }): React.JSX.Element {
  return (
    <span className="flex min-w-0 flex-col items-center gap-2 leading-tight font-bold sm:text-lg">
      <TeamCrest name={props.name} color={props.color} size="xl" />
      <span className="max-w-full [overflow-wrap:anywhere]">{props.name}</span>
    </span>
  );
}

/** "6:30 pm" as a big "6:30" over a small "PM", like a stadium board. */
function KickoffStack({ time }: { time: string }): React.JSX.Element {
  const [clock = time, meridiem = ""] = time.split(" ");
  return (
    <span className="flex flex-col items-center px-1 pt-2 leading-none">
      <span className="font-display text-3xl sm:text-4xl">{clock}</span>
      {meridiem ? (
        <span className="mt-1 text-xs font-bold tracking-wider text-muted uppercase">
          {meridiem}
        </span>
      ) : null}
    </span>
  );
}
