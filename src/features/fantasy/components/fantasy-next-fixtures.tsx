import { fanFixturePath } from "@/features/fan";
import { formatGameDay } from "@/lib/dates/format-game-day";
import { formatKickoffTime } from "@/lib/dates/format-kickoff-time";
import { FixturePairRow } from "@/ui/fixture-pair-row";

import { fantasyCopy } from "../copy";
import type { NextGameweekFixtures } from "../domain/next-gameweek-fixtures";

type FantasyNextFixturesProps = { next: NextGameweekFixtures };

/** Next gameweek's fixtures under the Live pitch. */
export function FantasyNextFixtures({ next }: FantasyNextFixturesProps): React.JSX.Element {
  return (
    <section className="rounded-card border-2 border-line bg-surface p-3">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <p className="text-[11px] font-bold tracking-wider text-muted uppercase">
          {fantasyCopy.nextFixturesTitle(next.gameweek)}
        </p>
        <p className="text-[11px] font-bold text-muted">{formatGameDay(next.playedOn)}</p>
      </div>
      <ul>
        {next.fixtures.map((fixture) => (
          <li key={fixture.id}>
            <FixturePairRow
              href={fanFixturePath(fixture.id)}
              homeName={fixture.homeTeamName}
              homeColor={fixture.homeTeamColor}
              awayName={fixture.awayTeamName}
              awayColor={fixture.awayTeamColor}
              centre={
                fixture.status === "postponed"
                  ? fantasyCopy.fixturePostponed
                  : formatKickoffTime(fixture.kickoffTime)
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
