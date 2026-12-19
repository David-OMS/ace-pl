import { isLightBackground, textInkForBackground } from "@/theme/crest-ink";

import type { WrappedSeason, WrappedViewer } from "../types";
import { MyCardSlide } from "./slide-my-card";
import { MyFantasySlide } from "./slide-my-fantasy";
import { PickBallerSlide } from "./slide-pick-baller";
import { TeamOfSeasonSlide } from "./slide-team-of-season";
import { ArmbandSlide, FantasyKingSlide, MarketSlide } from "./slides-fantasy";
import { ChampionsSlide, GoldenBootSlide, IntroSlide, NumbersSlide } from "./slides-league";

export type StorySlide = {
  key: string;
  /** Tailwind background + text classes. */
  tone: string;
  /** Inline colours when the slide takes a team's colour. */
  style?: React.CSSProperties;
  /** Light slides draw the progress bar in dark ink. */
  light: boolean;
  node: React.ReactNode;
};

type Entry = StorySlide & { when: boolean };

type Look = { tone: string; light: boolean };

const DARK: Look = { tone: "bg-hero text-on-hero", light: false };
const LIME: Look = { tone: "bg-accent text-on-accent", light: true };
const HOT: Look = { tone: "bg-hot text-on-hot", light: false };
const HAZARD: Look = { tone: "bg-hazard text-hazard-alt", light: true };
const PITCH: Look = { tone: "bg-pitch text-on-hero", light: false };

/** The story in order, leaving out slides there's no data for. */
export function buildSlides(season: WrappedSeason, viewer: WrappedViewer): StorySlide[] {
  const s = { season };
  const entries: Entry[] = [
    entry("intro", LIME, <IntroSlide {...s} viewer={viewer} />),
    entry("numbers", DARK, <NumbersSlide {...s} />),
    championsEntry(season),
    entry("boot", HOT, season.goldenBoot ? <GoldenBootSlide {...s} /> : null),
    entry("king", PITCH, season.fantasy.top.length > 0 ? <FantasyKingSlide {...s} /> : null),
    entry("tots", DARK, season.teamOfSeason ? <TeamOfSeasonSlide {...s} /> : null),
    entry("armband", DARK, <ArmbandSlide {...s} />),
    entry("market", HAZARD, <MarketSlide {...s} />),
    myFantasyEntry(season, viewer),
    entry(
      "pick",
      DARK,
      season.cards.length > 0 ? <PickBallerSlide {...s} viewer={viewer} /> : null,
    ),
    entry("card", LIME, viewer.card ? <MyCardSlide card={viewer.card} /> : null),
  ];
  return entries.filter((item) => item.when);
}

function entry(key: string, look: Look, node: React.ReactNode): Entry {
  return { key, ...look, node, when: node !== null };
}

function championsEntry(season: WrappedSeason): Entry {
  const champ = season.table[0];
  if (!champ) return entry("champions", DARK, null);
  const look = { tone: "", light: isLightBackground(champ.teamColor) };
  return {
    ...entry("champions", look, <ChampionsSlide season={season} />),
    style: { background: champ.teamColor, color: textInkForBackground(champ.teamColor) },
  };
}

function myFantasyEntry(season: WrappedSeason, viewer: WrappedViewer): Entry {
  if (!viewer.fantasy) return entry("mine", DARK, null);
  const mine = season.fantasy.top.find((row) => row.isMine);
  const manager = mine ? mine.managerName : (viewer.firstName ?? "");
  return entry("mine", DARK, <MyFantasySlide fantasy={viewer.fantasy} managerName={manager} />);
}
