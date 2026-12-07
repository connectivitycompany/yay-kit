"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useCalm } from "./hooks";

/* ---- HoloCard ---------------------------------------------------------------- */

export interface HoloCardProps extends React.ComponentProps<"div"> {
  /** Max tilt in degrees. */
  tilt?: number;
  /** Foil strength 0–1. */
  shine?: number;
}

/**
 * HoloCard — a sticker card that tilts toward the pointer while a rainbow foil
 * slides across it. Keyboard focus gives it a gentle shine too. Calm mode: flat, faint foil.
 */
export function HoloCard({ tilt = 12, shine = 0.55, className, style, children, onPointerMove, onPointerLeave, ...props }: HoloCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [on, setOn] = React.useState(false);

  function move(e: React.PointerEvent<HTMLDivElement>) {
    onPointerMove?.(e);
    const el = ref.current;
    if (!el || calm || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * tilt).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * tilt).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--bx", `${(x * 100).toFixed(1)}%`);
    el.style.setProperty("--by", `${(y * 100).toFixed(1)}%`);
    el.style.setProperty("--hue", `${((x - y) * 60).toFixed(1)}deg`);
    setOn(true);
  }
  function leave(e: React.PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(e);
    const el = ref.current;
    if (!el) return;
    ["--rx", "--ry"].forEach((k) => el.style.setProperty(k, "0deg"));
    setOn(false);
  }

  return (
    <div
      ref={ref}
      data-slot="holo-card"
      onPointerMove={move}
      onPointerLeave={leave}
      className={cn(
        "group/holo relative isolate overflow-hidden rounded-card border-[5px] border-[#fff] bg-surface shadow-sticker-lift",
        "transition-[rotate,translate,scale,box-shadow] duration-200 ease-out [transform:perspective(900px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))]",
        "has-[:focus-visible]:-translate-y-1",
        on && "scale-[1.02]",
        className,
      )}
      style={style}
      {...props}
    >
      {children}
      <span
        aria-hidden="true"
        className={cn("yay-holo-sheen pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-300", !on && "yay-holo-anim")}
        style={{ opacity: calm ? shine * 0.25 : on ? shine : shine * 0.35 }}
      />
    </div>
  );
}

/* ---- FlipCard ---------------------------------------------------------------- */

export interface FlipCardProps extends Omit<React.ComponentProps<"div">, "children"> {
  front: React.ReactNode;
  back: React.ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** Label for the flip button. */
  flipLabel?: string;
}

/**
 * FlipCard — front and back, like turning a sticker over to its backing paper.
 * The flip button is a toggle; the hidden side is inert so focus never lands on it.
 */
export function FlipCard({ front, back, flipped: flippedProp, defaultFlipped = false, onFlippedChange, flipLabel = "Flip card", className, ...props }: FlipCardProps) {
  const [inner, setInner] = React.useState(defaultFlipped);
  const flipped = flippedProp ?? inner;
  const set = (v: boolean) => {
    if (flippedProp === undefined) setInner(v);
    onFlippedChange?.(v);
  };
  const face = "absolute inset-0 overflow-hidden rounded-card border-[5px] border-[#fff] shadow-sticker [backface-visibility:hidden]";
  return (
    <div data-slot="flip-card" data-state={flipped ? "back" : "front"} className={cn("relative [perspective:1200px]", className)} {...props}>
      <div className="yay-flip-inner relative size-full" style={{ rotate: flipped ? "y 180deg" : "y 0deg" }}>
        <div className={cn(face, "bg-surface")} inert={flipped || undefined} aria-hidden={flipped || undefined}>
          {front}
        </div>
        <div className={cn(face, "bg-sunken [rotate:y_180deg]")} inert={!flipped || undefined} aria-hidden={!flipped || undefined}>
          {back}
        </div>
      </div>
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={flipLabel}
        onClick={() => set(!flipped)}
        className="absolute -bottom-3 end-4 z-10 grid size-10 place-items-center rounded-full border-[3px] border-edge bg-accent text-on-accent shadow-sticker transition-[rotate] duration-300 hover:rotate-180 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:hover:rotate-0"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 12a8 8 0 0 1 13.7-5.6L20 9M20 4v5h-5M20 12a8 8 0 0 1-13.7 5.6L4 15M4 20v-5h5" />
        </svg>
      </button>
    </div>
  );
}

/* ---- CardStack --------------------------------------------------------------- */

export interface CardStackProps extends Omit<React.ComponentProps<"div">, "children"> {
  cards: React.ReactNode[];
  label: string;
  labels?: { next?: string; previous?: string; position?: (i: number, n: number) => string };
}

/**
 * CardStack — a fanned deck. Flick the top card away (it goes to the back), or
 * use the buttons / ← → keys. The current position is announced.
 */
export function CardStack({ cards, label, labels: l, className, ...props }: CardStackProps) {
  const labels = { next: "Next card", previous: "Previous card", position: (i: number, n: number) => `Card ${i} of ${n}`, ...l };
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const n = cards.length;
  const [top, setTop] = React.useState(0);
  const [drag, setDrag] = React.useState<{ x: number; y: number; id: number } | null>(null);
  const [fling, setFling] = React.useState<{ dir: number } | null>(null);
  const start = React.useRef<{ x: number; y: number } | null>(null);

  const go = (d: number) => setTop((t) => (t + d + n) % n);
  const flingAway = (dir: number) => {
    if (calm) return go(1);
    setFling({ dir });
    setTimeout(() => {
      setFling(null);
      go(1);
    }, 260);
  };

  return (
    <div
      ref={ref}
      data-slot="card-stack"
      role="region"
      aria-roledescription="card stack"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
        if (e.key === "ArrowRight") (e.preventDefault(), go(rtl ? -1 : 1));
        if (e.key === "ArrowLeft") (e.preventDefault(), go(rtl ? 1 : -1));
      }}
      className={cn("flex flex-col items-center gap-6 rounded-card outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-8 focus-visible:outline-focus", className)}
      {...props}
    >
      <div className="relative grid w-full place-items-center">
        {cards.map((card, i) => {
          const depth = (i - top + n) % n; // 0 = top
          if (depth > 3) return <div key={i} className="hidden" />;
          const isTop = depth === 0;
          const d = isTop && drag ? drag : null;
          const f = isTop && fling ? fling : null;
          return (
            <div
              key={i}
              inert={!isTop || undefined}
              aria-hidden={!isTop || undefined}
              onPointerDown={(e) => {
                if (!isTop || calm) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                start.current = { x: e.clientX, y: e.clientY };
                setDrag({ x: 0, y: 0, id: e.pointerId });
              }}
              onPointerMove={(e) => {
                if (!isTop || !start.current) return;
                setDrag({ x: e.clientX - start.current.x, y: e.clientY - start.current.y, id: e.pointerId });
              }}
              onPointerUp={() => {
                if (!isTop || !start.current) return;
                const dx = drag?.x ?? 0;
                start.current = null;
                setDrag(null);
                if (Math.abs(dx) > 90) flingAway(Math.sign(dx));
              }}
              onPointerCancel={() => {
                start.current = null;
                setDrag(null);
              }}
              className={cn(
                "col-start-1 row-start-1 w-full touch-pan-y select-none",
                isTop && !calm && "cursor-grab active:cursor-grabbing",
                !d && "transition-[translate,rotate,scale,opacity] duration-300 ease-[var(--yay-ease-pop)]",
              )}
              style={{
                zIndex: n - depth,
                translate: f ? `${f.dir * 120}% -10%` : d ? `${d.x}px ${d.y * 0.3}px` : `${depth * 10}px ${depth * 12}px`,
                rotate: f ? `${f.dir * 24}deg` : d ? `${d.x / 14}deg` : `${depth === 0 ? 0 : depth % 2 ? 4 : -3}deg`,
                scale: String(1 - depth * 0.04),
                opacity: f ? 0 : 1,
              }}
            >
              {card}
            </div>
          );
        })}
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => go(-1)} aria-label={labels.previous} className={stackBtn}>
          <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <span aria-live="polite" className="min-w-20 text-center font-display text-sm font-bold tabular-nums">{labels.position(top + 1, n)}</span>
        <button type="button" onClick={() => flingAway(1)} aria-label={labels.next} className={stackBtn}>
          <svg viewBox="0 0 24 24" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
    </div>
  );
}
const stackBtn = "grid size-10 place-items-center rounded-full border-[3px] border-edge bg-surface shadow-sticker transition-[rotate,translate] duration-150 hover:-translate-y-0.5 hover:-rotate-6 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";

/* ---- PeelButton -------------------------------------------------------------- */

export interface PeelButtonProps extends React.ComponentProps<"button"> {
  /** Colour revealed underneath. */
  under?: "sunny" | "mint" | "tomato" | "ink";
  tone?: "tomato" | "sunny" | "mint" | "ink";
}

const toneBg = { tomato: "bg-primary text-on-primary", sunny: "bg-accent text-on-accent", mint: "bg-success text-on-success", ink: "bg-ink text-[#fff]" };

/** PeelButton — the corner curls up on hover/focus and the sticker peels to show another colour. */
export function PeelButton({ under = "sunny", tone = "tomato", className, children, ...props }: PeelButtonProps) {
  return (
    <button
      type="button"
      data-slot="peel-button"
      className={cn(
        "yay-peel-btn group relative inline-grid h-12 min-w-32 place-items-center rounded-[14px] px-6 font-display text-base font-extrabold shadow-sticker",
        "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus active:translate-y-px",
        toneBg[under],
        className,
      )}
      {...props}
    >
      <span aria-hidden="true" className="col-start-1 row-start-1">{children}</span>
      <span className={cn("yay-peel-top col-start-1 row-start-1 grid size-full place-items-center rounded-[14px] border-[3px] border-[#fff] px-6", toneBg[tone])}>
        {children}
      </span>
      <span aria-hidden="true" className="yay-peel-flap pointer-events-none absolute bottom-0 end-0 rounded-tl-[12px] bg-[linear-gradient(135deg,#fff_45%,#e8dccb_100%)] shadow-[-3px_-3px_6px_rgb(0_0_0/0.18)] rtl:rounded-tl-none rtl:rounded-tr-[12px]" />
    </button>
  );
}

/* ---- Magnetic ---------------------------------------------------------------- */

export interface MagneticProps extends React.ComponentProps<"div"> {
  /** 0–1: how far it follows. */
  strength?: number;
  /** px around the element that start pulling it. */
  radius?: number;
}

/** Magnetic — the child leans toward a nearby pointer and springs back when it leaves. Mouse only. */
export function Magnetic({ strength = 0.35, radius = 90, className, children, ...props }: MagneticProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [pos, setPos] = React.useState({ x: 0, y: 0 });
  React.useEffect(() => {
    if (calm) return;
    const fine = window.matchMedia?.("(pointer: fine)").matches;
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      const reach = Math.max(r.width, r.height) / 2 + radius;
      setPos(Math.hypot(dx, dy) < reach ? { x: dx * strength, y: dy * strength } : { x: 0, y: 0 });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [calm, strength, radius]);
  return (
    <div ref={ref} data-slot="magnetic" className={cn("inline-block", className)} {...props}>
      <div
        className="transition-[translate,rotate] duration-300 ease-[var(--yay-ease-pop)]"
        style={{ translate: `${pos.x.toFixed(1)}px ${pos.y.toFixed(1)}px`, rotate: `${(pos.x / 6).toFixed(2)}deg` }}
      >
        {children}
      </div>
    </div>
  );
}
