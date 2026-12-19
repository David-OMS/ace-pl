"use client";

import { useEffect, useState } from "react";

import { homeCopy } from "../copy";

type DeadlineCountdownProps = {
  deadlineMs: number;
  /** Server clock at render, so the first paint matches hydration. */
  initialNowMs: number;
  /** Screen-reader label; defaults to the fantasy deadline. */
  ariaLabel?: string;
};

const UNITS = [
  { label: homeCopy.countdown.days, ms: 86_400_000, mod: Infinity },
  { label: homeCopy.countdown.hours, ms: 3_600_000, mod: 24 },
  { label: homeCopy.countdown.minutes, ms: 60_000, mod: 60 },
  { label: homeCopy.countdown.seconds, ms: 1000, mod: 60 },
] as const;

/** Ticking days / hrs / min / sec tiles until the fantasy deadline. */
export function DeadlineCountdown({
  deadlineMs,
  initialNowMs,
  ariaLabel = homeCopy.countdown.aria,
}: DeadlineCountdownProps): React.JSX.Element {
  const [nowMs, setNowMs] = useState(initialNowMs);
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const left = Math.max(0, deadlineMs - nowMs);
  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-label={ariaLabel}>
      {UNITS.map((unit) => {
        const value = Math.floor(left / unit.ms) % unit.mod;
        return (
          <div key={unit.label} className="flex flex-col items-center bg-on-hero/10 py-2">
            <span className="font-display text-3xl tabular-nums sm:text-4xl">
              {String(value).padStart(2, "0")}
            </span>
            <span className="text-xs font-bold text-on-hero/70">{unit.label}</span>
          </div>
        );
      })}
    </div>
  );
}
