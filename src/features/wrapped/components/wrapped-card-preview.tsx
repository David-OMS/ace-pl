import { crestInkForBackground } from "@/theme/crest-ink";

import { wrappedCopy as copy } from "../copy";
import type { WrappedCard } from "../types";
import { WrappedPhoto } from "./wrapped-photo";

/** On-screen version of the downloadable card (the PNG is drawn separately). */
export function WrappedCardPreview({ card }: { card: WrappedCard }): React.JSX.Element {
  const background = card.teamColor ?? undefined;
  const ink = card.teamColor ? crestInkForBackground(card.teamColor) : undefined;
  return (
    <div
      className="flex h-[444px] w-[250px] flex-col gap-2 border-2 border-line bg-surface p-[18px] text-ink shadow-[6px_6px_0_var(--color-line)]"
      style={{ background, color: ink }}
    >
      <p className="text-[10px] font-bold tracking-[0.15em]">{copy.image.brand}</p>
      <WrappedPhoto
        name={card.name}
        photoUrl={card.photoUrl}
        teamColor={null}
        className="mt-1 h-[150px] w-full"
      />
      <p className="mt-1 font-display text-[40px] leading-[0.92] uppercase">{card.name}</p>
      <p className="text-xs font-bold uppercase">
        {card.teamName ?? ""} · {card.position}
      </p>
      <div className="flex flex-1 items-end gap-2">
        <span className="font-display text-[92px] leading-[0.8]">{card.headline.value}</span>
        <span className="font-display text-xl uppercase">{card.headline.label}</span>
      </div>
      <div className="flex justify-between border-t-2 border-current pt-2 text-xs font-bold">
        {card.stats.map((item) => (
          <span key={item.label}>
            {item.value} {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
