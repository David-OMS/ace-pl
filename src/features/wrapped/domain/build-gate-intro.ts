import type { Route } from "next";

import { wrappedCopy as copy } from "../copy";
import type { WrappedGateIntro, WrappedSeason, WrappedViewer } from "../types";

/** One line about the viewer's season (or the league's, for visitors). */
export function buildGateIntro(
  season: WrappedSeason,
  viewer: WrappedViewer,
  signInHref: Route | null,
): WrappedGateIntro {
  const card = viewer.card;
  const fantasy = viewer.fantasy
    ? copy.gate.fantasyLine(viewer.fantasy.teamName, copy.ordinal(viewer.fantasy.rank))
    : "";
  return {
    name: viewer.firstName,
    photoUrl: card?.photoUrl ?? null,
    teamColor: card?.teamColor ?? null,
    line: card
      ? `${playerSummary(card)}.${fantasy} Let's look back.`
      : signInHref
        ? visitorLine(season)
        : `${fantasy.trim() || "Here's how the season went."} Let's look back.`,
    signInHref,
  };
}

function playerSummary(card: NonNullable<WrappedViewer["card"]>): string {
  const headline = `${card.headline.value} ${card.headline.label.toLowerCase()}`;
  return [card.teamName, headline, card.tag].filter(Boolean).join(" · ");
}

function visitorLine(season: WrappedSeason): string {
  const n = season.numbers;
  return copy.gate.visitorLine(n);
}
