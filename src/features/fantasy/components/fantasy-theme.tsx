type FantasyThemeProps = {
  children: React.ReactNode;
  className?: string;
};

/** Fantasy screens share the site theme (lime/ink, green grass pitch). */
export function FantasyTheme({ children, className = "" }: FantasyThemeProps): React.JSX.Element {
  return <div className={`min-h-full bg-canvas text-ink ${className}`}>{children}</div>;
}
