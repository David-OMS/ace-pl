import { wrappedCopy as copy } from "../copy";
import type { WrappedMyFantasy } from "../types";
import { Display, SlideBody, StatTile } from "./slide-parts";

const CHART_PX = 118;

type Week = WrappedMyFantasy["gameweeks"][number];

export function MyFantasySlide({
  fantasy,
  managerName,
}: {
  fantasy: WrappedMyFantasy;
  managerName: string;
}): React.JSX.Element {
  const best = fantasy.gameweeks.reduce(
    (top, week) => (week.points > top.points ? week : top),
    fantasy.gameweeks[0] ?? { gameweek: 0, points: 0 },
  );
  return (
    <SlideBody>
      <p className="text-[13px] font-bold tracking-[0.15em] text-accent">
        {copy.myFantasy.eyebrow}
      </p>
      <div>
        <Display className="text-[52px]">{fantasy.teamName}</Display>
        <p className="mt-1.5">
          {copy.myFantasy.rank({
            manager: managerName,
            rank: copy.ordinal(fantasy.rank),
            managers: fantasy.managers,
            points: fantasy.points,
          })}
        </p>
      </div>
      <WeekChart weeks={fantasy.gameweeks} best={best} />
      <MyTiles fantasy={fantasy} best={best} />
    </SlideBody>
  );
}

function WeekChart({ weeks, best }: { weeks: readonly Week[]; best: Week }): React.JSX.Element {
  const max = Math.max(1, best.points);
  return (
    <div>
      <div className="flex h-[150px] items-end gap-2.5 border-b-2 border-on-hero">
        {weeks.map((week) => (
          <div key={week.gameweek} className="flex flex-1 flex-col items-center gap-1">
            <span className="text-sm font-bold">{week.points}</span>
            <span
              className={`block w-full ${week.gameweek === best.gameweek ? "bg-accent" : "bg-on-hero"}`}
              style={{ height: Math.round((week.points / max) * CHART_PX) }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-2.5 text-xs opacity-70">
        {weeks.map((week) => (
          <span key={week.gameweek} className="flex-1 text-center">
            GW{week.gameweek}
          </span>
        ))}
      </div>
    </div>
  );
}

function MyTiles({ fantasy, best }: { fantasy: WrappedMyFantasy; best: Week }): React.JSX.Element {
  const captain = fantasy.bestCaptain;
  return (
    <div className="grid grid-cols-2 gap-2">
      <StatTile value={best.points} label={copy.myFantasy.bestWeek(best.gameweek)} />
      {fantasy.topOfWeek.length > 0 ? (
        <StatTile
          value={`#1 ×${fantasy.topOfWeek.length}`}
          label={copy.myFantasy.topped(fantasy.topOfWeek)}
        />
      ) : null}
      {captain && fantasy.topOfWeek.length === 0 ? (
        <StatTile
          value={`${captain.name} ×2`}
          label={copy.myFantasy.captain(captain.points, captain.gameweek)}
        />
      ) : null}
      {fantasy.mvp ? (
        <StatTile value={fantasy.mvp.points} label={copy.myFantasy.mvp(fantasy.mvp.name)} />
      ) : null}
      <StatTile value={fantasy.hitPoints} label={copy.myFantasy.transfers(fantasy.transfers)} />
    </div>
  );
}
