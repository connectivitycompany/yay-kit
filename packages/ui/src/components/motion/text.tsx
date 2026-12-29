"use client";

import { useEffect, useRef, useState, type ComponentProps, type HTMLAttributes } from "react";
import { cn } from "../../lib/cn";
import { jitter, motionScale, useArmed, useCalm, useInView } from "./hooks";

/* ---- SlapText ---------------------------------------------------------------- */

export interface SlapTextProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  children: string;
  /** ms between letters. */
  gap?: number;
  as?: "span" | "h1" | "h2" | "h3" | "p";
}

/** SlapText — each letter gets stuck down in turn when the line scrolls into view. Read as one word by screen readers. */
export const SlapText = ({ children, gap = 45, as: Tag = "span", className, style, ...props }: SlapTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const armed = useArmed();
  const inView = useInView(ref);
  const letters = [...children];
  return (
    <Tag className={className} {...props}>
      <span className="sr-only">{children}</span>
      <span
        ref={ref}
        aria-hidden="true"
        data-armed={armed ? "" : undefined}
        data-state={inView ? "shown" : "hidden"}
        style={{ ["--yay-letter-gap" as string]: `${gap}ms`, ...style }}
      >
        {letters.map((ch, i) => (
          <span key={i} className="yay-slap-letter" style={{ ["--i" as string]: i, ["--r" as string]: `${((jitter(i) - 0.5) * 30).toFixed(1)}deg` }}>
            {ch}
          </span>
        ))}
      </span>
    </Tag>
  );
};

/* ---- WordSwap ---------------------------------------------------------------- */

export interface WordSwapProps extends Omit<ComponentProps<"span">, "children"> {
  words: string[];
  /** ms each word stays. */
  interval?: number;
  /** Rounds through the list before it settles on the first word (WCAG 2.2.2). 0 = forever. */
  rounds?: number;
}

/**
 * WordSwap — one word peels off and the next slaps on. Pauses on hover/focus,
 * settles after a few rounds, and stays on the first word in calm mode.
 * Screen readers hear just the first word, once.
 */
export const WordSwap = ({ words, interval = 2200, rounds = 3, className, ...props }: WordSwapProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const calm = useCalm(ref);
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [hold, setHold] = useState(false);
  const steps = useRef(0);

  useEffect(() => {
    if (calm || hold || words.length < 2) return;
    const limit = rounds ? rounds * words.length : Infinity;
    if (steps.current >= limit) return;
    const t = setTimeout(() => {
      steps.current += 1;
      setPrev(i);
      setI((v) => (steps.current >= limit ? 0 : (v + 1) % words.length));
    }, interval * motionScale(ref.current));
    return () => clearTimeout(t);
  }, [calm, hold, i, interval, rounds, words.length]);

  // the box keeps the width of the longest word, so the line never jumps
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <span
      ref={ref}
      data-slot="word-swap"
      onPointerEnter={() => setHold(true)}
      onPointerLeave={() => setHold(false)}
      className={cn("relative inline-grid align-bottom", className)}
      {...props}
    >
      <span className="sr-only">{words[0]}</span>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">{longest}</span>
      {prev !== null && prev !== i ? (
        <span key={`out-${prev}-${steps.current}`} aria-hidden="true" className="yay-word-out col-start-1 row-start-1" onAnimationEnd={() => setPrev(null)}>
          {words[prev]}
        </span>
      ) : null}
      <span key={`in-${i}-${steps.current}`} aria-hidden="true" className={cn("col-start-1 row-start-1", steps.current > 0 && "yay-word-in")}>
        {words[i]}
      </span>
    </span>
  );
};

/* ---- RollingNumber ----------------------------------------------------------- */

export interface RollingNumberProps extends Omit<ComponentProps<"span">, "children"> {
  value: number;
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

/** RollingNumber — digits roll up like an odometer when they come into view. The real number is what's read out. */
export const RollingNumber = ({ value, format, locale, className, ...props }: RollingNumberProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref);
  const text = new Intl.NumberFormat(locale ?? "en-US", format).format(value);
  let d = 0;
  return (
    <span ref={ref} data-slot="rolling-number" className={cn("inline-flex tabular-nums", className)} {...props}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-flex overflow-hidden" style={{ height: "1.1em", lineHeight: "1.1em" }}>
        {[...text].map((ch, i) => {
          if (!/\d/.test(ch)) return <span key={i}>{ch}</span>;
          const n = Number(ch);
          const idx = d++;
          return (
            <span key={i} className="yay-roll-col flex flex-col" style={{ ["--i" as string]: idx, translate: `0 ${inView ? -n * 1.1 : 0}em` }}>
              {Array.from({ length: 10 }, (_, k) => (
                <span key={k} style={{ height: "1.1em" }}>{k}</span>
              ))}
            </span>
          );
        })}
      </span>
    </span>
  );
};

/* ---- LabelText --------------------------------------------------------------- */

export interface LabelTextProps extends Omit<ComponentProps<"span">, "children"> {
  children: string;
  /** ms per character. */
  speed?: number;
  tone?: "ink" | "tomato" | "mint" | "sky";
}

const tapeTone = { ink: "before:bg-ink text-[#fff]", tomato: "before:bg-primary text-on-primary", mint: "before:bg-success text-on-success", sky: "before:bg-sky text-ink" };

/** One piece of tape, cut with pinking shears at both ends: four whole teeth, whatever the size. */
const teeth = Array.from({ length: 9 }, (_, i) => [i * 12.5, i % 2 === 0] as const);
const tapeCut = `polygon(${[...teeth.map(([y, inner]) => `${inner ? "0.3em" : "0"} ${y}%`), ...[...teeth].reverse().map(([y, inner]) => `${inner ? "calc(100% - 0.3em)" : "100%"} ${y}%`)].join(", ")})`;

/** LabelText — embossed label-maker tape that types itself when it scrolls into view. */
export const LabelText = ({ children, speed = 70, tone = "ink", className, style, ...props }: LabelTextProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const calm = useCalm(ref);
  const inView = useInView(ref);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (calm) return setN(children.length);
    if (n >= children.length) return;
    const t = setTimeout(() => setN((v) => v + 1), speed * motionScale(ref.current));
    return () => clearTimeout(t);
  }, [inView, calm, n, children.length, speed]);
  return (
    <span
      ref={ref}
      data-slot="label-text"
      className={cn(
        "relative isolate inline-flex items-center px-[1.1em] py-1 font-mono font-bold uppercase tracking-[0.2em] drop-shadow-[0_1px_1px_rgb(var(--yay-shadow-ink)/0.18)] [text-shadow:0_1px_0_rgb(255_255_255/0.35),0_-1px_0_rgb(0_0_0/0.35)]",
        "before:absolute before:inset-0 before:-z-10 before:[clip-path:var(--cut)]",
        tapeTone[tone],
        className,
      )}
      style={{ ["--cut" as string]: tapeCut, ...style }}
      {...props}
    >
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">{children.slice(0, n) || " "}</span>
      {n < children.length ? <span aria-hidden="true" className="yay-caret ms-0.5 inline-block h-[1em] w-[0.5em] bg-current/80" /> : null}
    </span>
  );
};

/* ---- StickerLoader ----------------------------------------------------------- */

export interface StickerLoaderProps extends ComponentProps<"span"> {
  variant?: "peel" | "tape" | "bounce";
  label?: string;
  size?: number;
}

/** StickerLoader — playful "working on it" loops: a peeling sticker, a tape roll, bouncing dots. */
export const StickerLoader = ({ variant = "peel", label = "Loading", size = 48, className, ...props }: StickerLoaderProps) => (
  <span role="status" data-slot="sticker-loader" className={cn("inline-grid place-items-center", className)} style={{ width: size, height: size }} {...props}>
    <span className="sr-only">{label}</span>
    {variant === "peel" ? (
      <span aria-hidden="true" className="relative block size-full">
        <span className="absolute inset-[12%] rounded-[22%] border-2 border-dashed border-fg/30" />
        <span className="yay-loader-peel absolute inset-[12%] rounded-[22%] border-[3px] border-[#fff] bg-accent shadow-sticker" />
      </span>
    ) : variant === "tape" ? (
      <svg aria-hidden="true" viewBox="0 0 48 48" className="yay-loader-tape size-full">
        <circle cx="24" cy="24" r="18" className="fill-primary" />
        <circle cx="24" cy="24" r="8" className="fill-canvas" />
        <circle cx="24" cy="24" r="18" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="70 200" />
      </svg>
    ) : (
      <span aria-hidden="true" className="yay-loader-bounce flex items-end gap-1">
        {["bg-primary", "bg-accent", "bg-success"].map((c, i) => (
          <span key={c} className={cn("block rounded-full border-2 border-edge shadow-sticker", c)} style={{ width: size / 4, height: size / 4, ["--i" as string]: i }} />
        ))}
      </span>
    )}
  </span>
);
