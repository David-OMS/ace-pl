"use client";

import Link from "next/link";
import { useState } from "react";

import { wrappedCopy as copy } from "../copy";
import type { WrappedSeason, WrappedViewer } from "../types";
import { buildSlides, type StorySlide } from "./build-slides";
import { CloseIcon } from "./close-icon";

type WrappedStoryProps = {
  season: WrappedSeason;
  viewer: WrappedViewer;
  /** 1 when arriving from the takeover, which already showed the intro. */
  startAt?: number;
};

/** Tap-through story: left third goes back, the rest goes forward. */
export function WrappedStory({
  season,
  viewer,
  startAt = 0,
}: WrappedStoryProps): React.JSX.Element | null {
  const slides = buildSlides(season, viewer);
  const [index, setIndex] = useState(Math.min(startAt, slides.length - 1));
  const go = (next: number) => setIndex(Math.max(0, Math.min(slides.length - 1, next)));
  const current = slides[index];
  if (!current) return null;
  return (
    <div
      className={`relative mx-auto flex h-dvh w-full max-w-[480px] flex-col overflow-hidden transition-colors duration-300 ${current.tone}`}
      style={current.style}
    >
      <StoryTopBar slides={slides} index={index} light={current.light} />
      <StoryKeyButtons onPrevious={() => go(index - 1)} onNext={() => go(index + 1)} />
      {/* Tapping a slide steps through it, like a phone story; controls inside keep their own taps. */}
      <div
        key={current.key}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a, button, select, input, label")) return;
          const box = event.currentTarget.getBoundingClientRect();
          go(event.clientX - box.left < box.width * 0.35 ? index - 1 : index + 1);
        }}
        className="relative z-10 flex flex-1 cursor-pointer flex-col overflow-y-auto px-6 pt-20 pb-8"
      >
        {current.node}
      </div>
    </div>
  );
}

function StoryTopBar(props: {
  slides: readonly StorySlide[];
  index: number;
  light: boolean;
}): React.JSX.Element {
  const fill = props.light ? "bg-ink" : "bg-on-hero";
  const track = props.light ? "bg-ink/20" : "bg-on-hero/25";
  return (
    <>
      <div className="absolute inset-x-3.5 top-3.5 z-20 flex gap-1" aria-hidden>
        {props.slides.map((slide, at) => (
          <span key={slide.key} className={`h-1 flex-1 ${track}`}>
            <span className={`block h-1 ${fill} ${at <= props.index ? "w-full" : "w-0"}`} />
          </span>
        ))}
      </div>
      <div className="absolute inset-x-3.5 top-6 z-20 flex items-center justify-between text-xs font-bold tracking-wider">
        <span>{copy.brand}</span>
        <span className="flex items-center gap-3">
          <span>{copy.slideCount(props.index, props.slides.length)}</span>
          <Link
            href="/"
            aria-label={copy.close}
            className="flex size-11 items-center justify-center border-2 border-current"
          >
            <CloseIcon />
          </Link>
        </span>
      </div>
    </>
  );
}

/** Keyboard-only previous/next, revealed when focused. */
function StoryKeyButtons(props: { onPrevious: () => void; onNext: () => void }): React.JSX.Element {
  return (
    <div className="sr-only flex gap-2 focus-within:not-sr-only focus-within:absolute focus-within:bottom-3 focus-within:left-3 focus-within:z-30">
      <button type="button" onClick={props.onPrevious} className="bg-surface px-3 py-2 text-ink">
        {copy.previous}
      </button>
      <button type="button" onClick={props.onNext} className="bg-surface px-3 py-2 text-ink">
        {copy.next}
      </button>
    </div>
  );
}
