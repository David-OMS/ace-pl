import { WrappedPhoto } from "@/features/wrapped";

import { totsVoteCopy as copy } from "../copy";
import { TOTS_LINES } from "../domain/formation-slots";
import type { TotsResult } from "../types";

/** After the reveal: every player who got a vote, by position. */
export function TotsResultsList({ result }: { result: TotsResult }): React.JSX.Element {
  const winners = new Set(result.winners.map((player) => player.id));
  return (
    <section aria-labelledby="tots-every-vote" className="flex flex-col gap-3">
      <h2 id="tots-every-vote" className="font-display text-3xl uppercase">
        {copy.results.title}
      </h2>
      {[...TOTS_LINES].reverse().map((line) => (
        <div key={line} className="border-2 border-line bg-surface">
          <p className="border-b-2 border-line bg-hero px-3 py-1 text-sm font-bold text-on-hero">
            {line}
          </p>
          <ul>
            {result.standings[line].map((player) => (
              <li
                key={player.id}
                className="flex items-center gap-3 border-b border-line-soft px-3 py-2 last:border-b-0"
              >
                <WrappedPhoto
                  name={player.name}
                  photoUrl={player.photoUrl}
                  teamColor={player.teamColor}
                  className="size-10"
                />
                <span className="flex-1 font-bold">
                  {player.name}
                  <span className="block text-sm font-normal text-muted">{player.teamName}</span>
                </span>
                <span
                  className={`px-2 py-0.5 text-sm font-bold ${winners.has(player.id) ? "bg-accent text-on-accent" : ""}`}
                >
                  {copy.results.votes(player.votes)} · {copy.share(player.share)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
