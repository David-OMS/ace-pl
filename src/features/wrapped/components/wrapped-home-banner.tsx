import Link from "next/link";

import { wrappedCopy as copy } from "../copy";
import { WRAPPED_PATH } from "../routes";

/** Home-page entry back into Wrapped once the takeover has been skipped. */
export function WrappedHomeBanner({ signedIn }: { signedIn: boolean }): React.JSX.Element {
  return (
    <Link
      href={WRAPPED_PATH}
      className="mx-3 mt-3 flex items-center gap-3 border-2 border-line bg-accent px-3.5 py-3 text-on-accent shadow-offset md:mx-auto md:max-w-3xl lg:max-w-6xl"
    >
      <span className="font-display text-2xl leading-none uppercase">
        {copy.banner.title[0]}
        <br />
        {copy.banner.title[1]}
      </span>
      <span className="flex-1 text-sm leading-snug">
        {signedIn ? copy.banner.mine : copy.banner.visitor}
      </span>
      <span className="text-sm font-bold whitespace-nowrap">{copy.banner.replay}</span>
    </Link>
  );
}
