import { ThemeModeToggle } from "@/theme/components/theme-mode-toggle";
import type { ThemeMode } from "@/theme/theme-config";

import { adminCopy } from "../copy";

type AdminBrandBarProps = { initialMode: ThemeMode };

/** Top bar: stacked ACE BALLERZ LEAGUE wordmark + hot ADMIN tag. */
export function AdminBrandBar({ initialMode }: AdminBrandBarProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-2.5 px-4 pt-2 pb-3">
      <div className="flex items-center gap-2.5">
        {/* Same stacked lockup as the fan header. */}
        <p className="inline-flex flex-col font-display leading-none uppercase">
          <span className="sr-only">{adminCopy.brand}</span>
          <span className="text-2xl tracking-wide" aria-hidden>
            {adminCopy.brandPrimary} {adminCopy.brandAccent}
          </span>
          <span
            className="mt-0.5 bg-accent py-px pl-[0.42em] text-center text-[0.6875rem] tracking-[0.42em] text-on-accent"
            aria-hidden
          >
            {adminCopy.brandLeague}
          </span>
        </p>
        <span className="bg-hot px-1.5 py-0.5 text-[0.6875rem] font-bold tracking-[0.14em] text-on-hot uppercase">
          {adminCopy.tag}
        </span>
      </div>
      <ThemeModeToggle initialMode={initialMode} />
    </div>
  );
}
