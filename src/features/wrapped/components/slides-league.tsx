import { wrappedCopy as copy } from "../copy";
import type { WrappedSeason, WrappedViewer } from "../types";
import { Display, Eyebrow, SlideBody, StatTile } from "./slide-parts";
import { WrappedPhoto } from "./wrapped-photo";

export function IntroSlide({
  season,
  viewer,
}: {
  season: WrappedSeason;
  viewer: WrappedViewer;
}): React.JSX.Element {
  const n = season.numbers;
  return (
    <SlideBody>
      <Eyebrow>{copy.intro.eyebrow(season.seasonLabel)}</Eyebrow>
      {viewer.firstName ? (
        <p className="font-display text-3xl uppercase">{copy.intro.hello(viewer.firstName)}</p>
      ) : null}
      <AblTitle size="text-[84px]" />
      <p className="max-w-xs text-lg leading-snug">
        {copy.intro.summary(n.teams, n.matchdays, n.goals)}
      </p>
      <p className="mt-6 text-sm font-bold">{copy.tapToStart}</p>
    </SlideBody>
  );
}

/** "Your ABL season, wrapped" with ABL picked out in the hot colour. */
export function AblTitle({ size }: { size: string }): React.JSX.Element {
  return (
    <Display className={size}>
      {copy.intro.titleBefore}
      <br />
      <span className="text-hot [text-shadow:4px_4px_0_var(--color-line)]">{copy.league}</span>
      {copy.intro.titleAfter.map((word) => (
        <span key={word}>
          <br />
          {word}
        </span>
      ))}
    </Display>
  );
}

export function NumbersSlide({ season }: { season: WrappedSeason }): React.JSX.Element {
  const n = season.numbers;
  const perGame = n.matches > 0 ? (n.goals / n.matches).toFixed(2) : "0";
  return (
    <SlideBody>
      <Display className="text-[44px] text-accent">
        {copy.numbers.title[0]}
        <br />
        {copy.numbers.title[1]}
      </Display>
      <div className="grid grid-cols-2 gap-3">
        <StatTile value={n.matches} label={copy.numbers.matches} />
        <StatTile value={n.goals} label={copy.numbers.goals(n.ownGoals)} />
        <StatTile value={n.saves} label={copy.numbers.saves} />
        <StatTile
          value={n.yellowCards + n.redCards}
          label={copy.numbers.cards(n.yellowCards, n.redCards)}
        />
        <StatTile value={perGame} label={copy.numbers.perGame} />
        <StatTile value={n.managers} label={copy.numbers.managers} />
      </div>
    </SlideBody>
  );
}

export function ChampionsSlide({ season }: { season: WrappedSeason }): React.JSX.Element | null {
  const champ = season.table[0];
  if (!champ) return null;
  return (
    <SlideBody>
      <Eyebrow>{copy.champions.eyebrow}</Eyebrow>
      <Display className="text-[72px]">{champ.teamName}</Display>
      <p className="flex flex-wrap gap-x-4 font-bold">
        <span>{copy.champions.points(champ.points)}</span>
        <span>{copy.champions.record(champ.won, champ.drawn, champ.lost)}</span>
        <span>{copy.champions.goals(champ.goalsFor)}</span>
      </p>
      <ol className="mt-2 border-2 border-line bg-surface text-ink">
        {season.table.map((row) => (
          <li
            key={row.teamName}
            className="flex items-center gap-3 border-b border-line-soft px-3 py-2 text-sm last:border-b-0"
          >
            <span className="w-4 font-bold">{row.position}</span>
            <span className="size-3 border border-line" style={{ background: row.teamColor }} />
            <span className="flex-1 font-medium">{row.teamName}</span>
            <span className="font-bold">{row.points}</span>
          </li>
        ))}
      </ol>
    </SlideBody>
  );
}

export function GoldenBootSlide({ season }: { season: WrappedSeason }): React.JSX.Element | null {
  const boot = season.goldenBoot;
  if (!boot) return null;
  const p = boot.player;
  return (
    <SlideBody>
      <Eyebrow>{copy.goldenBoot.eyebrow}</Eyebrow>
      <p className="font-display text-[180px] leading-[0.8]">{boot.goals}</p>
      <div className="flex items-center gap-4">
        <WrappedPhoto
          name={p.name}
          photoUrl={p.photoUrl}
          teamColor={p.teamColor}
          className="size-28 shadow-offset"
        />
        <div>
          <Display className="text-6xl">{p.name}</Display>
          <p className="text-sm font-bold uppercase">{p.teamName}</p>
        </div>
      </div>
      <p className="max-w-xs text-lg leading-snug">
        {copy.goldenBoot.involvement(boot.goals + boot.assists, p.teamName, boot.teamGoals)}
        {copy.goldenBoot.chasers(boot.chasers)}
      </p>
    </SlideBody>
  );
}
