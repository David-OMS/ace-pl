import { SHARE_IMAGE_COLORS as C } from "@/config/share-image";
import { WRAPPED } from "@/config/wrapped";
import { ShareKitShirt } from "@/features/fantasy";
import { textInkForBackground } from "@/theme/crest-ink";

import { wrappedCopy as copy } from "../copy";
import type { WrappedCard } from "../types";

/** Satori markup for a player's Wrapped PNG (every multi-child div needs display:flex). */
export function WrappedShareImage({ card }: { card: WrappedCard }): React.JSX.Element {
  const background = card.teamColor ?? C.paper;
  const ink = textInkForBackground(background);
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: 72,
        background,
        color: ink,
        fontFamily: "sans-serif",
      }}
    >
      <div style={{ display: "flex", fontSize: 30, fontWeight: 800, letterSpacing: 4 }}>
        {copy.image.brand}
      </div>
      <Portrait card={card} />
      <div
        style={{ display: "flex", fontSize: 150, fontWeight: 900, lineHeight: 1, marginTop: 40 }}
      >
        {card.name.toUpperCase()}
      </div>
      <div style={{ display: "flex", fontSize: 40, fontWeight: 800, marginTop: 12 }}>
        {`${(card.teamName ?? "").toUpperCase()} · ${card.position}`}
      </div>
      {card.tag ? <Tag text={card.tag} /> : null}
      <Headline card={card} />
      <StatsRow card={card} ink={ink} />
      <div style={{ display: "flex", fontSize: 38, lineHeight: 1.35, marginTop: 28 }}>
        {card.line}
      </div>
      <div
        style={{ display: "flex", fontSize: 28, fontWeight: 800, marginTop: 40, letterSpacing: 3 }}
      >
        {`SEASON ${WRAPPED.seasonLabel}`}
      </div>
    </div>
  );
}

function Portrait({ card }: { card: WrappedCard }): React.JSX.Element {
  const box = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 936,
    height: 620,
    marginTop: 40,
    border: `8px solid ${C.ink}`,
    background: C.ink,
  } as const;
  if (!card.photoUrl) {
    return (
      <div style={box}>
        <ShareKitShirt color={card.teamColor} width={420} />
      </div>
    );
  }
  return (
    <div style={box}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Satori only renders plain <img> */}
      <img
        alt=""
        src={card.photoUrl}
        width={920}
        height={604}
        style={{ objectFit: "cover", objectPosition: "center 30%" }}
      />
    </div>
  );
}

function Tag({ text }: { text: string }): React.JSX.Element {
  return (
    <div style={{ display: "flex", marginTop: 24 }}>
      <div
        style={{
          display: "flex",
          background: C.lime,
          color: C.ink,
          fontSize: 34,
          fontWeight: 800,
          padding: "8px 20px",
        }}
      >
        {text.toUpperCase()}
      </div>
    </div>
  );
}

function Headline({ card }: { card: WrappedCard }): React.JSX.Element {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 24, flexGrow: 1, marginTop: 20 }}>
      <div style={{ display: "flex", fontSize: 300, fontWeight: 900, lineHeight: 0.85 }}>
        {card.headline.value}
      </div>
      <div style={{ display: "flex", fontSize: 64, fontWeight: 900, paddingBottom: 18 }}>
        {card.headline.label.toUpperCase()}
      </div>
    </div>
  );
}

function StatsRow({ card, ink }: { card: WrappedCard; ink: string }): React.JSX.Element {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        borderTop: `6px solid ${ink}`,
        marginTop: 28,
        paddingTop: 20,
        fontSize: 40,
        fontWeight: 800,
      }}
    >
      {card.stats.map((item) => (
        <div key={item.label} style={{ display: "flex" }}>
          {`${item.value} ${item.label.toUpperCase()}`}
        </div>
      ))}
    </div>
  );
}
