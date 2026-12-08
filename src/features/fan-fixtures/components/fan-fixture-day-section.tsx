import type { Route } from "next";

import { fanFixturePath } from "@/features/fan";
import type { PollState } from "@/features/predictions";
import { Card } from "@/ui/card";

import { fanFixturesCopy } from "../copy";
import {
  selectedDayHasOpenFixtures,
  type FanFixtureGameDayGroup,
} from "../domain/partition-fan-fixture-board";
import type { FixtureListScore } from "../queries/load-fan-fixture-scores";
import { FanFixtureRow, type FanFixtureRowData, type FanFixtureRowProps } from "./fan-fixture-row";
import { FanMatchCard } from "./fan-match-card";

type FanFixtureDaySectionProps = {
  group: FanFixtureGameDayGroup<FanFixtureRowData>;
  scores: Record<string, FixtureListScore>;
  fixtureHref?: (fixtureId: string) => Route;
  pill?: "upcoming" | "past";
  polls?: Readonly<Record<string, PollState>>;
};

export function FanFixtureDaySection({
  group,
  scores,
  fixtureHref = fanFixturePath,
  pill,
  polls = {},
}: FanFixtureDaySectionProps): React.JSX.Element {
  const resolvedPill = pill ?? (selectedDayHasOpenFixtures(group) ? "upcoming" : "past");
  const upcoming = group.fixtures.filter(isUpcoming);
  const others = group.fixtures.filter((fixture) => !isUpcoming(fixture));

  return (
    <section className="flex flex-col gap-2">
      <DayHeading label={group.gameDay.label} upcoming={resolvedPill === "upcoming"} />
      {upcoming.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {upcoming.map((fixture) => (
            <FanMatchCard
              key={fixture.id}
              fixture={fixture}
              href={fixtureHref(fixture.id)}
              poll={polls[fixture.id] ?? null}
            />
          ))}
        </div>
      ) : null}
      <ResultRows
        fixtures={others}
        empty={group.fixtures.length === 0}
        rowProps={(fixture) => ({
          href: fixtureHref(fixture.id),
          score: scores[fixture.id] ?? null,
          poll: polls[fixture.id] ?? null,
        })}
      />
    </section>
  );
}

function DayHeading(props: { label: string; upcoming: boolean }): React.JSX.Element {
  return (
    <div className="flex items-baseline justify-between gap-2 px-1">
      <h2 className="font-display text-2xl uppercase">{props.label}</h2>
      <span
        className={`border px-2 py-0.5 text-[0.6875rem] font-extrabold tracking-wide uppercase ${
          props.upcoming
            ? "border-line bg-accent text-on-accent"
            : "border-line bg-surface-alt text-ink"
        }`}
      >
        {props.upcoming ? fanFixturesCopy.upcomingPill : fanFixturesCopy.pastPill}
      </span>
    </div>
  );
}

function ResultRows(props: {
  fixtures: readonly FanFixtureRowData[];
  empty: boolean;
  rowProps: (fixture: FanFixtureRowData) => Omit<FanFixtureRowProps, "fixture">;
}): React.JSX.Element | null {
  if (props.fixtures.length === 0 && !props.empty) return null;
  return (
    <Card className="px-3 py-1">
      {props.empty ? (
        <p className="py-3 text-sm text-muted">{fanFixturesCopy.emptyDay}</p>
      ) : (
        props.fixtures.map((fixture) => (
          <FanFixtureRow key={fixture.id} fixture={fixture} {...props.rowProps(fixture)} />
        ))
      )}
    </Card>
  );
}

/** Not yet played: shown as a kit-coloured match card with the poll. */
function isUpcoming(fixture: FanFixtureRowData): boolean {
  return fixture.status === "published" || fixture.status === "draft";
}
