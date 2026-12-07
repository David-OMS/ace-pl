const OPEN_STATUSES = new Set(["draft", "published"]);

export type NextFixture = {
  id: string;
  kickoffTime: string;
  status: string;
  homeTeamId: string;
  homeTeamName: string;
  homeTeamColor: string;
  awayTeamId: string;
  awayTeamName: string;
  awayTeamColor: string;
};

export type NextGameweekFixtures = {
  gameweek: number;
  /** Game day date, `YYYY-MM-DD`. */
  playedOn: string;
  fixtures: NextFixture[];
};

type Group<T> = { gameDay: { playedOn: string; gameweek?: number }; fixtures: T[] };

/**
 * First game day from `today` onwards that still has an unplayed fixture.
 * Returns every fixture of that day (kick-off order), so finished early games still show.
 */
export function pickNextGameweekFixtures<T extends NextFixture>(
  groups: readonly Group<T>[],
  today: string,
): NextGameweekFixtures | null {
  const next = groups.find(
    (group) =>
      group.gameDay.playedOn >= today &&
      group.fixtures.some((fixture) => OPEN_STATUSES.has(fixture.status)),
  );
  if (!next) return null;
  return {
    gameweek: next.gameDay.gameweek ?? 0,
    playedOn: next.gameDay.playedOn,
    fixtures: [...next.fixtures].sort((a, b) => a.kickoffTime.localeCompare(b.kickoffTime)),
  };
}

export type ClubOpponent = { name: string; isHome: boolean };

/** Opponents per real club for the given fixtures (a club can play more than once a day). */
export function opponentsByClub(fixtures: readonly NextFixture[]): Map<string, ClubOpponent[]> {
  const map = new Map<string, ClubOpponent[]>();
  const add = (clubId: string, opponent: ClubOpponent): void => {
    map.set(clubId, [...(map.get(clubId) ?? []), opponent]);
  };
  for (const fixture of fixtures) {
    if (fixture.status === "postponed") continue;
    add(fixture.homeTeamId, { name: fixture.awayTeamName, isHome: true });
    add(fixture.awayTeamId, { name: fixture.homeTeamName, isHome: false });
  }
  return map;
}

/** Short pitch label, e.g. "CHE (H)" or "CHE (H) · ARS (A)". */
export function formatOpponents(opponents: readonly ClubOpponent[]): string {
  return opponents
    .map((opp) => `${shortClubName(opp.name)} (${opp.isHome ? "H" : "A"})`)
    .join(" · ");
}

/** "Bluegold FC" → "BLU"; a leading "The" is skipped, so "The Predators" → "PRED". */
export function shortClubName(name: string): string {
  const withoutThe = name.trim().replace(/^the\s+/i, "");
  const length = withoutThe === name.trim() ? 3 : 4;
  return withoutThe.replace(/\s+/g, "").slice(0, length).toUpperCase();
}
