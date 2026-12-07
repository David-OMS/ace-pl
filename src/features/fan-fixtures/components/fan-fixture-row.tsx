import type { Route } from "next";

import type { FixtureStatus } from "@/config/fixture-status";
import { PredictionPoll, type PollState } from "@/features/predictions";
import { formatKickoffTime } from "@/lib/dates/format-kickoff-time";
import { FixturePairRow } from "@/ui/fixture-pair-row";

import { fanFixturesCopy } from "../copy";
import { isFixtureFinished } from "../domain/is-fixture-finished";
import type { FixtureListScore } from "../queries/load-fan-fixture-scores";

export type FanFixtureRowData = {
  id: string;
  kickoffTime: string;
  status: FixtureStatus;
  homeTeamName: string;
  homeTeamColor: string;
  awayTeamName: string;
  awayTeamColor: string;
};

export type FanFixtureRowProps = {
  fixture: FanFixtureRowData;
  href: Route;
  score: FixtureListScore | null;
  /** Shown under the row: vote buttons, then live results once voted. */
  poll?: PollState | null;
};

export function FanFixtureRow({
  fixture,
  href,
  score,
  poll = null,
}: FanFixtureRowProps): React.JSX.Element {
  return (
    <FixturePairRow
      href={href}
      homeName={fixture.homeTeamName}
      homeColor={fixture.homeTeamColor}
      awayName={fixture.awayTeamName}
      awayColor={fixture.awayTeamColor}
      centre={centreLabel(fixture, score)}
      centreSub={
        fixture.status === "walkover" ? (
          <span className="text-[0.625rem] font-bold tracking-wide text-muted uppercase">
            {fanFixturesCopy.statuses.walkover}
          </span>
        ) : undefined
      }
      below={
        poll ? (
          <PredictionPoll
            variant="inline"
            initial={poll}
            homeName={fixture.homeTeamName}
            awayName={fixture.awayTeamName}
            colors={{ home: fixture.homeTeamColor, draw: null, away: fixture.awayTeamColor }}
          />
        ) : undefined
      }
    />
  );
}

function centreLabel(fixture: FanFixtureRowData, score: FixtureListScore | null): string {
  if (isFixtureFinished(fixture.status) && score) {
    return `${score.homeGoals} – ${score.awayGoals}`;
  }
  if (fixture.status === "postponed") return fanFixturesCopy.statuses.postponed;
  if (fixture.status === "published" || fixture.status === "draft") {
    return formatKickoffTime(fixture.kickoffTime);
  }
  return fanFixturesCopy.statuses[fixture.status];
}
