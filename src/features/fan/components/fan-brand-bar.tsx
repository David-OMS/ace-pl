import { User } from "lucide-react";

import { DeadlineBell } from "@/features/notifications";
import { ThemeModeToggle } from "@/theme/components/theme-mode-toggle";
import type { ThemeMode } from "@/theme/theme-config";
import { Icon } from "@/ui/icon";
import { SoftNavLink } from "@/ui/soft-nav-link";

import { fanCopy } from "../copy";
import { FAN_HOME_PATH, FAN_PROFILE_PATH } from "../routes";
import { FanTopNav } from "./fan-top-nav";

type FanBrandBarProps = { initialMode: ThemeMode };

export function FanBrandBar({ initialMode }: FanBrandBarProps): React.JSX.Element {
  return (
    <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-4 px-4 pt-2 pb-3 md:max-w-3xl lg:max-w-6xl lg:px-8 lg:py-3">
      {/* Stacked lockup: name on top, a lime "LEAGUE" strip as wide as the name underneath. */}
      <SoftNavLink
        href={FAN_HOME_PATH}
        aria-label={fanCopy.brandFull}
        className="inline-flex flex-col font-display leading-none uppercase"
      >
        <span className="text-2xl tracking-wide lg:text-3xl" aria-hidden>
          {fanCopy.brandPrimary} {fanCopy.brandAccent}
        </span>
        <span
          className="mt-0.5 bg-accent py-px pl-[0.42em] text-center text-[0.6875rem] tracking-[0.42em] text-on-accent lg:text-xs"
          aria-hidden
        >
          {fanCopy.brandLeague}
        </span>
      </SoftNavLink>
      <FanTopNav />
      <div className="flex items-center gap-2">
        <DeadlineBell />
        <ThemeModeToggle initialMode={initialMode} />
        <SoftNavLink
          href={FAN_PROFILE_PATH}
          className="inline-flex size-9 items-center justify-center border-2 border-line bg-surface"
          aria-label={fanCopy.profile}
        >
          <Icon icon={User} size="md" />
        </SoftNavLink>
      </div>
    </div>
  );
}
