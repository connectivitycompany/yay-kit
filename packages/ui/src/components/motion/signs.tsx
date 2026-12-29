"use client";

import { Fragment, useState, type ComponentProps, type CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { graphemes, jitter } from "./hooks";

/* ---- NeonSign ------------------------------------------------------------------ */

export interface NeonSignProps extends Omit<ComponentProps<"span">, "children" | "color"> {
  children: string;
  /** The gas. Any colour; bright ones glow best. */
  color?: string;
  on?: boolean;
  /** Which letter has a bad connection, counted from 1. */
  faulty?: number;
}

/** NeonSign — words bent out of glass tube. It stutters on, and one letter can have a bad connection. */
export const NeonSign = ({ children, color = "#ff4d8d", on = true, faulty, className, style, ...props }: NeonSignProps) => {
  let n = 0;
  return (
    <span data-slot="neon-sign" data-on={on || undefined} className={cn("inline-block max-w-full rounded-card border-2 border-[#37323f] bg-[#17141c] px-[0.7em] py-[0.42em] text-center font-display text-5xl font-semibold leading-tight tracking-[0.01em]", className)} style={{ "--yay-neon": color, ...style } as CSSProperties} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, w) => (
          <Fragment key={w}>
            {w ? " " : null}
            <span className="inline-block whitespace-nowrap">{graphemes(word).map((g, i) => <span key={i} className="yay-neon" data-faulty={++n === faulty || undefined} style={{ animationDelay: `${Math.round(jitter(n, 3) * 260)}ms` }}>{g}</span>)}</span>
          </Fragment>
        ))}
      </span>
    </span>
  );
};

/* ---- CutLetters ---------------------------------------------------------------- */

export interface CutLettersProps extends Omit<ComponentProps<"span">, "children"> {
  children: string;
  /** Another number, another set of letters. */
  seed?: number;
  /** A letter gets swapped for another cutting when the pointer touches it. */
  interactive?: boolean;
}

const papers = [["#f4ead2", "#23201d"], ["#c8402e", "#fff8e8"], ["#3b352f", "#f4ead2"], ["#efb92f", "#23201d"], ["#2f6274", "#fff8e8"], ["#ffffff", "#b03324"], ["#dcd6c8", "#1f3d4a"], ["#e6a9a0", "#23201d"]] as const;
const faces = ["Georgia, 'Times New Roman', serif", "Impact, 'Arial Narrow', sans-serif", "'Courier New', ui-monospace, monospace", "var(--font-display, inherit)", "'Arial Black', system-ui, sans-serif", "'Bodoni 72', Didot, 'Times New Roman', serif"];

/** CutLetters — a line of letters cut out of old magazines. Touch one and it's swapped for another cutting. */
export const CutLetters = ({ children, seed = 1, interactive = true, className, ...props }: CutLettersProps) => {
  const [swaps, setSwaps] = useState<Record<number, number>>({});
  let n = 0;
  return (
    <span data-slot="cut-letters" className={cn("inline-block text-6xl leading-none", className)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="flex flex-wrap items-center gap-x-[0.45em] gap-y-[0.18em]">
        {children.split(" ").map((word, w) => (
          <span key={w} className="flex flex-wrap gap-[0.05em]">
            {graphemes(word).map((g) => {
              const i = n++, k = seed * 17 + (swaps[i] ?? 0) * 29, r = (x: number) => jitter(i + k, x);
              // no two neighbours on the same paper
              const [bg, ink] = papers[(i * 3 + Math.floor(jitter(k, 1) * 8)) % papers.length]!;
              const c = (x: number) => (r(x) * 7).toFixed(1);
              return (
                <span key={i} onPointerEnter={interactive ? () => setSwaps((s) => ({ ...s, [i]: (s[i] ?? 0) + 1 })) : undefined} className="grid h-[1.18em] w-[0.92em] place-items-center [filter:drop-shadow(0_1px_1px_rgb(0_0_0/0.35))]" style={{ rotate: `${((r(2) - 0.5) * 13).toFixed(1)}deg`, translate: `0 ${((r(3) - 0.5) * 0.14).toFixed(3)}em` }}>
                  <span className="grid size-full place-items-center" style={{ background: bg, color: ink, fontFamily: faces[Math.floor(r(4) * faces.length)], fontWeight: r(5) > 0.4 ? 800 : 500, fontStyle: r(6) > 0.82 ? "italic" : "normal", clipPath: `polygon(${c(7)}% ${c(8)}%, ${100 - Number(c(9))}% ${c(10)}%, ${100 - Number(c(11))}% ${100 - Number(c(12))}%, ${c(13)}% ${100 - Number(c(14))}%)` }}>
                    <span style={{ fontSize: `${(0.72 + r(15) * 0.2).toFixed(2)}em` }}>{r(16) > 0.55 ? g.toLocaleUpperCase() : g}</span>
                  </span>
                </span>
              );
            })}
          </span>
        ))}
      </span>
    </span>
  );
};
