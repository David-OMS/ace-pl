import { FAN_FIXTURES_PATH, fanFixturePath } from "@/features/fan";
import { PredictionPoll, type PollState } from "@/features/predictions";
import { formatKickoffTime } from "@/lib/dates/format-kickoff-time";
import { Card } from "@/ui/card";
import { FixturePairRow } from "@/ui/fixture-pair-row";
import { SoftNavLink } from "@/ui/soft-nav-link";

import { homeCopy } from "../copy";
import type { HomeFixtureRow } from "../queries/load-home-next-fixtures";

type HomeNextFixturesProps = {
  fixtures: readonly HomeFixtureRow[];
  polls: Readonly<Record<string, PollState>>;
};

export function HomeNextFixtures({ fixtures, polls }: HomeNextFixturesProps): React.JSX.Element {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-end justify-between px-1">
        <div>
          <h2 className="font-display text-2xl uppercase lg:text-3xl">{homeCopy.nextFixtures}</h2>
          <p className="text-sm font-bold text-muted">{homeCopy.whoWillWin}</p>
        </div>
        <SoftNavLink href={FAN_FIXTURES_PATH} className="text-xs font-bold text-muted">
          {homeCopy.allFixtures}
        </SoftNavLink>
      </div>
      {fixtures.length === 0 ? (
        <Card>
          <p className="text-sm text-muted">{homeCopy.noFixtures}</p>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {fixtures.map((fixture) => (
            <li key={fixture.id}>
              <Card className="px-3 py-3">
                <FixturePairRow
                  href={fanFixturePath(fixture.id)}
                  homeName={fixture.homeTeamName}
                  homeColor={fixture.homeTeamColor}
                  awayName={fixture.awayTeamName}
                  awayColor={fixture.awayTeamColor}
                  centre={formatKickoffTime(fixture.kickoffTime)}
                  below={<FixturePoll fixture={fixture} poll={polls[fixture.id]} />}
                />
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function FixturePoll(args: {
  fixture: HomeFixtureRow;
  poll: PollState | undefined;
}): React.JSX.Element | null {
  if (!args.poll) return null;
  return (
    <PredictionPoll
      variant="inline"
      initial={args.poll}
      homeName={args.fixture.homeTeamName}
      awayName={args.fixture.awayTeamName}
      colors={{ home: args.fixture.homeTeamColor, draw: null, away: args.fixture.awayTeamColor }}
    />
  );
}
