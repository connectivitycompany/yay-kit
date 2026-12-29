"use client";

import { useEffect, useRef, type ComponentProps } from "react";
import { cn } from "../../lib/cn";
import { graphemes, isCalm, motionScale } from "./hooks";

/* ---- JellyText ----------------------------------------------------------------- */

export interface JellyTextProps extends Omit<ComponentProps<"span">, "children"> {
  children: string;
  /** From 0, set hard, to 1, barely holding together. */
  wobble?: number;
}

/** JellyText — letters turned out of a mould. Poke one and its neighbours feel it. */
export const JellyText = ({ children, wobble = 0.5, className, ...props }: JellyTextProps) => {
  const root = useRef<HTMLSpanElement>(null), going = useRef(new Set<number>());
  const poke = (i: number) => {
    const el = root.current;
    if (!el || isCalm(el)) return;
    const all = [...el.querySelectorAll<HTMLElement>("[data-letter]")], ms = motionScale(el);
    [0, 1, 2].forEach((away) => new Set([i - away, i + away]).forEach((k) => {
      const l = all[k];
      if (!l?.animate || going.current.has(k)) return;
      const f = wobble * [0.62, 0.34, 0.16][away]!, keys = [0, 1, -0.72, 0.46, -0.27, 0.14, -0.06, 0].map((v) => ({ scale: `${(1 + v * f * 0.8).toFixed(4)} ${(1 - v * f).toFixed(4)}`, transform: `skewX(${(v * f * 14 * (k < i ? -1 : 1)).toFixed(2)}deg)` }));
      going.current.add(k);
      const free = () => going.current.delete(k);
      l.animate(keys, { duration: 950 * ms, delay: away * 55 * ms, easing: "ease-in-out" }).finished.then(free, free);
    }));
  };
  let n = 0;
  return (
    <span ref={root} data-slot="jelly-text" className={cn("inline-block", className)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, w) => (
          <span key={w}>
            {w ? " " : null}
            <span className="inline-block whitespace-nowrap">
              {graphemes(word).map((g) => { const i = n++; return <span key={i} data-letter="" className="inline-block origin-[50%_82%]" onPointerEnter={() => poke(i)}>{g}</span>; })}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
};

/* ---- SundialText --------------------------------------------------------------- */

export interface SundialTextProps extends ComponentProps<"span"> {
  /** The longest shadow, in pixels. */
  length?: number;
  /** The shadow. Defaults to a soft version of the text colour. */
  shade?: string;
}

/** SundialText — your pointer is the sun, and the words throw a long shadow away from it. */
export const SundialText = ({ length = 46, shade = "color-mix(in oklab, currentColor 9%, transparent)", className, style, children, ...props }: SundialTextProps) => {
  const root = useRef<HTMLSpanElement>(null), n = 16;
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (isCalm(el)) return;
        const r = el.getBoundingClientRect(), x = r.left + r.width / 2 - e.clientX, y = r.top + r.height / 2 - e.clientY, far = Math.hypot(x, y) || 1, long = Math.min(1, far / 380);
        el.style.setProperty("--sun-x", ((x / far) * long).toFixed(3));
        el.style.setProperty("--sun-y", ((y / far) * long).toFixed(3));
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("pointermove", move); };
  }, []);
  return (
    <span
      ref={root} data-slot="sundial-text" className={cn("inline-block", className)}
      style={{ textShadow: Array.from({ length: n }, (_, i) => { const px = (((i + 1) / n) * length).toFixed(2); return `calc(var(--sun-x, 0.5) * ${px}px) calc(var(--sun-y, 0.6) * ${px}px) ${(i * 0.16).toFixed(2)}px ${shade}`; }).join(", "), ...style }}
      {...props}
    >{children}</span>
  );
};
