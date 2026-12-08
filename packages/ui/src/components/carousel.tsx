"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon } from "../lib/icons";

/**
 * Carousel — slides on a native scroll-snap track (so touch swipe, trackpads
 * and the scrollbar all just work), with round sticker prev/next buttons and
 * dots. Follows the ARIA carousel pattern: a named region with
 * aria-roledescription="carousel", each slide a group "2 of 5".
 * Autoplay is opt-in, pauses on hover/focus, has a visible pause button,
 * and never runs under reduced motion.
 */

export interface CarouselProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** Accessible name, e.g. "Featured packs". */
  label: string;
  children: React.ReactNode[];
  /** Slides visible at once (responsive values via CSS are fine too). */
  perView?: number;
  /** ms between slides; off by default. */
  autoplay?: number;
  loop?: boolean;
  labels?: { previous?: string; next?: string; pause?: string; play?: string; slide?: (i: number, n: number) => string };
}

export function Carousel({ label, children, perView = 1, autoplay, loop = false, labels, className, ...props }: CarouselProps) {
  const slides = React.Children.toArray(children);
  const n = slides.length;
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [hovering, setHovering] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const last = Math.max(0, n - perView);

  React.useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  // track which slide is in view
  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting && e.intersectionRatio > 0.6).map((e) => Number((e.target as HTMLElement).dataset.index));
        if (vis.length) setIndex(Math.min(...vis));
      },
      { root: track, threshold: [0.6] },
    );
    track.querySelectorAll("[data-index]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [n]);

  const go = React.useCallback(
    (i: number) => {
      const track = trackRef.current;
      const target = loop ? (i + last + 1) % (last + 1) : Math.min(last, Math.max(0, i));
      const el = track?.querySelector<HTMLElement>(`[data-index="${target}"]`);
      if (track && el) {
        // physical rects make this work the same in LTR and RTL
        const rtl = getComputedStyle(track).direction === "rtl";
        const tr = track.getBoundingClientRect();
        const er = el.getBoundingClientRect();
        const delta = rtl ? er.right - tr.right : er.left - tr.left;
        track.scrollBy?.({ left: delta, behavior: reduced ? "auto" : "smooth" });
      }
      setIndex(target);
    },
    [last, loop, reduced],
  );

  const running = Boolean(autoplay) && !paused && !hovering && !reduced;
  React.useEffect(() => {
    if (!running) return;
    const t = setInterval(() => go(index + 1), autoplay);
    return () => clearInterval(t);
  }, [running, autoplay, index, go]);

  const btn = cn(
    "grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-edge bg-surface text-fg shadow-sticker",
    "transition-[translate,rotate,background-color] duration-(--yay-duration-base) ease-pop hover:-translate-y-0.5 hover:bg-accent hover:text-on-accent",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-35 motion-reduce:hover:translate-y-0",
  );

  return (
    <section
      data-slot="carousel"
      aria-roledescription="carousel"
      aria-label={label}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => setHovering(false)}
      onFocusCapture={() => setHovering(true)}
      onBlurCapture={() => setHovering(false)}
      className={cn("flex w-full flex-col gap-4", className)}
      {...props}
    >
      <div
        ref={trackRef}
        tabIndex={0}
        aria-live={running ? "off" : "polite"}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
            e.preventDefault();
            go(index + ((e.key === "ArrowRight") !== rtl ? 1 : -1));
          }
        }}
        className={cn(
          "flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain rounded-card px-1 py-3 outline-none [scrollbar-width:none] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus [&::-webkit-scrollbar]:hidden",
        )}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={labels?.slide?.(i + 1, n) ?? `${i + 1} of ${n}`}
            className="shrink-0 snap-start"
            style={{ width: `calc((100% - ${(perView - 1)} * 1rem) / ${perView})` }}
          >
            {slide}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" className={btn} onClick={() => go(index - 1)} disabled={!loop && index <= 0} aria-label={labels?.previous ?? "Previous slide"}>
            <ChevronRightIcon className="size-4 rotate-180 rtl:rotate-0" />
          </button>
          <button type="button" className={btn} onClick={() => go(index + 1)} disabled={!loop && index >= last} aria-label={labels?.next ?? "Next slide"}>
            <ChevronRightIcon className="size-4 rtl:rotate-180" />
          </button>
          {autoplay && !reduced ? (
            <button type="button" className={cn(btn, "size-9")} onClick={() => setPaused((p) => !p)} aria-label={paused ? (labels?.play ?? "Start slide show") : (labels?.pause ?? "Pause slide show")} aria-pressed={paused}>
              <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                {paused ? <path d="M7 4.5v15l12-7.5z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
              </svg>
            </button>
          ) : null}
        </div>
        <div role="group" aria-label="Choose slide" className="flex flex-wrap items-center gap-1.5">
          {Array.from({ length: last + 1 }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "relative h-2.5 rounded-pill after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] transition-[width,background-color] duration-(--yay-duration-base) ease-pop motion-reduce:transition-none",
                i === index ? "w-7 bg-primary" : "w-2.5 bg-fg/30 hover:bg-fg/55",
                "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
