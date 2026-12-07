import type { FormResult } from "../domain/calculate-form";
import { standingsCopy } from "../copy";
import type { StandingTeamRow } from "../queries/get-tournament-standings";

type StandingsAwardsProps = {
  rows: readonly StandingTeamRow[];
  formByTeam: ReadonlyMap<string, readonly FormResult[]>;
  redCardsByTeam: Readonly<Record<string, number>>;
};

type Award = { title: string; row: StandingTeamRow; detail: string };

const FORM_POINTS: Record<FormResult, number> = { W: 3, D: 1, L: 0 };

/** Four headline cards: goals, defence, form and red cards. */
export function StandingsAwards({
  rows,
  formByTeam,
  redCardsByTeam,
}: StandingsAwardsProps): React.JSX.Element | null {
  const awards = buildAwards(rows, formByTeam, redCardsByTeam);
  if (awards.length === 0) return null;
  const copy = standingsCopy.awards;
  return (
    <section aria-label={copy.label} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {awards.map((award) => (
        <div
          key={award.title}
          className="rounded-card border-2 border-t-[10px] border-line bg-surface p-4 shadow-offset"
          style={{ borderTopColor: award.row.teamColor }}
        >
          <p className="text-sm font-bold text-muted">{award.title}</p>
          <p className="my-1 truncate font-display text-3xl leading-tight uppercase">
            {award.row.teamName}
          </p>
          <p className="text-sm">{award.detail}</p>
        </div>
      ))}
    </section>
  );
}

function buildAwards(
  rows: readonly StandingTeamRow[],
  formByTeam: ReadonlyMap<string, readonly FormResult[]>,
  redCardsByTeam: Readonly<Record<string, number>>,
): Award[] {
  const played = rows.filter((row) => row.played > 0);
  if (played.length === 0) return [];
  const copy = standingsCopy.awards;
  const formPoints = (row: StandingTeamRow): number =>
    (formByTeam.get(row.teamId) ?? []).reduce((sum, result) => sum + FORM_POINTS[result], 0);
  const goals = best(played, (row) => row.goalsFor);
  const defence = best(played, (row) => -row.goalsAgainst);
  const form = best(played, formPoints);
  const reds = (row: StandingTeamRow): number => redCardsByTeam[row.teamId] ?? 0;
  const mostReds = best(played, reds);
  return [
    { title: copy.mostGoals, row: goals, detail: copy.scored(goals.goalsFor) },
    { title: copy.bestDefence, row: defence, detail: copy.conceded(defence.goalsAgainst) },
    {
      title: copy.formTeam,
      row: form,
      detail: copy.formPoints(formPoints(form), (formByTeam.get(form.teamId) ?? []).length * 3),
    },
    { title: copy.mostRedCards, row: mostReds, detail: copy.redCards(reds(mostReds)) },
  ];
}

/** Highest score wins; ties keep table order (the higher-placed team). */
function best(
  rows: readonly StandingTeamRow[],
  score: (row: StandingTeamRow) => number,
): StandingTeamRow {
  return rows.reduce((top, row) => (score(row) > score(top) ? row : top));
}
