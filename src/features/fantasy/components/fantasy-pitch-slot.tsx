import { NEUTRAL_KIT_COLOR } from "@/config/team-colors";

import { KitShirt } from "@/ui/kit-shirt";
import { pitchSlotToneClasses, type PitchSlotTone } from "./pitch-slot-tone";

type FantasyPitchSlotProps = {
  name: string;
  /** Kept for callers; the pitch draws kit shirts instead of photos. */
  photoUrl?: string | null;
  kitColor?: string | null | undefined;
  badge?: string | null;
  meta?: string | undefined;
  tone?: PitchSlotTone;
  selected?: boolean;
  /** Same-position swap partner while someone else is selected. */
  swapTarget?: boolean;
  dimmed?: boolean;
  onSelect?: (() => void) | undefined;
};

type EmptyPitchSlotProps = {
  label: string;
  tone?: PitchSlotTone;
  onSelect: () => void;
};

// eslint-disable-next-line complexity -- slot chrome variants
export function FantasyPitchSlot({
  name,
  kitColor = null,
  badge = null,
  meta,
  tone = "pitch",
  selected = false,
  swapTarget = false,
  dimmed = false,
  onSelect,
}: FantasyPitchSlotProps): React.JSX.Element {
  const { nameClass, metaClass } = pitchSlotToneClasses(tone);
  const dimClass = dimmed ? "opacity-40" : "";
  const body = (
    <SlotBody
      name={name}
      kitColor={kitColor}
      badge={badge}
      meta={meta}
      nameClass={nameClass}
      metaClass={metaClass}
    />
  );

  const className = `relative flex w-[4.6rem] flex-col items-center sm:w-24 ${dimClass}`;
  if (!onSelect) return <div className={className}>{body}</div>;

  const ringClass = selected
    ? "ring-2 ring-accent ring-offset-2 ring-offset-pitch"
    : swapTarget
      ? "ring-2 ring-hot ring-offset-2 ring-offset-pitch animate-pulse"
      : "";
  return (
    <button type="button" onClick={onSelect} className={`${className} rounded-card ${ringClass}`}>
      {body}
    </button>
  );
}

/** Empty + slot — same tone rules as a filled FantasyPitchSlot. */
export function EmptyPitchSlot({
  label,
  tone = "pitch",
  onSelect,
}: EmptyPitchSlotProps): React.JSX.Element {
  const { emptyClass } = pitchSlotToneClasses(tone);
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative flex w-[4.6rem] flex-col items-center gap-1 sm:w-24 ${tone === "pitch" ? "" : "rounded-card bg-pitch py-1"}`}
    >
      <KitShirt color={null} className="h-11 w-[3.3rem] sm:h-14 sm:w-[4.2rem]" />
      <span className={`w-full truncate text-center text-[0.6875rem] font-bold ${emptyClass}`}>
        {label}
      </span>
    </button>
  );
}

function SlotBody(props: {
  name: string;
  kitColor: string | null;
  badge: string | null;
  meta: string | undefined;
  nameClass: string;
  metaClass: string;
}): React.JSX.Element {
  const { name, kitColor, badge, meta, nameClass, metaClass } = props;
  return (
    <>
      <div className="relative">
        <KitShirt
          color={kitColor ?? NEUTRAL_KIT_COLOR}
          className="h-11 w-[3.3rem] drop-shadow-[0_3px_0_rgb(0_0_0_/_0.35)] sm:h-14 sm:w-[4.2rem]"
        />
        {badge ? (
          <span className="absolute -top-1 -right-1.5 grid size-5 place-items-center border-2 border-hero bg-accent text-[0.6875rem] font-bold text-on-accent">
            {badge}
          </span>
        ) : null}
      </div>
      <p
        className={`max-w-full truncate px-1.5 py-px text-center text-xs font-bold sm:text-xs ${nameClass}`}
      >
        {name}
      </p>
      {meta ? (
        <p
          className={`max-w-full truncate px-1.5 text-center text-[0.6875rem] font-bold ${metaClass}`}
        >
          {meta}
        </p>
      ) : null}
    </>
  );
}
