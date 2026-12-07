import type { PlayerPosition } from "@/config/player-positions";
import { crestInkForBackground } from "@/theme/crest-ink";
import { PlayerAvatar } from "@/ui/player-avatar";
import { Card } from "@/ui/card";

import { fanPlayersCopy } from "../copy";
import { formatFantasyPrice } from "../domain/format-fantasy-price";

type PlayerDetailHeroProps = {
  name: string;
  position: PlayerPosition;
  photoUrl: string | null;
  priceMillions: number;
  teamName?: string | null;
  teamColor?: string | null;
};

/** Player header on their club colour; the club name sits top right as a bold tag. */
export function PlayerDetailHero({
  name,
  position,
  photoUrl,
  priceMillions,
  teamName = null,
  teamColor = null,
}: PlayerDetailHeroProps): React.JSX.Element {
  const kit = teamColor
    ? { backgroundColor: teamColor, color: crestInkForBackground(teamColor) }
    : {};
  return (
    <Card className="flex items-center gap-4 p-4" style={kit}>
      <span className="shrink-0 border-2 border-line">
        <PlayerAvatar name={name} photoUrl={photoUrl} size="lg" priority />
      </span>
      <div className="flex min-w-0 flex-1 items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="truncate font-display text-xl uppercase">{name}</h1>
          <p className="text-sm font-bold opacity-80">{fanPlayersCopy.position(position)}</p>
          <p className="text-sm font-bold">{formatFantasyPrice(priceMillions)}</p>
        </div>
        {teamName ? (
          <span className="max-w-[50%] truncate border-2 border-line bg-surface px-3 py-1 text-sm font-extrabold tracking-wide text-ink uppercase shadow-offset sm:text-base">
            {teamName}
          </span>
        ) : null}
      </div>
    </Card>
  );
}
