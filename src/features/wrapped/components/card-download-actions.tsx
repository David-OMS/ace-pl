"use client";

import { useSyncExternalStore } from "react";

import { wrappedImagePath } from "../routes";
import { wrappedCopy as copy } from "../copy";

type CardDownloadActionsProps = {
  playerId: string;
  name: string;
  /** "pair" = Download + Share side by side; "single" = one wide download button. */
  variant?: "pair" | "single";
  label?: string;
};

const BUTTON =
  "flex min-h-12 items-center justify-center gap-2 border-2 border-line px-4 text-[15px] font-bold shadow-offset";

function canShareFiles(): boolean {
  return typeof navigator !== "undefined" && typeof navigator.canShare === "function";
}

/** Download the player's Wrapped PNG, or hand it to the phone's share sheet. */
export function CardDownloadActions({
  playerId,
  name,
  variant = "pair",
  label = copy.myCard.download,
}: CardDownloadActionsProps): React.JSX.Element {
  const href = wrappedImagePath(playerId);
  const fileName = `abl-wrapped-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
  const shareable = useSyncExternalStore(
    () => () => {},
    canShareFiles,
    () => false,
  );

  async function share() {
    const blob = await (await fetch(href)).blob();
    const file = new File([blob], fileName, { type: "image/png" });
    if (navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: copy.brand }).catch(() => undefined);
    } else {
      window.open(href, "_blank", "noopener");
    }
  }

  return (
    <div className="pointer-events-auto flex w-full gap-2.5">
      <a href={href} download={fileName} className={`${BUTTON} flex-1 bg-accent text-on-accent`}>
        <DownloadIcon />
        {label}
      </a>
      {variant === "pair" && shareable ? (
        <button type="button" onClick={share} className={`${BUTTON} flex-1 bg-surface text-ink`}>
          {copy.myCard.share}
        </button>
      ) : null}
    </div>
  );
}

function DownloadIcon(): React.JSX.Element {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden
    >
      <path d="M12 3v12m0 0-5-5m5 5 5-5M4 19h16" />
    </svg>
  );
}
