import { FANTASY_PATH } from "@/features/fantasy";

import { homeCopy } from "../copy";
import type { HomeHero as HomeHeroData } from "../queries/load-home-hero";
import { DeadlineCountdown } from "./deadline-countdown";

type HomeHeroProps = { hero: HomeHeroData | null; nowMs: number };

export function HomeHero({ hero, nowMs }: HomeHeroProps): React.JSX.Element {
  if (!hero) {
    return (
      <section className="border-b-2 border-line bg-accent py-6 text-on-accent">
        <p className="mx-auto max-w-xl px-4 font-display text-2xl uppercase md:max-w-3xl lg:max-w-6xl lg:px-8">
          {homeCopy.tournamentIdle}
        </p>
      </section>
    );
  }

  const showDeadline = hero.deadlineMs !== null && hero.deadlineMs > nowMs;
  return (
    <section className="relative overflow-hidden border-b-2 border-line bg-accent text-on-accent">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-16 size-72 rounded-full border-[24px] border-on-accent/10"
      />
      <div className="relative mx-auto flex max-w-xl flex-col gap-5 px-4 py-6 md:max-w-3xl lg:max-w-6xl lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:px-8 lg:py-12">
        <HeroIntro hero={hero} />
        {showDeadline && hero.deadlineMs !== null ? (
          <DeadlineBox
            deadlineMs={hero.deadlineMs}
            label={hero.deadlineLabel ?? ""}
            nowMs={nowMs}
          />
        ) : null}
      </div>
    </section>
  );
}

function DeadlineBox(props: { deadlineMs: number; label: string; nowMs: number }) {
  return (
    <div className="flex flex-col gap-3 bg-hero p-4 text-on-hero shadow-[6px_6px_0_var(--ace-hot)] lg:w-96 lg:shrink-0 lg:p-6">
      <p className="text-sm font-bold text-accent">{homeCopy.fantasyDeadline(props.label)}</p>
      <DeadlineCountdown deadlineMs={props.deadlineMs} initialNowMs={props.nowMs} />
      <a
        href={FANTASY_PATH}
        className="flex min-h-11 items-center justify-center border-2 border-on-hero bg-accent font-bold text-on-accent active:translate-0.5"
      >
        {homeCopy.editSquad}
      </a>
    </div>
  );
}

function SeasonProgress({ current, total }: { current: number; total: number }) {
  if (total === 0) return null;
  return (
    <div
      className="mt-4 grid max-w-md gap-1"
      style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
      aria-label={homeCopy.seasonProgress(current, total)}
    >
      {Array.from({ length: total }, (_, index) => {
        const tone =
          index + 1 < current
            ? "bg-on-accent"
            : index + 1 === current
              ? "bg-hot"
              : "bg-on-accent/15";
        return <span key={index} className={`h-3 ${tone}`} />;
      })}
    </div>
  );
}

function HeroStat({ value, label }: { value: string; label: string }): React.JSX.Element {
  return (
    <div className="flex flex-col">
      <span className="font-display text-4xl leading-none">{value}</span>
      <span className="text-xs font-bold">{label}</span>
    </div>
  );
}

function HeroIntro({ hero }: { hero: HomeHeroData }): React.JSX.Element {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <p className="text-xs font-bold">
        {hero.gameweekLabel ? homeCopy.heroEyebrow(hero.gameweekLabel) : homeCopy.heroIdle}
      </p>
      <h1 className="mt-1 font-display text-4xl leading-none uppercase sm:text-5xl lg:text-7xl">
        {hero.tournamentName}
      </h1>
      <p className="mt-2 text-sm font-bold">
        {hero.nextUpLabel
          ? homeCopy.nextUp(hero.nextUpLabel, hero.nextMatchCount)
          : homeCopy.nextUpIdle}
      </p>
      <SeasonProgress current={hero.currentGameweek} total={hero.totalGameweeks} />
      <div className="mt-4 flex flex-wrap gap-6">
        <HeroStat value={String(hero.played)} label={homeCopy.stats.played} />
        <HeroStat value={String(hero.goals)} label={homeCopy.stats.goals} />
        {hero.played > 0 ? (
          <HeroStat
            value={(hero.goals / hero.played).toFixed(1)}
            label={homeCopy.stats.goalsPerGame}
          />
        ) : null}
      </div>
    </div>
  );
}
