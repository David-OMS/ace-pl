type FantasyThemeProps = {
  children: React.ReactNode;
  className?: string;
  /** Use the full desktop width (two-column squad screen); otherwise a centred column. */
  wide?: boolean;
};

/** Fantasy screens share the site theme (lime/ink, green grass pitch). */
export function FantasyTheme({
  children,
  className = "",
  wide = false,
}: FantasyThemeProps): React.JSX.Element {
  const width = wide ? "w-full" : "mx-auto w-full lg:max-w-3xl";
  return <div className={`min-h-full bg-canvas text-ink ${width} ${className}`}>{children}</div>;
}
