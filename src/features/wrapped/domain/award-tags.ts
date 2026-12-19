import type { WrappedPlayer } from "../types";

type Award = { tag: string; value: (player: WrappedPlayer) => number };

const AWARDS: readonly Award[] = [
  { tag: "Golden Boot", value: (player) => player.goals },
  { tag: "Playmaker", value: (player) => player.assists },
  { tag: "Golden Glove", value: (player) => player.saves },
  { tag: "Mr. MOTM", value: (player) => player.motm },
  { tag: "Most cards", value: (player) => player.yellowCards + player.redCards },
];

/**
 * Each player's headline award, if any: the stat leaders (ties share it), then
 * the fantasy favourite and each club's top scorer.
 */
export function buildAwardTags(
  players: readonly WrappedPlayer[],
  extra: { mostCaptainedId: string | null },
): Map<string, string> {
  const tags = new Map<string, string>();
  const give = (id: string | null, tag: string) => {
    if (id && !tags.has(id)) tags.set(id, tag);
  };
  for (const award of AWARDS) {
    const best = Math.max(0, ...players.map(award.value));
    if (best === 0) continue;
    for (const player of players) if (award.value(player) === best) give(player.id, award.tag);
  }
  give(extra.mostCaptainedId, "Most captained");
  for (const [team, id] of clubTopScorers(players)) give(id, `${team} top scorer`);
  return tags;
}

function clubTopScorers(players: readonly WrappedPlayer[]): Map<string, string> {
  const top = new Map<string, WrappedPlayer>();
  for (const player of players) {
    if (!player.teamName || player.goals === 0) continue;
    const current = top.get(player.teamName);
    if (!current || player.goals > current.goals) top.set(player.teamName, player);
  }
  return new Map([...top].map(([team, player]) => [team, player.id]));
}
