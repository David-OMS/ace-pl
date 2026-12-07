import { SHARE_IMAGE_COLORS as C } from "@/config/share-image";

import type { FantasyGameweekPickView } from "../queries/get-fantasy-team-gameweek";
import { ShareKitShirt } from "./share-kit-shirt";

export type FantasyShareCardData = {
  teamName: string;
  ownerName: string;
  gameweekLabel: string;
  gameweekPoints: number;
  totalPoints: number;
  picks: readonly FantasyGameweekPickView[];
};

const LINES = ["FWD", "MID", "DEF", "GK"] as const;

/** Satori markup for the squad share image (every multi-child div needs display:flex). */
export function FantasyShareCard({ data }: { data: FantasyShareCardData }): React.JSX.Element {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        background: C.paper,
        color: C.ink,
        fontFamily: "sans-serif",
      }}
    >
      <ShareTopBar label={data.gameweekLabel} />
      <ShareSummary data={data} />
      <Pitch starters={data.picks.filter((pick) => !pick.isBench)} />
      <ShareBench bench={data.picks.filter((pick) => pick.isBench)} />
    </div>
  );
}

function Pitch({ starters }: { starters: readonly FantasyGameweekPickView[] }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-around",
        flexGrow: 1,
        margin: "0 56px",
        padding: "12px 0",
        border: `6px solid ${C.ink}`,
        borderBottom: "none",
        backgroundImage: `repeating-linear-gradient(180deg, ${C.grass} 0px, ${C.grass} 70px, ${C.grassAlt} 70px, ${C.grassAlt} 140px)`,
      }}
    >
      {LINES.map((line) => (
        <div key={line} style={{ display: "flex", justifyContent: "center", gap: 36 }}>
          {starters
            .filter((pick) => pick.position === line)
            .map((pick) => (
              <PlayerChip key={pick.playerId} pick={pick} />
            ))}
        </div>
      ))}
    </div>
  );
}

function PlayerChip({ pick, dark = false }: { pick: FantasyGameweekPickView; dark?: boolean }) {
  const points = pick.inXi ? pick.appliedPoints : pick.rawPoints;
  const badge = pick.isCaptain ? " (C)" : pick.isVice ? " (V)" : "";
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 200 }}>
      <ShareKitShirt color={pick.clubColor} width={dark ? 64 : 104} />
      <div
        style={{
          display: "flex",
          fontSize: 28,
          fontWeight: 800,
          background: dark ? C.paper : C.ink,
          color: dark ? C.ink : C.white,
          padding: "4px 12px",
          marginTop: 4,
          maxWidth: 200,
          overflow: "hidden",
        }}
      >
        {`${pick.name.split(" ")[0] ?? pick.name}${badge}`}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 30,
          fontWeight: 800,
          background: C.lime,
          color: C.ink,
          padding: "2px 14px",
        }}
      >
        {`${points} pt${points === 1 ? "" : "s"}`}
      </div>
    </div>
  );
}

function ShareTopBar({ label }: { label: string }): React.JSX.Element {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: C.lime,
        padding: "28px 56px",
        borderBottom: `6px solid ${C.ink}`,
      }}
    >
      <div style={{ display: "flex", fontSize: 44, fontWeight: 800 }}>ACE BALLERZ FANTASY</div>
      <div
        style={{
          display: "flex",
          fontSize: 40,
          fontWeight: 800,
          background: C.ink,
          color: C.lime,
          padding: "6px 18px",
        }}
      >
        {label}
      </div>
    </div>
  );
}

function ShareSummary({ data }: { data: FantasyShareCardData }): React.JSX.Element {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-end",
        padding: "28px 56px 24px",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
        <div style={{ display: "flex", fontSize: 30, color: C.muted, fontWeight: 700 }}>
          {data.ownerName}
        </div>
        <div style={{ display: "flex", fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>
          {data.teamName}
        </div>
        <div
          style={{ display: "flex", fontSize: 30, fontWeight: 700, marginTop: 8 }}
        >{`Total ${data.totalPoints} pts`}</div>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          background: C.ink,
          color: C.lime,
          padding: "16px 28px",
          boxShadow: `10px 10px 0 ${C.hot}`,
        }}
      >
        <div style={{ display: "flex", fontSize: 120, fontWeight: 800, lineHeight: 1 }}>
          {String(data.gameweekPoints)}
        </div>
        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: C.white }}>POINTS</div>
      </div>
    </div>
  );
}

function ShareBench({ bench }: { bench: readonly FantasyGameweekPickView[] }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 24,
        padding: "16px 56px",
        background: C.white,
        borderTop: `6px solid ${C.ink}`,
      }}
    >
      <div style={{ display: "flex", fontSize: 26, fontWeight: 700, color: C.muted }}>BENCH</div>
      {bench.map((pick) => (
        <PlayerChip key={pick.playerId} pick={pick} dark />
      ))}
    </div>
  );
}
