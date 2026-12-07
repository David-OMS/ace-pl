"use client";

import { useMemo, useState } from "react";

import type { PlayerPosition } from "@/config/player-positions";
import type { LeaderboardMetric } from "@/features/leaderboards";
import { TextField } from "@/ui/text-field";

import { fanPlayersCopy } from "../copy";
import { filterFanPlayers, type FanPlayerListItem } from "../domain/filter-fan-players";
import { sortFanPlayers, type FanPlayerSort } from "../domain/sort-fan-players";
import type { FanLeaderboardRow } from "../queries/build-fan-player-stats";
import { PlayerCard } from "./fan-player-card";
import { MyRosterCard, type MyRosterPlayer } from "./my-roster-card";
import { PlayerLeaderboardPanel } from "./player-leaderboard-panel";
import { PositionTabs, SortSelect } from "./roster-controls";

type View = "roster" | "stats";

type FanPlayersListScreenProps = {
  players: readonly FanPlayerListItem[];
  boards: Record<LeaderboardMetric, FanLeaderboardRow[]>;
  initialView?: View;
  me?: MyRosterPlayer | null;
};

export function FanPlayersListScreen({
  players,
  boards,
  initialView = "roster",
  me = null,
}: FanPlayersListScreenProps): React.JSX.Element {
  const [view, setView] = useState<View>(initialView);
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => filterFanPlayers(players, query), [players, query]);

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <h1 className="font-display text-4xl leading-none uppercase sm:text-5xl">
        {fanPlayersCopy.title}
      </h1>
      <div className="flex gap-2">
        <ViewChip
          label={fanPlayersCopy.viewRoster}
          active={view === "roster"}
          onClick={() => setView("roster")}
        />
        <ViewChip
          label={fanPlayersCopy.viewStats}
          active={view === "stats"}
          onClick={() => setView("stats")}
        />
      </div>
      {view === "stats" ? (
        <>
          <p className="text-sm text-muted">{fanPlayersCopy.statsScope}</p>
          <PlayerLeaderboardPanel boards={boards} />
        </>
      ) : (
        <>
          {me ? <MyRosterCard player={me} /> : null}
          <RosterList
            players={players}
            filtered={filtered}
            query={query}
            onQuery={setQuery}
            excludeId={me?.id ?? null}
            heading={me ? fanPlayersCopy.otherPlayers : null}
          />
        </>
      )}
    </div>
  );
}

function RosterList(args: {
  players: readonly FanPlayerListItem[];
  filtered: readonly FanPlayerListItem[];
  query: string;
  onQuery: (value: string) => void;
  excludeId: string | null;
  heading: string | null;
}): React.JSX.Element {
  const [position, setPosition] = useState<PlayerPosition | null>(null);
  const [sort, setSort] = useState<FanPlayerSort>("position");
  const pool = args.players.filter((player) => player.id !== args.excludeId);
  const visible = sortFanPlayers(
    args.filtered.filter(
      (player) => player.id !== args.excludeId && (!position || player.position === position),
    ),
    sort,
  );

  return (
    <>
      {args.heading ? <h2 className="font-display text-lg uppercase">{args.heading}</h2> : null}
      <TextField
        label={fanPlayersCopy.searchLabel}
        name="player-search"
        value={args.query}
        onChange={(event) => args.onQuery(event.target.value)}
        placeholder={fanPlayersCopy.searchPlaceholder}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <PositionTabs value={position} onChange={setPosition} />
        <SortSelect value={sort} onChange={setSort} />
      </div>
      {pool.length === 0 ? (
        <p className="text-sm text-muted">{fanPlayersCopy.emptyRoster}</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-muted">{fanPlayersCopy.emptySearch}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
          {visible.map((player) => (
            <li key={player.id}>
              <PlayerCard player={player} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function ViewChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border-2 px-3 py-1.5 text-[0.6875rem] font-extrabold tracking-wide uppercase ${
        active ? "border-line bg-accent text-on-accent" : "border-line-soft bg-surface text-muted"
      }`}
    >
      {label}
    </button>
  );
}
