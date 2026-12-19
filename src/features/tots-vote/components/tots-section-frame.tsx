type TotsSectionFrameProps = {
  tone: "hero" | "hot";
  eyebrow: string;
  chip: string | null;
  title: readonly [string, string];
  /** Left column on desktop: text, countdown, buttons. */
  children: React.ReactNode;
  /** Right column on desktop. */
  pitch: React.ReactNode;
};

const TONES = {
  hero: { box: "bg-hero text-on-hero", eyebrow: "text-accent", chip: "bg-hot text-on-hot" },
  hot: { box: "bg-hot text-on-hot", eyebrow: "text-on-hot", chip: "bg-hero text-on-hero" },
} as const;

/** The Team of the Season block on the home page, under the Wrapped banner. */
export function TotsSectionFrame({
  tone,
  eyebrow,
  chip,
  title,
  children,
  pitch,
}: TotsSectionFrameProps): React.JSX.Element {
  const colors = TONES[tone];
  return (
    <section
      aria-labelledby="tots-title"
      className={`mx-3 mt-4 mb-6 border-2 border-line shadow-offset md:mx-auto md:max-w-3xl lg:max-w-6xl ${colors.box}`}
    >
      <div className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_minmax(0,22rem)] lg:gap-8 lg:p-6">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={`text-xs font-bold tracking-[0.15em] uppercase ${colors.eyebrow}`}>
              {eyebrow}
            </span>
            {chip ? (
              <span className={`px-2 py-0.5 text-xs font-bold uppercase ${colors.chip}`}>
                {chip}
              </span>
            ) : null}
          </div>
          <h2
            id="tots-title"
            className="font-display text-4xl leading-[0.95] uppercase sm:text-5xl"
          >
            {title[0]}
            <br />
            <span className={tone === "hero" ? "text-accent" : undefined}>{title[1]}</span>
          </h2>
          {children}
        </div>
        <div className="lg:row-span-2">{pitch}</div>
      </div>
    </section>
  );
}
