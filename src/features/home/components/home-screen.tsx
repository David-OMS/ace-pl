import { HomeFraudWatch } from "@/features/fraud-watch";
import type { PollState } from "@/features/predictions";

import type { HomeSnapshot } from "../queries/get-home-snapshot";
import { HomeCompactTable } from "./home-compact-table";
import { HomeFantasyCard } from "./home-fantasy-card";
import { HomeHero } from "./home-hero";
import { HomeNextFixtures } from "./home-next-fixtures";
import { HomeRotatingStats } from "./home-rotating-stats";

type HomeScreenProps = {
  snapshot: HomeSnapshot;
  polls: Readonly<Record<string, PollState>>;
  /** Server clock for the deadline countdown. */
  nowMs: number;
};

export function HomeScreen({ snapshot, polls, nowMs }: HomeScreenProps): React.JSX.Element {
  return (
    <div data-wide className="flex flex-col gap-6 lg:gap-8">
      <HomeHero hero={snapshot.hero} nowMs={nowMs} />
      <div className="mx-auto grid w-full max-w-xl items-start gap-6 px-4 md:max-w-3xl lg:max-w-6xl lg:grid-cols-2 lg:gap-8 lg:px-8">
        <HomeCompactTable rows={snapshot.tableRows} />
        <HomeNextFixtures fixtures={snapshot.nextFixtures} polls={polls} />
        <HomeRotatingStats boards={snapshot.statBoards} />
        <div className="flex flex-col gap-6 lg:gap-8">
          <HomeFraudWatch entries={snapshot.fraudWatch} />
          <HomeFantasyCard fantasy={snapshot.fantasy} />
        </div>
      </div>
    </div>
  );
}
