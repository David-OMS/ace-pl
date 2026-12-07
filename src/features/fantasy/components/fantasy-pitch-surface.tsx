type FantasyPitchSurfaceProps = {
  children: React.ReactNode;
  className?: string;
};

const LINE = "rgb(255 255 255 / 0.78)";

/**
 * Full-size grass pitch: mowed stripes, floodlight shading and every marking
 * (boxes, arcs, spots, corners, goals). Players are laid out over it, attacking upwards.
 */
export function FantasyPitchSurface({
  children,
  className = "",
}: FantasyPitchSurfaceProps): React.JSX.Element {
  return (
    <div
      className={`relative mx-auto aspect-[68/92] w-full max-w-lg overflow-hidden rounded-card border-2 border-line bg-pitch shadow-offset ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(180deg, var(--ace-pitch) 0 8.33%, var(--ace-pitch-alt) 8.33% 16.66%)",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 40%, rgb(255 255 255 / 0.14), transparent 60%), linear-gradient(180deg, rgb(0 0 0 / 0.18), transparent 18%, transparent 82%, rgb(0 0 0 / 0.22))",
        }}
      />
      <PitchMarkings />
      <div className="absolute inset-0 flex flex-col justify-around px-2 py-[5%]">{children}</div>
    </div>
  );
}

function PitchMarkings(): React.JSX.Element {
  return (
    <svg
      aria-hidden
      viewBox="0 0 68 92"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 size-full"
      fill="none"
      stroke={LINE}
      strokeWidth="0.45"
    >
      <rect x="3" y="3" width="62" height="86" />
      <line x1="3" y1="46" x2="65" y2="46" />
      <circle cx="34" cy="46" r="8" />
      <circle cx="34" cy="46" r="0.7" fill={LINE} />
      {/* top end */}
      <rect x="16" y="3" width="36" height="14" />
      <rect x="25" y="3" width="18" height="5" />
      <circle cx="34" cy="12.5" r="0.6" fill={LINE} />
      <path d="M27.5 17a8 8 0 0 0 13 0" />
      <rect x="29.5" y="1.2" width="9" height="1.8" strokeWidth="0.6" />
      {/* bottom end */}
      <rect x="16" y="75" width="36" height="14" />
      <rect x="25" y="84" width="18" height="5" />
      <circle cx="34" cy="79.5" r="0.6" fill={LINE} />
      <path d="M27.5 75a8 8 0 0 1 13 0" />
      <rect x="29.5" y="89" width="9" height="1.8" strokeWidth="0.6" />
      {/* corners */}
      <path d="M3 5a2 2 0 0 0 2-2M63 3a2 2 0 0 0 2 2M65 87a2 2 0 0 0-2 2M5 89a2 2 0 0 0-2-2" />
    </svg>
  );
}
