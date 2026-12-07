import { crestInkForBackground } from "@/theme/crest-ink";

type TeamCrestProps = {
  name: string;
  color: string;
  size?: "sm" | "md" | "lg";
};

export function TeamCrest({ name, color, size = "sm" }: TeamCrestProps): React.JSX.Element {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const box =
    size === "lg"
      ? "size-9 border-2 font-display text-lg"
      : size === "md"
        ? "size-9 text-sm"
        : "size-6 text-[0.6875rem]";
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
