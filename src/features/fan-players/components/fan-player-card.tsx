import { DEFAULT_TEAM_COLOR } from "@/config/team-colors";
import { fanPlayerPath } from "@/features/fan";
import { PlayerAvatar } from "@/ui/player-avatar";
import { SoftNavLink } from "@/ui/soft-nav-link";

import { fanPlayersCopy } from "../copy";
import type { FanPlayerListItem } from "../domain/filter-fan-players";
import { formatFantasyPrice } from "../domain/format-fantasy-price";

/** Roster card: club-colour band with photo and position, then name, club, price and points. */
export function PlayerCard({ player }: { player: FanPlayerListItem }): React.JSX.Element {
  const color = player.teamColor ?? DEFAULT_TEAM_COLOR;
  return (
    <SoftNavLink
      href={fanPlayerPath(player.id)}
      className="flex h-full flex-col overflow-hidden rounded-card border-2 border-line bg-surface shadow-offset transition-transform active:translate-0.5"
    >
      <div
        className="relative flex h-24 items-end overflow-hidden px-3 pb-2.5 sm:h-28"
        style={{ backgroundColor: color }}
      >
        <span className="relative z-10 bg-hero px-2 py-0.5 text-xs font-bold text-on-hero">
          {fanPlayersCopy.position(player.position)}
        </span>
        <span className="absolute right-2 -bottom-1 border-2 border-line">
          <PlayerAvatar name={player.name} photoUrl={player.photoUrl} size="lg" />
        </span>
      </div>
      <div className="flex flex-1 flex-col border-t-2 border-line p-3">
        <p className="truncate font-display text-2xl leading-tight uppercase">{player.name}</p>
        <p className="truncate text-sm text-muted">{player.teamName ?? fanPlayersCopy.noClub}</p>
        <div className="mt-2 flex items-baseline justify-between gap-2 text-sm text-muted">
          <span>
            {fanPlayersCopy.cardPrice}{" "}
            <b className="text-base text-ink">{formatFantasyPrice(player.priceMillions ?? 0)}</b>
          </span>
          <span>
            {fanPlayersCopy.cardPoints} <b className="text-base text-ink">{player.points ?? 0}</b>
          </span>
        </div>
      </div>
    </SoftNavLink>
  );
}
