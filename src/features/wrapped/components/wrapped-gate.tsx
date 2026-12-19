"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { wrappedCopy as copy } from "../copy";
import { WRAPPED_FROM_GATE_PATH } from "../routes";
import type { WrappedGateIntro } from "../types";
import { CloseIcon } from "./close-icon";
import { AblTitle } from "./slides-league";
import { WrappedPhoto } from "./wrapped-photo";

const CTA =
  "flex min-h-[52px] items-center justify-center gap-2 border-2 border-line text-base font-bold";

/**
 * Lives for one page load: a fresh open or refresh shows the intro again, but tapping
 * Home while already browsing doesn't. Only ever set in the browser (event handlers).
 */
let dismissedThisLoad = false;

/** Full-screen Wrapped intro shown over the home page each time the site is opened. */
export function WrappedGate({ intro }: { intro: WrappedGateIntro }): React.JSX.Element | null {
  const [open, setOpen] = useState(() => !dismissedThisLoad);
  const router = useRouter();
  if (!open) return null;
  const skip = () => {
    dismissedThisLoad = true;
    setOpen(false);
  };
  const start = () => {
    dismissedThisLoad = true;
    router.push(WRAPPED_FROM_GATE_PATH);
  };
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wrapped-gate-title"
      className="fixed inset-0 z-50 flex justify-center bg-accent text-on-accent"
    >
      <div className="flex h-dvh w-full max-w-[480px] flex-col gap-4 overflow-y-auto px-6 pt-5 pb-7">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-[0.15em]">{copy.brand}</span>
          <button
            type="button"
            onClick={skip}
            aria-label={copy.close}
            className="flex size-11 items-center justify-center border-2 border-line"
          >
            <CloseIcon />
          </button>
        </div>
        <GateHello intro={intro} />
        <GateActions intro={intro} actions={{ start, skip }} />
      </div>
    </div>
  );
}

function GateHello({ intro }: { intro: WrappedGateIntro }): React.JSX.Element {
  return (
    <div
      id="wrapped-gate-title"
      className="flex flex-1 flex-col justify-center gap-4 motion-safe:animate-wrapped-rise"
    >
      {intro.photoUrl || intro.teamColor ? (
        <WrappedPhoto
          name={intro.name ?? ""}
          photoUrl={intro.photoUrl}
          teamColor={intro.teamColor}
          className="size-[120px] shadow-offset"
        />
      ) : null}
      <p className="font-display text-[34px] leading-none uppercase">
        {copy.intro.hello(intro.name)}
      </p>
      <AblTitle size="text-[64px]" />
      <p className="text-base leading-snug">{intro.line}</p>
    </div>
  );
}

function GateActions(props: {
  intro: WrappedGateIntro;
  actions: { start: () => void; skip: () => void };
}): React.JSX.Element {
  const { intro, actions } = props;
  return (
    <>
      <button type="button" onClick={actions.start} className={`${CTA} bg-hero text-accent`}>
        {intro.signInHref ? copy.gate.startVisitor : copy.gate.start} <span aria-hidden>→</span>
      </button>
      {intro.signInHref ? (
        <Link
          href={intro.signInHref}
          onClick={actions.skip}
          className={`${CTA} bg-surface text-ink`}
        >
          {copy.gate.signIn}
        </Link>
      ) : null}
      <button type="button" onClick={actions.skip} className="min-h-11 text-sm font-bold underline">
        {copy.gate.skip}
      </button>
    </>
  );
}
