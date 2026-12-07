import { FAN_FIXTURES_PATH } from "@/features/fan";
import { MatchScoreHeader } from "@/features/matches";
import { PageHeader } from "@/ui/page-header";

import { fanFixturesCopy } from "../copy";
import type { FanFixtureDetail } from "../queries/get-fan-fixture-detail";
import { FanReadonlyEvents } from "./fan-readonly-events";
import { FanReadonlyLineups } from "./fan-readonly-lineups";

type FanFixtureDetailScreenProps = {
  detail: FanFixtureDetail;
  borrowFrom: ReadonlyMap<string, string>;
  /** Prediction poll card, rendered by the page (per-browser, uncached). */
  poll?: React.ReactNode;
  /** Fans' player-of-the-match vote (finished matches only). */
  motm?: React.ReactNode;
  /** Head-to-head and form block. */
  headToHead?: React.ReactNode;
};

export function FanFixtureDetailScreen({
  detail,
  borrowFrom,
  poll,
  motm,
  headToHead,
}: FanFixtureDetailScreenProps): React.JSX.Element {
  const { match, mode, showScore } = detail;
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 px-4 py-4 md:max-w-3xl">
      <PageHeader
        title={fanFixturesCopy.detailTitle}
        back={{ href: FAN_FIXTURES_PATH, label: fanFixturesCopy.back }}
      />
      <MatchScoreHeader match={match} showLockedNote={false} showScore={showScore} />
      {poll}
      {motm}
      {headToHead}
      <FanReadonlyLineups match={match} borrowFrom={borrowFrom} mode={mode} />
      <FanReadonlyEvents match={match} borrowFrom={borrowFrom} />
    </div>
  );
}
