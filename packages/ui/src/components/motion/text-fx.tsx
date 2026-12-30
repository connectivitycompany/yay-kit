"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { graphemes, motionScale, useCalm, useInView } from "./hooks";

/* ---- TypingText -------------------------------------------------------------- */

export interface TypingTextProps extends Omit<ComponentProps<"span">, "children"> {
  /** One line, or several to type, erase and replace in turn. */
  text: string | string[];
  /** ms per character. */
  speed?: number;
  /** ms a finished line stays. */
  hold?: number;
  /** Times through the list before it settles on the first line (WCAG 2.2.2). 0 = forever. */
  rounds?: number;
  cursor?: boolean;
}

/** TypingText — a line types itself; several lines take turns. Screen readers hear the first line, once. */
export const TypingText = ({ text, speed = 60, hold = 1600, rounds = 2, cursor = true, className, ...props }: TypingTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const calm = useCalm(ref);
  const inView = useInView(ref);
  const lines = Array.isArray(text) ? text : [text];
  const [{ step, n, erasing }, set] = useState({ step: 0, n: 0, erasing: false });
  const line = lines[step % lines.length] ?? "";
  const last = lines.length < 2 || (rounds > 0 && step >= rounds * lines.length);
  const done = n >= line.length && last;

  useEffect(() => {
    if (!inView || calm || done) return;
    const full = n >= line.length;
    const wait = erasing ? speed / 2 : full ? hold : speed;
    const t = setTimeout(() => {
      set((s) => {
        if (!s.erasing) return full ? { ...s, erasing: true } : { ...s, n: s.n + 1 };
        return s.n > 0 ? { ...s, n: s.n - 1 } : { step: s.step + 1, n: 0, erasing: false };
      });
    }, wait * motionScale(ref.current));
    return () => clearTimeout(t);
  }, [inView, calm, done, erasing, n, line, speed, hold]);

  // the box keeps the size of the longest line, so nothing around it jumps
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <span ref={ref} data-slot="typing-text" className={cn("inline-grid text-start", className)} {...props}>
      <span className="sr-only">{lines[0]}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">{longest}{cursor ? <Caret /> : null}</span>
      <span aria-hidden="true" className="col-start-1 row-start-1">
        {calm ? lines[0] : line.slice(0, n)}
        {cursor && !calm && !done ? <Caret /> : null}
      </span>
    </span>
  );
};

const Caret = () => <span className="yay-caret ms-[0.06em] inline-block h-[0.95em] w-[0.09em] translate-y-[0.14em] rounded-full bg-primary" />;

/* ---- ShimmerText ------------------------------------------------------------- */

export interface ShimmerTextProps extends ComponentProps<"span"> {
  /** Seconds per sweep. */
  duration?: number;
  /** Letters also hop as the glint passes. Needs plain text inside. */
  wave?: boolean;
}

/** ShimmerText — a glint runs across the letters. Good for “Thinking…” and other waiting lines. */
export const ShimmerText = ({ duration = 2.4, wave = false, className, style, children, ...props }: ShimmerTextProps) => {
  const vars = { ["--dur" as string]: `${duration}s`, ...style };
  if (wave && typeof children === "string") {
    const letters = graphemes(children);
    return (
      <span data-slot="shimmer-text" className={cn("inline-block whitespace-pre-wrap", className)} style={vars} {...props}>
        <span className="sr-only">{children}</span>
        <span aria-hidden="true">
          {letters.map((ch, i) => (
            <span key={i} data-fx="" className="yay-wave-letter inline-block whitespace-pre" style={{ ["--at" as string]: (i / letters.length).toFixed(3) }}>{ch}</span>
          ))}
        </span>
      </span>
    );
  }
  return <span data-slot="shimmer-text" data-fx="" className={cn("yay-shimmer-text", className)} style={vars} {...props}>{children}</span>;
};

/* ---- GradientText ------------------------------------------------------------ */

export interface GradientTextProps extends ComponentProps<"span"> {
  /** Any CSS colours. Check they stand out from your background. */
  colors?: string[];
  /** Seconds for one drift. */
  duration?: number;
  /** A neon halo in the same colours. */
  glow?: boolean;
}

const themeColors = ["var(--yay-color-primary)", "var(--yay-color-accent)", "var(--yay-color-success)"];

/** GradientText — text filled with your theme's colours, drifting slowly. */
export const GradientText = ({ colors = themeColors, duration = 12, glow = false, className, style, ...props }: GradientTextProps) => (
  <span
    data-slot="gradient-text"
    data-fx=""
    className={cn("yay-gradient-text", className)}
    style={{ backgroundImage: `linear-gradient(90deg, ${[...colors, colors[0]].join(", ")})`, ["--dur" as string]: `${duration}s`, filter: glow ? `drop-shadow(0 0 0.18em color-mix(in oklab, ${colors[0]} 70%, transparent)) drop-shadow(0 0 0.5em color-mix(in oklab, ${colors[1] ?? colors[0]} 45%, transparent))` : undefined, ...style }}
    {...props}
  />
);

/* ---- HighlighterText --------------------------------------------------------- */

const penTone = {
  sunny: "[--pen:var(--yay-color-accent)] [--pen-ink:var(--yay-color-on-accent)] min-w-0 wrap-anywhere",
  tomato: "[--pen:var(--yay-color-primary)] [--pen-ink:var(--yay-color-on-primary)] min-w-0 wrap-anywhere",
  mint: "[--pen:var(--yay-color-success)] [--pen-ink:var(--yay-color-on-success)] min-w-0 wrap-anywhere",
};

export interface HighlighterTextProps extends ComponentProps<"mark"> {
  tone?: keyof typeof penTone;
  /** ms before the pen starts. */
  delay?: number;
}

/** HighlighterText — a marker pen sweeps over the words when they scroll into view. */
export const HighlighterText = ({ tone = "sunny", delay = 0, className, style, ...props }: HighlighterTextProps) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref);
  return (
    <mark
      ref={ref}
      data-slot="highlighter-text"
      data-fx=""
      data-state={inView ? "on" : "off"}
      className={cn("yay-highlighter", penTone[tone], className)}
      style={{ ["--delay" as string]: `${delay}ms`, ...style }}
      {...props}
    />
  );
};

/* ---- MorphText --------------------------------------------------------------- */

export interface MorphTextProps extends Omit<ComponentProps<"span">, "children"> {
  words: string[];
  /** ms each word stays. */
  interval?: number;
  /** Rounds before it settles on the first word (WCAG 2.2.2). 0 = forever. */
  rounds?: number;
}

/** Same letter, same turn → same key, so shared letters travel instead of being swapped. */
const lettersOf = (word: string) => {
  const seen: Record<string, number> = {};
  return [...word].map((ch) => ({ ch, key: `${ch}${(seen[ch] = (seen[ch] ?? 0) + 1)}` }));
};

/** MorphText — one word turns into the next; letters they share glide to their new place. */
export const MorphText = ({ words, interval = 2200, rounds = 3, className, ...props }: MorphTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const row = useRef<HTMLSpanElement>(null);
  const places = useRef(new Map<string, number>());
  const calm = useCalm(ref);
  const [step, setStep] = useState(0);
  const [hold, setHold] = useState(false);
  const settled = words.length < 2 || (rounds > 0 && step >= rounds * words.length);
  const word = words[calm ? 0 : step % words.length] ?? "";

  useEffect(() => {
    if (calm || hold || settled) return;
    const t = setTimeout(() => setStep((s) => s + 1), interval * motionScale(ref.current));
    return () => clearTimeout(t);
  }, [calm, hold, settled, step, interval]);

  useLayoutEffect(() => {
    const next = new Map<string, number>();
    const first = places.current.size === 0;
    const duration = 520 * motionScale(ref.current);
    row.current?.querySelectorAll<HTMLElement>("[data-letter]").forEach((el) => {
      const key = el.dataset.letter!;
      const left = el.offsetLeft;
      next.set(key, left);
      if (first || calm) return;
      const from = places.current.get(key);
      const frames = from === undefined ? [{ opacity: 0, translate: "0 0.5em", scale: 0.6 }, {}] : [{ translate: `${from - left}px 0` }, {}];
      el.animate?.(frames as Keyframe[], { duration, easing: "cubic-bezier(0.34, 1.3, 0.64, 1)" });
    });
    places.current = next;
  }, [word, calm]);

  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <span
      ref={ref}
      data-slot="morph-text"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      className={cn("inline-grid whitespace-nowrap align-bottom", className)}
      {...props}
    >
      <span className="sr-only">{words[0]}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {[...longest].map((ch, i) => <span key={i} className="inline-block whitespace-pre">{ch}</span>)}
      </span>
      <span ref={row} aria-hidden="true" className="relative col-start-1 row-start-1">
        {lettersOf(word).map(({ ch, key }) => (
          <span key={key} data-letter={key} className="inline-block whitespace-pre">{ch}</span>
        ))}
      </span>
    </span>
  );
};
