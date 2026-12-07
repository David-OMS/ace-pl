import {
  formatOpponents,
  opponentsByClub,
  type NextGameweekFixtures,
} from "../domain/next-gameweek-fixtures";
import type { FantasyPickView } from "../queries/get-my-fantasy-team";
import type { PitchPickMeta } from "./build-pitch-points-meta";

/** Live tab: each player's next opponent(s) under their name; "—" when their club has a bye. */
export function buildLiveOpponentMeta(
  picks: readonly FantasyPickView[],
  next: NextGameweekFixtures | null,
): Map<string, PitchPickMeta> | undefined {
  if (!next) return undefined;
  const byClub = opponentsByClub(next.fixtures);
  return new Map(
    picks.map((pick) => {
      const opponents = pick.clubTeamId ? (byClub.get(pick.clubTeamId) ?? []) : [];
      return [
        pick.playerId,
        {
          playerId: pick.playerId,
          meta: opponents.length > 0 ? formatOpponents(opponents) : "—",
          dimmed: false,
        },
      ];
    }),
  );
}
