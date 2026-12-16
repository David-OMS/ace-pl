import { FAN_LEAGUE_PATH } from "@/features/fan";
import {
  FormDots,
  formatGoalDifference,
  standingsCopy,
  standingsTeamPath,
} from "@/features/standings";
import { Card } from "@/ui/card";
import { SoftNavLink } from "@/ui/soft-nav-link";
import { TeamCrest } from "@/ui/team-crest";

import { homeCopy } from "../copy";
import type { HomeTableRow } from "../queries/get-home-snapshot";

type HomeCompactTableProps = { rows: readonly HomeTableRow[] };

/** Phones drop GD and show the last 3 results so team names have room. */
const ROW_GRID =
  "grid grid-cols-[1.25rem_minmax(0,1fr)_1.5rem_2rem_3.25rem] items-center gap-1 px-3 sm:grid-cols-[1.25rem_minmax(0,1fr)_1.5rem_2rem_2rem_5.75rem]";
const MOBILE_FORM_COUNT = 3;

export function HomeCompactTable({ rows }: HomeCompactTableProps): React.JSX.Element | null {
  if (rows.length === 0) return null;

  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-end justify-between px-1">
        <h2 className="font-display text-2xl uppercase lg:text-3xl">
          <SoftNavLink href={FAN_LEAGUE_PATH}>{homeCopy.table}</SoftNavLink>
        </h2>
        <SoftNavLink href={FAN_LEAGUE_PATH} className="text-xs font-bold text-muted">
          {homeCopy.fullTable}
        </SoftNavLink>
      </div>
      <Card className="overflow-hidden p-0">
        <TableHeader />
        <ul>
          {rows.map((row) => (
            <CompactRow key={row.teamId} row={row} />
          ))}
        </ul>
      </Card>
    </section>
  );
}

function TableHeader(): React.JSX.Element {
  return (
    <SoftNavLink
      href={FAN_LEAGUE_PATH}
      className={`${ROW_GRID} border-b-2 border-l-[6px] border-b-line border-l-transparent py-2 text-[0.6875rem] font-extrabold tracking-wide text-muted uppercase`}
    >
      <span>{standingsCopy.columns.pos}</span>
      <span>{standingsCopy.columns.team}</span>
      <span className="text-center">{standingsCopy.columns.played}</span>
      <span className="hidden text-center sm:block">{standingsCopy.columns.goalDifference}</span>
      <span className="text-center">{standingsCopy.columns.points}</span>
      <span className="text-right">{homeCopy.form}</span>
    </SoftNavLink>
  );
}

function CompactRow({ row }: { row: HomeTableRow }): React.JSX.Element {
  return (
    <li
      className={`border-b border-l-[6px] border-b-line-soft last:border-b-0 ${row.position === 1 ? "bg-accent/35" : ""}`}
      style={{ borderLeftColor: row.teamColor }}
    >
      <SoftNavLink href={standingsTeamPath(row.teamId)} className={`${ROW_GRID} py-2.5`}>
        <span className="text-sm font-bold">{row.position}</span>
        <span className="flex min-w-0 items-center gap-2">
          <TeamCrest name={row.teamName} color={row.teamColor} />
          <span className="truncate text-sm font-bold">{row.teamName}</span>
        </span>
        <span className="text-center text-sm font-bold">{row.played}</span>
        <span className="hidden text-center text-sm font-bold sm:block">
          {formatGoalDifference(row.goalDifference)}
        </span>
        <span className="text-center font-display text-xl">{row.points}</span>
        <span className="flex justify-end sm:hidden">
          <FormDots results={row.form.slice(-MOBILE_FORM_COUNT)} teamId={row.teamId} />
        </span>
        <span className="hidden justify-end sm:flex">
          <FormDots results={row.form} teamId={row.teamId} />
        </span>
      </SoftNavLink>
    </li>
  );
}
