"use client";

import { useId, useState } from "react";

import { WRAPPED } from "@/config/wrapped";

import { wrappedCopy as copy } from "../copy";
import type { WrappedCard, WrappedSeason, WrappedViewer } from "../types";
import { CardDownloadActions } from "./card-download-actions";
import { Display, SlideBody } from "./slide-parts";
import { WrappedPhoto } from "./wrapped-photo";

const CHIP = "pointer-events-auto min-h-10 border-2 px-3 text-[13px] font-bold";

/** Your own card first, then suggestions, then anyone from the full list. */
export function PickBallerSlide({
  season,
  viewer,
}: {
  season: WrappedSeason;
  viewer: WrappedViewer;
}): React.JSX.Element | null {
  const mine = viewer.card;
  const byId = new Map(season.cards.map((card) => [card.playerId, card]));
  const suggestions = season.recommended
    .filter((id) => id !== mine?.playerId)
    .slice(0, WRAPPED.recommendedCount)
    .flatMap((id) => byId.get(id) ?? []);
  const [pickedId, setPickedId] = useState(mine?.playerId ?? suggestions[0]?.playerId ?? "");
  const picked = byId.get(pickedId);
  if (!picked) return null;
  const chip = (card: WrappedCard, label = card.name) => (
    <button
      key={card.playerId}
      type="button"
      aria-pressed={card.playerId === pickedId}
      onClick={() => setPickedId(card.playerId)}
      className={`${CHIP} ${
        card.playerId === pickedId
          ? "border-accent bg-accent text-on-accent"
          : "border-on-hero bg-transparent"
      }`}
    >
      {label}
    </button>
  );
  return (
    <SlideBody align="start">
      <Display className="text-[34px] text-accent">{copy.picker.title}</Display>
      {mine ? (
        <ChipGroup label={copy.picker.you}>
          {chip(mine, `${mine.name}${copy.picker.youSuffix}`)}
        </ChipGroup>
      ) : null}
      <ChipGroup label={copy.picker.recommended}>{suggestions.map((card) => chip(card))}</ChipGroup>
      <EveryoneSelect cards={season.cards} value={pickedId} onPick={setPickedId} />
      <PickedCard card={picked} />
    </SlideBody>
  );
}

function ChipGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[11px] font-bold tracking-[0.15em] opacity-70">{label}</p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function EveryoneSelect(props: {
  cards: readonly WrappedCard[];
  value: string;
  onPick: (id: string) => void;
}) {
  const id = useId();
  const sorted = [...props.cards].sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="pointer-events-auto flex items-center gap-2 text-sm">
      <label htmlFor={id} className="font-bold whitespace-nowrap">
        {copy.picker.everyone}
      </label>
      <select
        id={id}
        value={props.value}
        onChange={(event) => props.onPick(event.target.value)}
        className="min-h-10 flex-1 border-2 border-on-hero bg-hero px-2 font-bold text-on-hero"
      >
        {sorted.map((card) => (
          <option key={card.playerId} value={card.playerId}>
            {card.name}
            {card.teamName ? ` · ${card.teamName}` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}

function PickedCard({ card }: { card: WrappedCard }): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col justify-center gap-2.5">
      <div className="flex items-center gap-3.5">
        <WrappedPhoto
          name={card.name}
          photoUrl={card.photoUrl}
          teamColor={card.teamColor}
          className="size-[84px]"
        />
        <div>
          <Display className="text-[42px]">{card.name}</Display>
          <p className="text-sm opacity-80">
            {card.teamName ?? ""} · {card.position}
          </p>
        </div>
      </div>
      {card.tag ? (
        <p className="self-start bg-accent px-2.5 py-1 text-[13px] font-bold text-on-accent">
          {card.tag}
        </p>
      ) : null}
      <p className="flex items-baseline gap-3">
        <span className="font-display text-[88px] leading-[0.9]">{card.headline.value}</span>
        <span className="font-display text-2xl uppercase">{card.headline.label}</span>
      </p>
      <div className="grid grid-cols-3 gap-2">
        {card.stats.map((item) => (
          <div key={item.label} className="border-2 border-on-hero p-2.5">
            <p className="font-display text-3xl leading-none">{item.value}</p>
            <p className="text-xs opacity-80">{item.label}</p>
          </div>
        ))}
      </div>
      <p className="leading-snug">{card.line}</p>
      <CardDownloadActions
        playerId={card.playerId}
        name={card.name}
        variant="single"
        label={copy.picker.download(card.name)}
      />
    </div>
  );
}
