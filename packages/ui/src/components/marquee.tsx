"use client";

import { useState, type ComponentProps, type CSSProperties } from "react";
import { cn } from "../lib/cn";

/**
 * Marquee — a row of stickers that drifts sideways on a loop.
 *
 * Moving content can be distracting, so: it pauses while hovered or focused,
 * it has a visible pause/play button (WCAG 2.2.2), and with reduced motion it
 * doesn't move at all — it becomes a normal scrollable row.
 * The repeated copy needed for a seamless loop is hidden from screen readers.
 */

export interface MarqueeProps extends ComponentProps<"div"> {
  /** Seconds for one full loop. */
  duration?: number;
  reverse?: boolean;
  /** Gap between items, any CSS length. */
  gap?: string;
  /** Accessible name for the region. */
  label: string;
  showControl?: boolean;
  pauseLabel?: string;
  playLabel?: string;
}

export const Marquee = ({
  duration = 30,
  reverse = false,
  gap = "1.5rem",
  label,
  showControl = true,
  pauseLabel = "Pause scrolling",
  playLabel = "Play scrolling",
  className,
  children,
  ...props
}: MarqueeProps) => {
  const [paused, setPaused] = useState(false);

  const track = (hidden: boolean) => (
    <div
      aria-hidden={hidden || undefined}
      className="flex shrink-0 items-center"
      style={{ gap, paddingInlineEnd: gap }}
      {...(hidden ? { inert: true } : {})}
    >
      {children}
    </div>
  );

  return (
    <section
      data-slot="marquee"
      aria-label={label}
      data-paused={paused ? "" : undefined}
      className={cn("group/marquee relative flex items-center gap-3", className)}
      {...props}
    >
      <div
        // Focusable so keyboard users can pause it, and scroll it when reduced motion turns it into a scroller.
        tabIndex={0}
        className={cn(
          "relative min-w-0 flex-1 overflow-hidden rounded-card py-3 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus",
          "[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]",
          "motion-reduce:overflow-x-auto motion-reduce:[mask-image:none]",
        )}
      >
        <div
          className={cn(
            "flex w-max",
            "animate-[yay-marquee_var(--yay-marquee-duration)_linear_infinite]",
            reverse && "[animation-direction:reverse]",
            "group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused]",
            "group-data-paused/marquee:[animation-play-state:paused]",
            "rtl:[animation-direction:reverse]",
            "motion-reduce:animate-none",
          )}
          style={{ "--yay-marquee-duration": `${duration}s` } as CSSProperties}
        >
          {track(false)}
          <div className="contents motion-reduce:hidden">{track(true)}</div>
        </div>
      </div>
      {showControl ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? playLabel : pauseLabel}
          aria-pressed={paused}
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full border-2 border-edge bg-surface shadow-sticker motion-reduce:hidden",
            "transition-[background-color] hover:bg-sunken",
            "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
          )}
        >
          <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M7 4.5v15l12-7.5z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
          </svg>
        </button>
      ) : null}
    </section>
  );
};
