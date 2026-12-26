"use client";

import * as React from "react";
import { cn } from "../lib/cn";
import { ChevronRightIcon } from "../lib/icons";
import { RollingNumber } from "./motion/text";

/**
 * Carousel — slides on a native scroll-snap track (so touch swipe, trackpads
 * and the scrollbar all just work), with round sticker prev/next buttons and
 * dots. Follows the ARIA carousel pattern: a named region with
 * aria-roledescription="carousel", each slide a group "2 of 5".
 * `scale` turns it into a centred stage with smaller neighbours.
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
  /** Slides beside the current one shrink to this size (0.8 = 80%), and the current one sits in the middle. */
  scale?: number;
  /** Show "2 / 5" next to the arrows. */
  counter?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Height of the slide area when `orientation="vertical"`. */
  height?: string;
  labels?: { previous?: string; next?: string; pause?: string; play?: string; slide?: (i: number, n: number) => string };
}

export function Carousel({ label, children, perView = 1, autoplay, loop = false, scale, counter = false, orientation = "horizontal", height = "20rem", labels, className, ...props }: CarouselProps) {
  const slides = React.Children.toArray(children);
  const n = slides.length;
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [hovering, setHovering] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const upright = orientation === "vertical";
  const dotsRef = React.useRef<HTMLDivElement>(null);
  const centred = scale !== undefined;
  const last = centred ? Math.max(0, n - 1) : Math.max(0, Math.ceil(n - perView));
  const full = upright ? height : "100%";
  const size = `calc((100% - ${perView - 1} * 1rem) / ${perView})`;

  React.useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  // everything that follows the scroll: which slide is current, how big each one is, how wide each dot is
  const read = React.useCallback(() => {
    const track = trackRef.current;
    const items = track ? ([...track.children] as HTMLElement[]) : [];
    if (!track || items.length < 2) return null;
    const step = Math.abs(upright ? items[1]!.offsetTop - items[0]!.offsetTop : items[1]!.offsetLeft - items[0]!.offsetLeft);
    if (!step) return null;
    const at = upright ? track.scrollTop : Math.abs(track.scrollLeft);
    return { track, items, step, at, rtl: !upright && getComputedStyle(track).direction === "rtl" };
  }, [upright]);

  const follow = React.useCallback(() => {
    const now = read();
    if (!now) return;
    const p = Math.min(last, now.at / now.step);
    setIndex(Math.round(p));
    dotsRef.current?.querySelectorAll<HTMLElement>("button").forEach((dot, i) => {
      dot.style.width = `${(0.625 + 1.125 * Math.max(0, 1 - Math.abs(i - p))).toFixed(3)}rem`;
    });
    if (scale === undefined) return;
    const size = (d: number) => scale ** Math.min(2, Math.max(0, d));
    now.items.forEach((item, i) => {
      // the inner box, because browsers snap to where a transformed slide appears to be
      const el = item.firstElementChild as HTMLElement;
      if (reduced) return void (el.style.transform = "");
      const away = i - p;
      const d = Math.abs(away);
      // smaller slides leave holes, so the ones further out move in to close them
      let pull = (1 - size(d)) / 2;
      for (let m = d - 1; m > 0; m--) pull += 1 - size(m);
      const box = upright ? el.offsetHeight : el.offsetWidth;
      const shift = -Math.sign(away) * pull * box * (now.rtl ? -1 : 1);
      el.style.transform = `translate${upright ? "Y" : "X"}(${shift.toFixed(1)}px) scale(${size(d).toFixed(3)})`;
    });
  }, [read, last, scale, reduced, upright]);

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const later = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          follow();
        });
    };
    follow();
    track.addEventListener("scroll", later, { passive: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(later);
    ro?.observe(track);
    return () => {
      cancelAnimationFrame(raf);
      track.removeEventListener("scroll", later);
      ro?.disconnect();
    };
  }, [follow, n]);

  // where a press is heading; while it glides there `index` still passes the slides in between
  const heading = React.useRef<number | null>(null);
  const settle = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(settle.current), []);
  const step = (by: number) => go((heading.current ?? index) + by);

  const go = React.useCallback(
    (i: number) => {
      const target = loop ? (i + last + 1) % (last + 1) : Math.min(last, Math.max(0, i));
      heading.current = target;
      clearTimeout(settle.current);
      settle.current = setTimeout(() => (heading.current = null), 600);
      const now = read();
      if (now) {
        const delta = target * now.step - now.at;
        const behavior = reduced ? "auto" : "smooth";
        now.track.scrollBy?.(upright ? { top: delta, behavior } : { left: now.rtl ? -delta : delta, behavior });
      }
      setIndex(target);
    },
    [last, loop, reduced, read, upright],
  );

  const running = Boolean(autoplay) && !paused && !hovering && !reduced;
  React.useEffect(() => {
    if (!running) return;
    const t = setInterval(() => go(index + 1), autoplay);
    return () => clearInterval(t);
  }, [running, autoplay, index, go]);

  const btn = cn(
    "grid size-11 shrink-0 place-items-center rounded-full border-[3px] border-edge bg-surface text-fg shadow-sticker",
    "transition-[background-color] duration-(--yay-duration-base) ease-pop hover:bg-sunken",
    "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
    "disabled:pointer-events-none disabled:opacity-35",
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
          if (upright && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            step(e.key === "ArrowDown" ? 1 : -1);
          } else if (!upright && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
            const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
            e.preventDefault();
            step((e.key === "ArrowRight") !== rtl ? 1 : -1);
          }
        }}
        className={cn(
          "relative flex gap-4 rounded-card outline-none [scrollbar-width:none] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus [&::-webkit-scrollbar]:hidden",
          upright ? "snap-y snap-mandatory flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain px-3 py-1" : "snap-x snap-mandatory overflow-x-auto overscroll-x-contain px-1 py-3",
        )}
        style={{
          ...(upright ? { height } : null),
          // room at both ends leaves exactly one slide in between, so the first and last can sit in the middle too
          ...(centred ? { [upright ? "paddingBlock" : "paddingInline"]: `calc((${full} - (${full} - ${perView - 1} * 1rem) / ${perView}) / 2)` } : null),
        }}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            data-index={i}
            role="group"
            aria-roledescription="slide"
            aria-label={labels?.slide?.(i + 1, n) ?? `${i + 1} of ${n}`}
            className={cn("shrink-0", centred ? "snap-center" : "snap-start")}
            style={{ [upright ? "height" : "width"]: centred ? "100%" : size }}
          >
            {centred ? <div className="h-full">{slide}</div> : slide}
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button type="button" className={btn} onClick={() => step(-1)} disabled={!loop && index <= 0} aria-label={labels?.previous ?? "Previous slide"}>
            <ChevronRightIcon className="size-4 rotate-180 rtl:rotate-0" />
          </button>
          <button type="button" className={btn} onClick={() => step(1)} disabled={!loop && index >= last} aria-label={labels?.next ?? "Next slide"}>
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
        {counter ? (
          <span aria-hidden="true" className="ms-auto flex items-baseline gap-1 font-display font-bold tabular-nums">
            <RollingNumber value={index + 1} /> <span className="text-fg-muted">/ {last + 1}</span>
          </span>
        ) : null}
        <div ref={dotsRef} role="group" aria-label="Choose slide" className="flex flex-wrap items-center gap-1.5">
          {Array.from({ length: last + 1 }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={cn(
                "relative h-2.5 rounded-pill after:absolute after:-inset-x-1 after:-inset-y-3 after:content-[''] transition-colors duration-(--yay-duration-base) ease-pop motion-reduce:transition-none",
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
