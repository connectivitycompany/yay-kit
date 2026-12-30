"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { graphemes, isCalm, motionScale, useArmed, useInView } from "./hooks";

/* ---- TippyText ----------------------------------------------------------------- */

export interface TippyTextProps extends Omit<ComponentProps<"span">, "children"> {
  children: string;
  /** Milliseconds before they stand up again. */
  rest?: number;
}

/** TippyText — letters stood up like dominoes. Push one and the rest of the line goes with it. */
export const TippyText = ({ children, rest = 900, className, ...props }: TippyTextProps) => {
  const root = useRef<HTMLSpanElement>(null), busy = useRef(false), was = useRef(0);
  const push = (i: number, dir: 1 | -1) => {
    const el = root.current;
    if (busy.current || !el || isCalm(el)) return;
    const all = [...el.querySelectorAll<HTMLElement>("[data-letter]")], line = all.slice(dir > 0 ? i : 0, dir > 0 ? undefined : i + 1), ms = motionScale(el);
    if (dir < 0) line.reverse();
    if (!line[0]?.animate) return;
    busy.current = true;
    const step = 62, fall = 300, hold = line.length * step + rest, total = hold + fall + line.length * 34 + 260;
    const runs = line.map((l, k) => {
      // the last one has nobody to lean on, so it goes flat
      const lean = dir * (k === line.length - 1 ? 84 : 58), at = (t: number) => Math.min(1, t / total);
      l.style.transformOrigin = dir > 0 ? "88% 86%" : "12% 86%";
      return l.animate([
        { rotate: "0deg", offset: 0, easing: "linear" }, { rotate: "0deg", offset: at(k * step), easing: "cubic-bezier(.6,0,1,.6)" }, { rotate: `${lean}deg`, offset: at(k * step + fall * 0.7), easing: "ease-out" },
        { rotate: `${lean * 0.93}deg`, offset: at(k * step + fall * 0.86) }, { rotate: `${lean}deg`, offset: at(k * step + fall), easing: "linear" },
        { rotate: `${lean}deg`, offset: at(hold + (line.length - k) * 34), easing: "cubic-bezier(.3,1.5,.5,1)" }, { rotate: "0deg", offset: 1 },
      ], { duration: total * ms });
    });
    void Promise.allSettled(runs.map((r) => r.finished)).then(() => { busy.current = false; });
  };
  let n = 0;
  return (
    <span ref={root} data-slot="tippy-text" className={cn("inline-block", className)} {...props}>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" onPointerMove={(e) => { was.current = e.clientX; }}>
        {children.split(" ").map((word, w) => (
          <span key={w}>
            {w ? " " : null}
            <span className="inline-block whitespace-nowrap">
              {graphemes(word).map((g) => { const i = n++; return <span key={i} data-letter="" className="inline-block" onPointerEnter={(e) => push(i, e.clientX >= was.current ? 1 : -1)}>{g}</span>; })}
            </span>
          </span>
        ))}
      </span>
    </span>
  );
};

/* ---- RollerText ---------------------------------------------------------------- */

export interface RollerTextProps extends Omit<ComponentProps<"span">, "children"> {
  children: string;
  /** The paint. Defaults to your primary colour. */
  colour?: string;
  /** Milliseconds for the whole coat. */
  duration?: number;
  /** Paint it again when it's pressed. */
  again?: boolean;
}

/** RollerText — a paint roller goes over the wall and leaves your words behind. */
export const RollerText = ({ children, colour = "var(--yay-color-primary)", duration = 1500, again = true, className, style, onClick, ...props }: RollerTextProps) => {
  const root = useRef<HTMLSpanElement>(null), roller = useRef<HTMLSpanElement>(null), paint = useRef<HTMLSpanElement>(null);
  const armed = useArmed(), seen = useInView(root);
  const [round, setRound] = useState(0);
  const waiting = armed && !seen;
  useEffect(() => {
    const el = root.current, r = roller.current, p = paint.current;
    if (!seen || !el || !r?.animate || !p || isCalm(el)) return;
    // two strokes: down the top half to the right, back along the bottom
    const o = { duration: duration * motionScale(el), easing: "ease-in-out" };
    const cut = (a: number, b: number) => `polygon(-4% -20%, ${a}% -20%, ${a}% 54%, 104% 54%, 104% 120%, ${b}% 120%, ${b}% 54%, -4% 54%)`;
    const all = [
      p.animate({ clipPath: [cut(-4, 104), cut(104, 104), cut(104, 104), cut(104, -4)], offset: [0, 0.46, 0.54, 1] }, o),
      r.animate({ left: ["-4%", "104%", "104%", "-4%"], top: ["-8%", "-8%", "44%", "44%"], opacity: [1, 1, 1, 1], offset: [0, 0.46, 0.54, 1] }, o),
    ];
    return () => all.forEach((a) => a.cancel());
  }, [seen, round, duration]);
  return (
    <span ref={root} data-slot="roller-text" className={cn("relative inline-block px-[0.35em] py-[0.16em] text-white", className)} style={{ "--paint": colour, ...style } as CSSProperties} onClick={(e) => { onClick?.(e); if (again) setRound(round + 1); }} {...props}>
      <span ref={paint} className={cn("relative inline-block", waiting && "opacity-0")}>
        <svg aria-hidden="true" viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute -inset-x-[0.35em] -inset-y-[0.16em] -z-1 h-[calc(100%+0.32em)] w-[calc(100%+0.7em)]"><path fill="var(--paint)" d="M5 4 60 2l90 2 120-3 122 2 5 12-3 14 4 16-4 20 3 18-4 13-90-2-118 3-92-3-86 3-6-14 3-16-4-18 4-17-3-14z" /><path stroke="#fff" strokeOpacity=".2" strokeWidth="1.4" fill="none" d="M20 14h150M210 26h170M12 44h90M150 60h220M30 78h190M260 86h110" vectorEffect="non-scaling-stroke" /></svg>
        <span className="relative min-w-0 wrap-anywhere">{children}</span>
      </span>
      <span ref={roller} aria-hidden="true" className="pointer-events-none absolute z-1 h-[62%] w-[0.5em] opacity-0">
        <svg viewBox="0 0 30 90" preserveAspectRatio="none" className="size-full overflow-visible"><rect x="3" width="24" height="90" rx="5" fill="var(--paint)" /><rect x="7" y="4" width="5" height="82" rx="2.5" fill="#fff" fillOpacity=".35" /><path d="M15 92v12h22v26" fill="none" stroke="#8d949c" strokeWidth="5" vectorEffect="non-scaling-stroke" /><rect x="30" y="126" width="14" height="44" rx="6" fill="#d94f35" /></svg>
      </span>
    </span>
  );
};
