import { KitShirt } from "./kit-shirt";

type TeamCrestProps = {
  name: string;
  color: string;
  size?: "sm" | "md" | "lg" | "xl";
};

/** Shirt widths per size; the 48×40 shirt keeps its own aspect ratio. */
const WIDTH: Record<NonNullable<TeamCrestProps["size"]>, string> = {
  xl: "w-16 sm:w-20",
  lg: "w-11",
  md: "w-10",
  sm: "w-7",
};

/** Club badge: the club's kit shirt, same drawing as the fantasy pitch. */
export function TeamCrest({ name, color, size = "sm" }: TeamCrestProps): React.JSX.Element {
  return (
    <span className="inline-flex shrink-0 items-center justify-center" aria-hidden title={name}>
      <KitShirt
        color={color}
        className={`h-auto ${WIDTH[size]} drop-shadow-[0_1px_0_rgb(0_0_0/0.15)]`}
      />
    </span>
  );
}
