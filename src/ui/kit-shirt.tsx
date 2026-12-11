import { crestInkForBackground } from "@/theme/crest-ink";

type KitShirtProps = {
  /** Club colour; null draws a ghost outline for an empty slot. */
  color: string | null;
  className?: string;
};

const BODY = "M14 4 5 9.5l3.4 8.6 4.6-2.3V37h22V15.8l4.6 2.3L43 9.5 34 4q-10 5.6-20 0z";
const COLLAR = "M14 4q10 5.6 20 0";

/** Vector football shirt in club colours with light/shadow shading. Used for club badges site-wide. */
export function KitShirt({ color, className = "" }: KitShirtProps): React.JSX.Element {
  if (!color) {
    return (
      <svg viewBox="0 0 48 40" className={className} aria-hidden>
        <path
          d={BODY}
          fill="rgb(255 255 255 / 0.12)"
          stroke="rgb(255 255 255 / 0.75)"
          strokeWidth="1.6"
          strokeDasharray="3 2.5"
          strokeLinejoin="round"
        />
        <text x="24" y="27" textAnchor="middle" fontSize="13" fontWeight="700" fill="white">
          +
        </text>
      </svg>
    );
  }
  const trim = crestInkForBackground(color);
  // Same colour → same gradient, so a repeated id is harmless (and safe in server components).
  const id = `kit-${color.replace(/[^0-9a-z]/gi, "")}`;
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.38" />
          <stop offset="0.45" stopColor="white" stopOpacity="0" />
          <stop offset="1" stopColor="black" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      <path d={BODY} fill={color} />
      <path d={BODY} fill={`url(#${id}-shade)`} />
      <path d="M8.4 18.1 5 9.5l2.2-1.3 3.3 8.7z" fill={trim} opacity="0.55" />
      <path d="M39.6 18.1 43 9.5l-2.2-1.3-3.3 8.7z" fill={trim} opacity="0.55" />
      <path d={COLLAR} fill="none" stroke={trim} strokeWidth="2.4" strokeLinecap="round" />
      <path d={BODY} fill="none" stroke="rgb(17 17 17)" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
