import { wrappedCopy as copy } from "../copy";
import type { WrappedSeason, WrappedSquadPick, WrappedTeamOfSeason } from "../types";
import { SlideBody } from "./slide-parts";
import { WrappedPhoto } from "./wrapped-photo";

const LINES = ["FWD", "MID", "DEF", "GK"] as const;

export function TeamOfSeasonSlide({ season }: { season: WrappedSeason }): React.JSX.Element | null {
  const team = season.teamOfSeason;
  if (!team) return null;
  return (
    <SlideBody align="start">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.15em] text-accent">
            {copy.teamOfSeason.eyebrow(team.formation)}
          </p>
          <p className="mt-1 font-display text-3xl uppercase">{copy.teamOfSeason.title}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-4xl leading-none text-accent">{team.points}</p>
          <p className="text-[11px] font-bold">{copy.teamOfSeason.points}</p>
        </div>
      </div>
      <div className="relative flex min-h-[380px] flex-1 flex-col justify-around border-2 border-on-hero bg-[repeating-linear-gradient(180deg,var(--color-pitch)_0_54px,var(--color-pitch-alt)_54px_108px)] py-1.5">
        {LINES.map((line) => (
          <div key={line} className="flex justify-evenly">
            {team.starters
              .filter((pick) => pick.position === line)
              .map((pick) => (
                <PitchPick key={pick.playerId} pick={pick} />
              ))}
          </div>
        ))}
      </div>
      <Bench bench={team.bench} />
      <Footnote team={team} />
    </SlideBody>
  );
}

function Bench({ bench }: { bench: readonly WrappedSquadPick[] }): React.JSX.Element {
  return (
    <div className="flex items-center gap-3 border-2 border-on-hero bg-on-hero/10 px-2.5 py-2">
      <span className="w-10 text-[11px] font-bold tracking-wider">{copy.teamOfSeason.subs}</span>
      {bench.map((pick) => (
        <div key={pick.playerId} className="flex flex-1 items-center gap-2">
          <WrappedPhoto
            name={pick.name}
            photoUrl={pick.photoUrl}
            teamColor={pick.teamColor}
            className="size-10"
          />
          <div>
            <p className="text-sm font-bold">{pick.name}</p>
            <p className="text-[11px] opacity-75">
              {pick.position} · {copy.teamOfSeason.pts(pick.points)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Footnote({ team }: { team: WrappedTeamOfSeason }): React.JSX.Element {
  const over = team.costMillions - team.budgetMillions;
  const captain = team.starters.find((pick) => pick.isCaptain);
  return (
    <p className="text-xs leading-snug opacity-80">
      {copy.teamOfSeason.footnote({
        cost: copy.money(team.costMillions),
        over: over > 0 ? copy.money(over) : null,
        withCaptain: team.pointsWithCaptain,
        captain: captain ? captain.name : "",
      })}
    </p>
  );
}

function PitchPick({ pick }: { pick: WrappedSquadPick }): React.JSX.Element {
  return (
    <div className="relative flex w-24 flex-col items-center">
      <WrappedPhoto
        name={pick.name}
        photoUrl={pick.photoUrl}
        teamColor={pick.teamColor}
        className="size-14"
      />
      {pick.isCaptain ? (
        <span className="absolute -top-1.5 right-3 flex size-5 items-center justify-center rounded-full border-2 border-accent bg-hero text-[11px] font-bold text-accent">
          {copy.teamOfSeason.captain}
        </span>
      ) : null}
      <span className="mt-1 bg-hero px-1.5 text-xs font-bold whitespace-nowrap text-on-hero">
        {pick.name}
      </span>
      <span className="bg-accent px-1.5 text-[11px] font-bold text-on-accent">
        {copy.teamOfSeason.pts(pick.points)}
      </span>
    </div>
  );
}
