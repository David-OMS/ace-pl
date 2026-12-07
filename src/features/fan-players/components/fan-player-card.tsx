import { DEFAULT_TEAM_COLOR } from "@/config/team-colors";
import { fanPlayerPath } from "@/features/fan";
import { crestInkForBackground } from "@/theme/crest-ink";
import { PlayerAvatar } from "@/ui/player-avatar";
import { SoftNavLink } from "@/ui/soft-nav-link";

import { fanPlayersCopy } from "../copy";
import type { FanPlayerListItem } from "../domain/filter-fan-players";

/** Roster card: team colour across the top, photo and position chip, name and club below. */
export function PlayerCard({ player }: { player: FanPlayerListItem }): React.JSX.Element {
  const color = player.teamColor ?? DEFAULT_TEAM_COLOR;
  return (
    <SoftNavLink
      href={fanPlayerPath(player.id)}
      className="flex h-full flex-col overflow-hidden rounded-card border-2 border-line bg-surface shadow-offset-sm transition-transform active:translate-0.5"
    >
      <div
        className="flex items-end justify-between gap-2 px-3 pt-4 pb-3"
        style={{ backgroundColor: color, color: crestInkForBackground(color) }}
      >
        <span className="bg-hero px-2 py-0.5 text-[11px] font-bold text-on-hero">
          {fanPlayersCopy.position(player.position)}
        </span>
        <PlayerAvatar name={player.name} photoUrl={player.photoUrl} size="lg" />
      </div>
      <div className="flex flex-1 flex-col border-t-2 border-line px-3 py-2.5">
        <p className="truncate font-display text-xl leading-tight uppercase">{player.name}</p>
        <p className="truncate text-xs text-muted">{player.teamName ?? "—"}</p>
      </div>
    </SoftNavLink>
  );
}
