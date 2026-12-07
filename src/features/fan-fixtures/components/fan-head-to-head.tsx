import { FormDots } from "@/features/standings";
import { formatGameDay } from "@/lib/dates/format-game-day";
import { Card } from "@/ui/card";
import { TeamCrest } from "@/ui/team-crest";

import { fanFixturesCopy } from "../copy";
import type { HeadToHead } from "../queries/load-head-to-head";

type Side = { id: string; name: string; color: string };
type FanHeadToHeadProps = { h2h: HeadToHead; home: Side; away: Side };

/** Previous meetings, all-time record and current form for both clubs. */
export function FanHeadToHead({ h2h, home, away }: FanHeadToHeadProps): React.JSX.Element {
  const { record } = h2h;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 font-display text-lg uppercase">{fanFixturesCopy.h2h.title}</h2>
      <Card className="flex flex-col gap-4">
        <div className="grid grid-cols-3 text-center">
          <RecordCell value={record.aWins} label={home.name} color={home.color} />
          <RecordCell value={record.draws} label={fanFixturesCopy.h2h.draws} />
          <RecordCell value={record.bWins} label={away.name} color={away.color} />
        </div>
        {h2h.meetings.length === 0 ? (
          <p className="text-sm text-muted">{fanFixturesCopy.h2h.firstMeeting}</p>
        ) : (
          <ul className="flex flex-col">
            {h2h.meetings.map((meeting) => (
              <li
                key={meeting.fixtureId}
                className="flex items-center justify-between gap-2 border-b border-dashed border-line-soft py-2 text-sm last:border-b-0"
              >
                <span className="text-muted">{formatGameDay(meeting.playedOn)}</span>
                <span className="font-display text-lg whitespace-nowrap">
                  {meeting.aGoals} – {meeting.bGoals}
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-col gap-2 border-t-2 border-line pt-3">
          <p className="text-xs font-bold text-muted">{fanFixturesCopy.h2h.form}</p>
          <FormLine side={home} results={h2h.aForm} />
          <FormLine side={away} results={h2h.bForm} />
        </div>
      </Card>
    </section>
  );
}

function RecordCell(args: { value: number; label: string; color?: string }): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-display text-3xl">{args.value}</span>
      <span className="flex max-w-full items-center gap-1 text-xs font-bold">
        {args.color ? <TeamCrest name={args.label} color={args.color} /> : null}
        <span className="truncate">{args.label}</span>
      </span>
    </div>
  );
}

function FormLine({ side, results }: { side: Side; results: HeadToHead["aForm"] }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm font-bold">
      <span className="truncate">{side.name}</span>
      {results.length > 0 ? (
        <FormDots results={results} teamId={side.id} />
      ) : (
        <span className="text-xs text-muted">{fanFixturesCopy.h2h.noForm}</span>
      )}
    </div>
  );
}
