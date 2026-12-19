import { wrappedCopy as copy } from "../copy";
import type { WrappedFantasyLeague, WrappedSeason } from "../types";
import { Display, Eyebrow, SlideBody, StatTile } from "./slide-parts";
import { WrappedPhoto } from "./wrapped-photo";

export function FantasyKingSlide({ season }: { season: WrappedSeason }): React.JSX.Element | null {
  const f = season.fantasy;
  const [king, runnerUp] = f.top;
  if (!king) return null;
  return (
    <SlideBody>
      <Eyebrow>{copy.fantasyKing.eyebrow(f.managers)}</Eyebrow>
      <Display className="text-3xl">{copy.fantasyKing.title}</Display>
      <div>
        <Display className="text-[64px] text-accent [text-shadow:4px_4px_0_var(--color-line)]">
          {king.teamName}
        </Display>
        <p className="mt-2 font-bold">{copy.fantasyKing.managedBy(king.managerName)}</p>
      </div>
      {runnerUp ? (
        <p className="text-lg">
          {copy.fantasyKing.margin(king.points, f.margin, runnerUp.teamName)}
        </p>
      ) : null}
      <ol className="border-2 border-line bg-surface text-ink">
        {f.top.map((row) => (
          <li
            key={row.rank}
            className={`flex items-center gap-3 border-b border-line-soft px-3 py-1.5 last:border-b-0 ${
              row.rank === 1 ? "bg-accent text-on-accent" : ""
            }`}
          >
            <span className="w-4 text-sm font-bold">{row.rank}</span>
            <span className="flex-1">
              <span className="block text-sm font-bold">{row.teamName}</span>
              <span className="block text-xs opacity-75">{row.managerName}</span>
            </span>
            {row.isMine ? (
              <span className="bg-hero px-1.5 py-0.5 text-[11px] font-bold text-accent">
                {copy.fantasyKing.you}
              </span>
            ) : null}
            <span className="w-9 text-right text-sm font-bold">{row.points}</span>
          </li>
        ))}
      </ol>
    </SlideBody>
  );
}

export function ArmbandSlide({ season }: { season: WrappedSeason }): React.JSX.Element {
  const f = season.fantasy;
  const max = Math.max(1, ...f.topScorers.map((row) => row.points));
  return (
    <SlideBody>
      <Display className="text-[44px] text-accent">{copy.armband.title}</Display>
      {f.mostCaptained ? (
        <PhotoFact
          person={f.mostCaptained.player}
          value={String(f.mostCaptained.count)}
          text={copy.armband.captained(f.mostCaptained.player.name, f.mostCaptained.share)}
        />
      ) : null}
      {f.bestCaptainHaul ? <HaulFact haul={f.bestCaptainHaul} /> : null}
      <p className="mt-1 text-xs font-bold tracking-[0.15em] opacity-80">
        {copy.armband.topScorers}
      </p>
      <ul className="flex flex-col gap-1.5">
        {f.topScorers.map((row) => (
          <li key={row.name} className="flex items-center gap-3 text-sm">
            <span className="w-20 truncate font-bold">{row.name}</span>
            <span className="h-4 flex-1 bg-on-hero/15">
              <span
                className="block h-4 bg-accent"
                style={{ width: `${Math.round((row.points / max) * 100)}%` }}
              />
            </span>
            <span className="w-8 text-right font-bold">{row.points}</span>
          </li>
        ))}
      </ul>
    </SlideBody>
  );
}

function HaulFact({
  haul,
}: {
  haul: NonNullable<WrappedFantasyLeague["bestCaptainHaul"]>;
}): React.JSX.Element {
  return (
    <PhotoFact
      person={haul.player}
      value={copy.teamOfSeason.pts(haul.points)}
      text={copy.armband.haul({ ...haul, name: haul.player.name })}
    />
  );
}

function PhotoFact({
  person,
  value,
  text,
}: {
  person: { name: string; photoUrl: string | null; teamColor: string | null };
  value: string;
  text: string;
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-4">
      <WrappedPhoto
        name={person.name}
        photoUrl={person.photoUrl}
        teamColor={person.teamColor}
        className="size-[76px]"
      />
      <div>
        <p className="font-display text-5xl leading-none uppercase">{value}</p>
        <p className="mt-1 text-sm leading-snug">{text}</p>
      </div>
    </div>
  );
}

export function MarketSlide({ season }: { season: WrappedSeason }): React.JSX.Element {
  const m = season.fantasy.market;
  return (
    <SlideBody>
      <Display className="text-[52px]">
        {copy.market.title[0]}
        <br />
        {copy.market.title[1]}
      </Display>
      <div className="grid grid-cols-2 gap-2.5">
        <StatTile tone="light" value={m.transfers} label={copy.market.transfers} />
        <StatTile tone="light" value={`−${m.hitPoints}`} label={copy.market.hits} />
        {m.mostIn ? (
          <StatTile tone="light" value={m.mostIn.name} label={copy.market.mostIn(m.mostIn.count)} />
        ) : null}
        {m.mostOut ? (
          <StatTile
            tone="light"
            value={m.mostOut.name}
            label={copy.market.mostOut(m.mostOut.count)}
          />
        ) : null}
        <StatTile tone="light" value={m.neverTransferred} label={copy.market.never} />
        {m.bestGameweek ? (
          <StatTile
            tone="light"
            value={m.bestGameweek.points}
            label={copy.market.bestWeek(m.bestGameweek.teamName, m.bestGameweek.gameweek)}
          />
        ) : null}
      </div>
      <p className="text-[15px] leading-snug">
        {m.benchRegret ? copy.market.bench(m.benchRegret.teamName, m.benchRegret.points) : null}
        {m.busiest && m.busiest.hitPoints > 0
          ? copy.market.busiest(m.busiest.teamName, m.busiest.transfers, m.busiest.hitPoints)
          : null}
      </p>
    </SlideBody>
  );
}
