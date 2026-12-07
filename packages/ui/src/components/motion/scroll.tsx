"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { jitter, motionScale, useArmed, useCalm, useInView, useScrollProgress } from "./hooks";

/* ---- Reveal ------------------------------------------------------------------ */

export type RevealEffect = "slap" | "peel" | "stamp" | "toss" | "rise" | "fade";

export interface RevealProps extends React.ComponentProps<"div"> {
  effect?: RevealEffect;
  /** ms before it plays. */
  delay?: number;
  /** Play every time it enters the view, not just the first. */
  repeat?: boolean;
}

/**
 * Reveal — content sticks itself on when it scrolls into view.
 * Visible from the start without JavaScript; in calm mode it's simply there.
 */
export function Reveal({ effect = "slap", delay = 0, repeat = false, className, style, ...props }: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const armed = useArmed();
  const inView = useInView(ref, { once: !repeat });
  return (
    <div
      ref={ref}
      data-slot="reveal"
      data-effect={effect}
      data-armed={armed ? "" : undefined}
      data-state={inView ? "shown" : "hidden"}
      className={cn("yay-reveal", className)}
      style={{ ["--yay-reveal-delay" as string]: `${delay}ms`, ...style }}
      {...props}
    />
  );
}

export interface RevealGroupProps extends Omit<RevealProps, "delay"> {
  /** ms between each child. */
  stagger?: number;
  /** Class for each child's wrapper. */
  itemClassName?: string;
}

/** Each child is revealed in turn. */
export function RevealGroup({ stagger = 90, effect = "slap", repeat, itemClassName, children, ...props }: RevealGroupProps) {
  return (
    <div data-slot="reveal-group" {...props}>
      {React.Children.toArray(children).map((child, i) => (
        <Reveal key={i} effect={effect} delay={i * stagger} repeat={repeat} className={itemClassName}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}

/* ---- Parallax ---------------------------------------------------------------- */

export interface ParallaxProps extends React.ComponentProps<"div"> {
  /** −1 … 1. Positive drifts up as you scroll down; 0.2 is gentle. */
  speed?: number;
  /** Also tilt a little while moving. */
  tilt?: number;
}

/** Parallax — a layer that moves at its own speed while the page scrolls. */
export function Parallax({ speed = 0.2, tilt = 0, className, style, children, ...props }: ParallaxProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const p = useScrollProgress(ref);
  const offset = calm ? 0 : (0.5 - p) * speed * 240;
  return (
    <div ref={ref} data-slot="parallax" className={className} style={style} {...props}>
      <div style={{ translate: `0 ${offset.toFixed(1)}px`, rotate: tilt && !calm ? `${((p - 0.5) * tilt).toFixed(2)}deg` : undefined, willChange: "translate" }}>
        {children}
      </div>
    </div>
  );
}

/* ---- ScrollProgress ---------------------------------------------------------- */

export interface ScrollProgressProps extends React.ComponentProps<"div"> {
  /** Track one element instead of the whole page. */
  target?: React.RefObject<HTMLElement | null>;
  /** The little sticker riding the line. */
  marker?: React.ReactNode;
  fixed?: boolean;
}

/**
 * ScrollProgress — a dashed cut line along the top; a sticker slides along it
 * as you read. Decorative (hidden from screen readers, which track position themselves).
 */
export function ScrollProgress({ target, marker = "★", fixed = true, className, ...props }: ScrollProgressProps) {
  const [p, setP] = React.useState(0);
  React.useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (target?.current) {
        const r = target.current.getBoundingClientRect();
        setP(Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight))));
      } else {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      }
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [target]);
  return (
    <div aria-hidden="true" data-slot="scroll-progress" className={cn(fixed ? "fixed inset-x-0 top-0 z-50" : "relative w-full", "h-5 pointer-events-none", className)} {...props}>
      <div className="absolute inset-x-0 top-2 border-t-2 border-dashed border-fg/25" />
      <div className="absolute start-0 top-[7px] h-[4px] rounded-e-full bg-primary" style={{ width: `${p * 100}%` }} />
      <span
        className="absolute top-0 grid size-5 -translate-x-1/2 place-items-center rounded-full border-2 border-edge bg-accent text-[10px] text-on-accent shadow-sticker rtl:translate-x-1/2"
        style={{ insetInlineStart: `${p * 100}%`, rotate: `${p * 360}deg` }}
      >
        {marker}
      </span>
    </div>
  );
}

/* ---- ScrollStory ------------------------------------------------------------- */

export interface ScrollStoryStep {
  title: React.ReactNode;
  body?: React.ReactNode;
}

export interface ScrollStoryProps extends Omit<React.ComponentProps<"section">, "children"> {
  steps: ScrollStoryStep[];
  /** What sits in the pinned panel; gets the current step index. */
  renderVisual: (active: number) => React.ReactNode;
  label?: string;
}

/**
 * ScrollStory — the visual stays pinned while steps scroll past; each step
 * changes it. All the words are in the page, so nothing hides behind animation.
 */
export function ScrollStory({ steps, renderVisual, label, className, ...props }: ScrollStoryProps) {
  const [active, setActive] = React.useState(0);
  const refs = React.useRef<(HTMLLIElement | null)[]>([]);
  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        const best = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) setActive(Number((best.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-40% 0px -40% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [steps.length]);

  return (
    <section data-slot="scroll-story" aria-label={label} className={cn("grid gap-8 md:grid-cols-2 md:gap-14", className)} {...props}>
      <div className="md:order-2">
        <div className="sticky top-[max(1.5rem,calc(50dvh-12rem))] grid min-h-72 place-items-center">{renderVisual(active)}</div>
      </div>
      <ol className="m-0 flex list-none flex-col p-0 md:order-1">
        {steps.map((s, i) => (
          <li
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            data-index={i}
            data-active={i === active ? "" : undefined}
            aria-current={i === active ? "step" : undefined}
            className="flex min-h-[60dvh] flex-col justify-center gap-2 opacity-45 transition-opacity duration-300 data-active:opacity-100 motion-reduce:opacity-100"
          >
            <span className="grid size-9 place-items-center rounded-full border-[3px] border-edge bg-primary font-display font-extrabold text-on-primary shadow-sticker">{i + 1}</span>
            <h3 className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">{s.title}</h3>
            {s.body ? <div className="max-w-[42ch] text-fg-muted">{s.body}</div> : null}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---- PageTransition ---------------------------------------------------------- */

/**
 * PageTransition — new pages get slapped on. Give it something that changes per
 * page (e.g. the pathname) as `id`. For same-page swaps, use `withViewTransition`.
 */
export function PageTransition({ id, className, ...props }: React.ComponentProps<"div"> & { id: string }) {
  return <div key={id} data-slot="page-transition" className={cn("yay-page-in", className)} {...props} />;
}

/** Runs a DOM update inside the browser's View Transition when supported. */
export function withViewTransition(update: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (doc.startViewTransition && !calm) doc.startViewTransition(update);
  else update();
}

/* ---- StickerBomb ------------------------------------------------------------- */

export interface StickerBombProps extends Omit<React.ComponentProps<"section">, "children"> {
  /** The stickers that pile up. 6–12 works best. */
  stickers: React.ReactNode[];
  /** What's revealed when they peel away. */
  children: React.ReactNode;
  /** How long the scroll runs, in viewport heights. */
  length?: number;
  /** Small "keep scrolling" cue shown before you start. Null hides it. */
  hint?: React.ReactNode;
}

/**
 * StickerBomb — a hero that pins while stickers fly in and pile up as you
 * scroll, then peel away to reveal the headline. In calm mode the headline
 * shows straight away with the stickers resting around it.
 */
export function StickerBomb({ stickers, children, length = 2.6, hint = "Scroll ↓", className, style, ...props }: StickerBombProps) {
  const ref = React.useRef<HTMLElement>(null);
  const calm = useCalm(ref);
  const p = useScrollProgress(ref, "pinned");
  const n = stickers.length;
  const peel = calm ? 1 : Math.min(1, Math.max(0, (p - 0.62) / 0.3));

  return (
    <section
      ref={ref}
      data-slot="sticker-bomb"
      className={cn("relative", className)}
      style={{ height: calm ? undefined : `${length * 100}dvh`, ...style }}
      {...props}
    >
      <div className={cn("relative grid place-items-center overflow-hidden", calm ? "min-h-[80dvh] py-16" : "sticky top-0 h-dvh")}>
        {/* the headline is there from the first frame; stickers pile over it, then peel off */}
        <div className="relative z-10 flex max-w-3xl flex-col items-center px-6 text-center" style={{ scale: calm ? undefined : String(0.96 + peel * 0.04) }}>
          {children}
        </div>
        {hint && !calm ? (
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-pill border-2 border-edge bg-surface px-3 py-1 font-display text-xs font-bold shadow-sticker transition-opacity duration-300"
            style={{ opacity: p < 0.08 ? 1 : 0 }}
          >
            {hint}
          </span>
        ) : null}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
          {stickers.map((s, i) => {
            // the first couple are already stuck down, so the opening frame is never empty
            const start = 0.04 + (i / n) * 0.5;
            const t = calm ? 1 : Math.min(1, Math.max(0, (p - start) / 0.14));
            // pile near the middle while landing; drift to the edges as they peel
            const angle = jitter(i, 3) * Math.PI * 2;
            const pileX = Math.cos(angle) * (8 + jitter(i, 5) * 14);
            const pileY = Math.sin(angle) * (6 + jitter(i, 7) * 10);
            const edgeX = Math.cos(angle) * (34 + jitter(i, 2) * 10);
            const edgeY = Math.sin(angle) * (30 + jitter(i, 4) * 10);
            const x = calm ? edgeX : pileX + (edgeX - pileX) * peel;
            const y = calm ? edgeY : pileY + (edgeY - pileY) * peel - (1 - t) * 30;
            const rot = (jitter(i, 9) - 0.5) * 50 + (1 - t) * 40;
            return (
              <div
                key={i}
                className="absolute left-1/2 top-1/2"
                style={{
                  translate: `calc(-50% + ${x.toFixed(2)}vw) calc(-50% + ${y.toFixed(2)}vh)`,
                  rotate: `${rot.toFixed(1)}deg`,
                  scale: String(0.6 + t * 0.4 + (1 - t) * 0.8),
                  opacity: t,
                  zIndex: i,
                }}
              >
                {s}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---- ScrollMarquee ----------------------------------------------------------- */

export interface ScrollMarqueeProps extends React.ComponentProps<"div"> {
  /** Names the row for screen readers. */
  label: string;
  /** px per second at rest. */
  speed?: number;
  reverse?: boolean;
  pauseLabel?: string;
  playLabel?: string;
}

/**
 * ScrollMarquee — a row that drifts on its own, then speeds up and leans while
 * you scroll fast. Pausable; in calm mode it's a still row you can scroll sideways.
 */
export function ScrollMarquee({ label, speed = 40, reverse = false, pauseLabel = "Pause", playLabel = "Play", className, children, ...props }: ScrollMarqueeProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [paused, setPaused] = React.useState(false);
  const [hover, setHover] = React.useState(false);

  React.useEffect(() => {
    if (calm) return;
    const track = trackRef.current;
    if (!track) return;
    let x = 0, last = performance.now(), lastY = window.scrollY, boost = 0, raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      boost += (Math.min(40, Math.abs(dy)) * 30 - boost) * 0.1;
      const scale = motionScale(track);
      const v = paused || hover ? 0 : (speed + boost) / scale;
      const half = track.scrollWidth / 2 || 1;
      x = (x + v * dt) % half;
      const skew = paused || hover ? 0 : Math.max(-12, Math.min(12, dy * 0.6));
      track.style.translate = `${reverse ? x - half : -x}px 0`;
      track.style.setProperty("--skew", `${skew.toFixed(2)}deg`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [calm, paused, hover, speed, reverse]);

  const items = React.Children.toArray(children);
  return (
    <div
      ref={ref}
      data-slot="scroll-marquee"
      role="region"
      aria-label={label}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocusCapture={() => setHover(true)}
      onBlurCapture={() => setHover(false)}
      className={cn("relative flex items-center gap-3", className)}
      {...props}
    >
      <div tabIndex={calm ? 0 : undefined} className={cn("min-w-0 flex-1 rounded-card outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus", calm ? "overflow-x-auto" : "overflow-hidden")}>
        <div ref={trackRef} className="flex w-max items-center gap-6 py-3" style={{ willChange: "translate" }}>
          {[0, 1].map((copy) => (
            <div key={copy} aria-hidden={copy === 1 || undefined} className="flex items-center gap-6 [&>*]:transition-transform [&>*]:[transform:skewX(var(--skew,0deg))]">
              {copy === 1 && calm ? null : items}
            </div>
          ))}
        </div>
      </div>
      {calm ? null : (
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          aria-label={paused ? playLabel : pauseLabel}
          className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-edge bg-surface shadow-sticker outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
            {paused ? <path d="M8 5v14l11-7z" /> : <path d="M7 5h4v14H7zM13 5h4v14h-4z" />}
          </svg>
        </button>
      )}
    </div>
  );
}
