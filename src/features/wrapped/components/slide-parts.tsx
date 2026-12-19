type Children = { children: React.ReactNode };

/** Vertically centred slide body that rises in (still on reduced motion). */
export function SlideBody({
  children,
  align = "center",
}: Children & { align?: "center" | "start" }): React.JSX.Element {
  return (
    <div
      className={`flex flex-1 flex-col gap-4 motion-safe:animate-wrapped-rise ${
        align === "center" ? "justify-center" : ""
      }`}
    >
      {children}
    </div>
  );
}

export function Eyebrow({ children }: Children): React.JSX.Element {
  return <p className="text-sm font-bold tracking-[0.15em]">{children}</p>;
}

export function Display({
  children,
  className = "",
}: Children & { className?: string }): React.JSX.Element {
  return (
    <h2 className={`font-display leading-[0.92] tracking-wide uppercase ${className}`}>
      {children}
    </h2>
  );
}

/** Big number over a small label, in an outlined box. */
export function StatTile({
  value,
  label,
  tone = "dark",
}: {
  value: string | number;
  label: string;
  tone?: "dark" | "light";
}): React.JSX.Element {
  const box =
    tone === "light"
      ? "border-2 border-line bg-surface text-ink shadow-offset-sm"
      : "border-2 border-current";
  return (
    <div className={`${box} px-3 py-2.5`}>
      <p className="font-display text-4xl leading-none uppercase">{value}</p>
      <p className="mt-1.5 text-xs leading-snug opacity-80">{label}</p>
    </div>
  );
}
