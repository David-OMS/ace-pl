import { crestInkForBackground } from "@/theme/crest-ink";

type TeamCrestProps = {
  name: string;
  color: string;
  size?: "sm" | "md" | "lg" | "xl";
};

const BOX: Record<NonNullable<TeamCrestProps["size"]>, string> = {
  xl: "size-14 border-2 font-display text-3xl shadow-offset-sm sm:size-16 sm:text-4xl",
  lg: "size-9 border-2 font-display text-lg",
  md: "size-9 text-sm",
  sm: "size-6 text-[0.6875rem]",
};

export function TeamCrest({ name, color, size = "sm" }: TeamCrestProps): React.JSX.Element {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const box = BOX[size];
  return (
    <span
      className={`inline-flex ${box} shrink-0 items-center justify-center border border-line font-extrabold`}
      style={{ backgroundColor: color, color: crestInkForBackground(color) }}
      aria-hidden
    >
      {initial}
    </span>
  );
}
