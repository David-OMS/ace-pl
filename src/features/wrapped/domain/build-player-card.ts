import { possessive } from "../copy";
import type { WrappedCard, WrappedPlayer, WrappedStat } from "../types";

export type CardContext = {
  tags: ReadonlyMap<string, string>;
  teamGoals: ReadonlyMap<string, number>;
  teamConceded: ReadonlyMap<string, number>;
  bestDefence: string | null;
};

type Body = { headline: WrappedStat; stats: WrappedStat[]; line: string };

/** One player's Wrapped card: a headline number, three stats and a sentence. */
export function buildPlayerCard(player: WrappedPlayer, context: CardContext): WrappedCard {
  const body = cardBody(player, context);
  return {
    playerId: player.id,
    name: player.name,
    position: player.position,
    teamName: player.teamName,
    teamColor: player.teamColor,
    photoUrl: player.photoUrl,
    tag: context.tags.get(player.id) ?? null,
    ...body,
  };
}

function cardBody(player: WrappedPlayer, context: CardContext): Body {
  if (player.position === "GK" && player.saves > 0) return keeperBody(player);
  if (player.goals > 0) return scorerBody(player, context);
  if (player.assists > 0) return creatorBody(player);
  return grafterBody(player, context);
}

const stat = (value: number | string, label: string): WrappedStat => ({
  value: String(value),
  label,
});

function keeperBody(player: WrappedPlayer): Body {
  const perGame = player.apps > 0 ? (player.saves / player.apps).toFixed(1) : "0";
  return {
    headline: stat(player.saves, "Saves"),
    stats: [stat(player.apps, "Apps"), stat(perGame, "Saves/game"), fantasy(player)],
    line: `${player.saves} saves in ${player.apps} games${forTeam(player)}.`,
  };
}

function scorerBody(player: WrappedPlayer, context: CardContext): Body {
  const teamGoals = player.teamName ? (context.teamGoals.get(player.teamName) ?? 0) : 0;
  const involved = player.goals + player.assists;
  const line =
    teamGoals === 0
      ? `${player.goals} goals in ${player.apps} games.`
      : player.assists > 0
        ? `Scored or set up ${involved} of ${possessive(player.teamName ?? "")} ${teamGoals} goals.`
        : `Scored ${player.goals} of ${possessive(player.teamName ?? "")} ${teamGoals} goals.`;
  return {
    headline: stat(player.goals, player.goals === 1 ? "Goal" : "Goals"),
    stats: [stat(player.assists, "Assists"), stat(player.motm, "MOTM"), stat(player.apps, "Apps")],
    line,
  };
}

function creatorBody(player: WrappedPlayer): Body {
  return {
    headline: stat(player.assists, player.assists === 1 ? "Assist" : "Assists"),
    stats: [stat(player.apps, "Apps"), stat(player.motm, "MOTM"), fantasy(player)],
    line: `Set up ${player.assists} ${player.assists === 1 ? "goal" : "goals"}${forTeam(player)}.`,
  };
}

function grafterBody(player: WrappedPlayer, context: CardContext): Body {
  const cards = player.yellowCards + player.redCards;
  return {
    headline: stat(player.fantasyPoints, "Fantasy pts"),
    stats: [stat(player.apps, "Apps"), stat(cards, "Cards"), stat(player.owners, "Owners")],
    line: defenceLine(player, context) ?? `${player.apps} appearances${forTeam(player)}.`,
  };
}

function defenceLine(player: WrappedPlayer, context: CardContext): string | null {
  if (player.position !== "DEF" || !player.teamName) return null;
  const conceded = context.teamConceded.get(player.teamName);
  if (conceded === undefined) return null;
  if (context.bestDefence === player.teamName) {
    return `${player.teamName} had the best defence in the league: ${conceded} conceded.`;
  }
  return `${player.teamName} conceded ${conceded} goals all season.`;
}

function fantasy(player: WrappedPlayer): WrappedStat {
  return stat(player.fantasyPoints, "Fantasy pts");
}

function forTeam(player: WrappedPlayer): string {
  return player.teamName ? ` for ${player.teamName}` : "";
}
