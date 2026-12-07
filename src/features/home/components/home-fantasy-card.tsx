import { buildSignInHref } from "@/features/auth";
import { FAN_FANTASY_PATH } from "@/features/fan";
import { ButtonLink } from "@/ui/button-link";
import { SoftNavLink } from "@/ui/soft-nav-link";

import { homeCopy } from "../copy";
import type { HomeFantasyTeaser } from "../queries/get-home-snapshot";

type HomeFantasyCardProps = { fantasy: HomeFantasyTeaser };

export function HomeFantasyCard({ fantasy }: HomeFantasyCardProps): React.JSX.Element {
  return (
    <section className="flex flex-col gap-2">
      <div className="flex items-end justify-between px-1">
        <h2 className="font-display text-2xl uppercase lg:text-3xl">{homeCopy.fantasy}</h2>
        {fantasy.kind === "has_team" ? (
          <SoftNavLink href={FAN_FANTASY_PATH} className="text-xs font-bold text-muted">
            {homeCopy.fantasyOpen}
          </SoftNavLink>
        ) : null}
      </div>
      <div
        className="rounded-card border-2 border-line bg-pitch p-5 text-on-hero shadow-offset"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, transparent 0 40px, rgb(255 255 255 / 0.07) 40px 80px)",
        }}
      >
        {fantasy.kind === "signed_out" ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-bold">{homeCopy.fantasyIdle}</p>
            <ButtonLink href={buildSignInHref(FAN_FANTASY_PATH)}>
              {homeCopy.fantasySignIn}
            </ButtonLink>
          </div>
        ) : null}
        {fantasy.kind === "no_team" ? (
          <div className="flex flex-col gap-3">
            <p className="text-sm font-bold">{homeCopy.fantasyIdle}</p>
            <ButtonLink href={FAN_FANTASY_PATH}>{homeCopy.fantasyCreate}</ButtonLink>
          </div>
        ) : null}
        {fantasy.kind === "has_team" ? (
          <div className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold">{fantasy.teamName}</p>
              <p className="font-display text-5xl leading-none">
                {homeCopy.fantasyPoints(fantasy.points ?? 0)}
              </p>
              <p className="mt-1 text-sm">{fantasy.rankLabel}</p>
            </div>
            <ButtonLink href={FAN_FANTASY_PATH}>{homeCopy.fantasyOpenButton}</ButtonLink>
          </div>
        ) : null}
      </div>
    </section>
  );
}
