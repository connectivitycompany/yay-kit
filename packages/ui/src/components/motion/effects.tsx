"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Slot } from "radix-ui";
import { cn } from "../../lib/cn";
import { ThemeSwitch, type ThemeSwitchProps } from "../delight";
import { isCalm, motionScale, useCalm, useInView } from "./hooks";

/* ---- GlideHighlight ---------------------------------------------------------- */

export interface GlideHighlightProps extends Omit<React.ComponentProps<"div">, "onSelect"> {
  /** The item it rests on. Without it, the highlight only shows while you hover or focus. */
  value?: string;
  /** Follow the pointer and keyboard focus, not just `value`. */
  follow?: boolean;
  /** Style the moving background. */
  highlightClassName?: string;
}

/** GlideHighlight — one background that slides between items, for menus, tabs and card grids. */
export function GlideHighlight({ value, follow = true, highlightClassName, className, children, onPointerOver, onPointerLeave, onFocus, onBlur, ...props }: GlideHighlightProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [box, setBox] = React.useState<{ x: number; y: number; w: number; h: number; glide: boolean } | null>(null);
  const shown = React.useRef(false);
  const active = (follow ? over : null) ?? value ?? null;

  const place = React.useCallback(() => {
    const root = ref.current;
    const el = active === null ? null : [...(root?.querySelectorAll<HTMLElement>("[data-glide-item]") ?? [])].find((n) => n.dataset.glideItem === active);
    if (!root || !el) {
      shown.current = false;
      setBox(null);
      return;
    }
    const a = root.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    // measure in layout pixels, so a scaled parent doesn't throw it off
    const k = a.width / (root.offsetWidth || 1) || 1;
    // it appears in place the first time, and glides from then on
    const glide = shown.current;
    shown.current = true;
    setBox({ x: (b.left - a.left) / k - root.clientLeft + root.scrollLeft, y: (b.top - a.top) / k - root.clientTop + root.scrollTop, w: b.width / k, h: b.height / k, glide });
  }, [active]);

  React.useLayoutEffect(place, [place]);
  React.useEffect(() => {
    if (typeof ResizeObserver === "undefined" || !ref.current) return;
    const ro = new ResizeObserver(place);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, [place]);

  const itemAt = (t: EventTarget) => (t as Element).closest?.<HTMLElement>("[data-glide-item]")?.dataset.glideItem ?? null;
  return (
    <div
      ref={ref}
      data-slot="glide-highlight"
      className={cn("relative isolate", className)}
      onPointerOver={(e) => {
        const item = itemAt(e.target);
        if (item && e.pointerType !== "touch") setOver(item);
        onPointerOver?.(e);
      }}
      onPointerLeave={(e) => {
        setOver(null);
        onPointerLeave?.(e);
      }}
      onFocus={(e) => {
        if ((e.target as Element).matches(":focus-visible")) setOver(itemAt(e.target));
        onFocus?.(e);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOver(null);
        onBlur?.(e);
      }}
      {...props}
    >
      {box ? (
        <span
          aria-hidden="true"
          data-fx=""
          className={cn("yay-glide pointer-events-none absolute left-0 top-0 -z-10 rounded-[12px] bg-fg/8", box.glide && "yay-glide-on", highlightClassName)}
          style={{ width: box.w, height: box.h, translate: `${box.x}px ${box.y}px` }}
        />
      ) : null}
      <GlideContext.Provider value={active}>{children}</GlideContext.Provider>
    </div>
  );
}

const GlideContext = React.createContext<string | null>(null);

export interface GlideItemProps extends React.ComponentProps<"div"> {
  value: string;
  asChild?: boolean;
}

/** One stop for the highlight. Gets data-active while the highlight is on it. */
export function GlideItem({ value, asChild, ...props }: GlideItemProps) {
  const active = React.useContext(GlideContext) === value;
  const Comp = asChild ? Slot.Root : "div";
  return <Comp data-glide-item={value} data-active={active ? "" : undefined} {...props} />;
}

/* ---- AutoHeight -------------------------------------------------------------- */

export interface AutoHeightProps extends React.ComponentProps<"div"> {
  /** ms. */
  duration?: number;
}

/** AutoHeight — the box grows and shrinks smoothly whenever its content changes size. */
export function AutoHeight({ duration = 320, className, children, ...props }: AutoHeightProps) {
  const outer = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const box = outer.current, content = inner.current;
    if (!box || !content || typeof ResizeObserver === "undefined") return;
    let last: number | undefined;
    let run: Animation | undefined;
    const ro = new ResizeObserver(() => {
      const to = content.offsetHeight;
      if (last === undefined || to === last || isCalm(box) || !box.animate) {
        last = to;
        return;
      }
      // mid-way through a change? carry on from the height you can see
      const from = run?.playState === "running" ? box.offsetHeight : last;
      run?.cancel();
      last = to;
      box.style.overflow = "hidden";
      const mine = box.animate([{ height: `${from}px` }, { height: `${to}px` }], { duration: duration * motionScale(box), easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      run = mine;
      mine.onfinish = () => {
        if (run === mine) box.style.overflow = "";
      };
    });
    ro.observe(content);
    return () => {
      ro.disconnect();
      run?.cancel();
      box.style.overflow = "";
    };
  }, [duration]);
  return (
    <div ref={outer} data-slot="auto-height" className={className} {...props}>
      {/* flow-root keeps the children's margins inside the measurement */}
      <div ref={inner} className="flow-root">{children}</div>
    </div>
  );
}

/* ---- Shine ------------------------------------------------------------------- */

export interface ShineProps extends React.ComponentProps<"div"> {
  /** When the light passes: on hover, once when it mounts, or again and again. */
  play?: "hover" | "once" | "loop";
  /** 0–1. */
  intensity?: number;
}

/** Shine — a band of light sweeps across whatever is inside. Match its corners with a rounded class. */
export function Shine({ play = "hover", intensity = 0.55, className, children, ...props }: ShineProps) {
  return (
    <div data-slot="shine" data-play={play} className={cn("yay-shine relative w-fit rounded-card", className)} {...props}>
      {children}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
        <span data-fx="" className="yay-shine-band" style={{ ["--shine" as string]: `rgb(255 255 255 / ${intensity})` }} />
      </span>
    </div>
  );
}

/* ---- ScrollFade -------------------------------------------------------------- */

export interface ScrollFadeProps extends React.ComponentProps<"div"> {
  /** Names the scroll area. */
  label: string;
  orientation?: "vertical" | "horizontal" | "both";
  /** Depth of the fade in px. */
  size?: number;
}

/** ScrollFade — a scroll area whose edges fade only on the sides that have more to see. */
export function ScrollFade({ label, orientation = "vertical", size = 40, className, style, onScroll, children, ...props }: ScrollFadeProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [more, setMore] = React.useState({ top: false, bottom: false, start: false, end: false });
  const sideways = orientation !== "vertical";
  const upright = orientation !== "horizontal";
  const check = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const x = Math.abs(el.scrollLeft);
    const next = {
      top: upright && el.scrollTop > 2,
      bottom: upright && el.scrollTop < el.scrollHeight - el.clientHeight - 2,
      start: sideways && x > 2,
      end: sideways && x < el.scrollWidth - el.clientWidth - 2,
    };
    setMore((m) => (m.top === next.top && m.bottom === next.bottom && m.start === next.start && m.end === next.end ? m : next));
  }, [sideways, upright]);
  React.useEffect(() => {
    check();
    if (typeof ResizeObserver === "undefined" || !ref.current) return;
    const ro = new ResizeObserver(check);
    ro.observe(ref.current);
    if (ref.current.firstElementChild) ro.observe(ref.current.firstElementChild);
    return () => ro.disconnect();
  }, [check]);
  const fade = (on: boolean) => `${on ? size : 0}px`;
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={more.top || more.bottom || more.start || more.end ? 0 : undefined}
      data-slot="scroll-fade"
      data-fx=""
      data-orientation={orientation}
      onScroll={(e) => {
        check();
        onScroll?.(e);
      }}
      className={cn(
        "yay-scroll-fade rounded-[14px] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus",
        orientation === "both" ? "overflow-auto" : sideways ? "overflow-x-auto" : "overflow-y-auto",
        className,
      )}
      style={{
        ["--yay-fade-top" as string]: fade(more.top),
        ["--yay-fade-bottom" as string]: fade(more.bottom),
        ["--yay-fade-start" as string]: fade(more.start),
        ["--yay-fade-end" as string]: fade(more.end),
        ...style,
      }}
      {...props}
    >
      <div className={sideways ? "w-max" : undefined}>{children}</div>
    </div>
  );
}

/* ---- HoverZoom --------------------------------------------------------------- */

export interface HoverZoomProps extends Omit<React.ComponentProps<"button">, "children"> {
  src: string;
  alt: string;
  /** How far in it goes. */
  zoom?: number;
  zoomLabel?: string;
}

/** HoverZoom — look closer at a picture: it zooms in under the pointer. Tap or Enter toggles it; arrow keys look around. */
export function HoverZoom({ src, alt, zoom = 2.2, zoomLabel = "Zoom in", className, ...props }: HoverZoomProps) {
  const [on, setOn] = React.useState(false);
  const [at, setAt] = React.useState({ x: 50, y: 50 });
  const track = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };
  const clamp = (n: number) => Math.min(100, Math.max(0, n));
  const nudge: Record<string, [number, number]> = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] };
  return (
    <button
      type="button"
      data-slot="hover-zoom"
      aria-pressed={on}
      aria-label={`${zoomLabel}: ${alt}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        track(e);
        setOn(true);
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") track(e);
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") track(e);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setOn(false);
      }}
      onClick={() => setOn((v) => !v)}
      onBlur={() => setOn(false)}
      onKeyDown={(e) => {
        const by = nudge[e.key];
        if (e.key === "Escape") setOn(false);
        if (!on || !by) return;
        e.preventDefault();
        setAt((p) => ({ x: clamp(p.x + by[0]), y: clamp(p.y + by[1]) }));
      }}
      className={cn(
        "relative block overflow-hidden rounded-card border-(length:--yay-edge-width) border-edge bg-sunken shadow-sticker outline-none",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        on ? "cursor-zoom-out" : "cursor-zoom-in",
        className,
      )}
      {...props}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        draggable={false}
        data-fx=""
        className="block size-full object-cover transition-[scale] duration-300 ease-settle"
        style={{ scale: on ? zoom : 1, transformOrigin: `${at.x}% ${at.y}%` }}
      />
    </button>
  );
}

/* ---- ThemeWipe --------------------------------------------------------------- */

export type WipeFrom = Element | "left" | "right" | "top" | "bottom";

/**
 * Changes the theme with the new look wiping across the page: a circle growing
 * out of an element, or a curtain from one side. Swaps at once where the browser
 * has no View Transitions, or under reduced motion.
 */
export function themeWipe(update: () => void, from: WipeFrom = "left") {
  const root = document.documentElement;
  if (typeof document.startViewTransition !== "function" || isCalm(typeof from === "string" ? root : from)) {
    update();
    return;
  }
  let frames: string[];
  if (typeof from === "string") {
    const hidden = { left: "inset(0 100% 0 0)", right: "inset(0 0 0 100%)", top: "inset(0 0 100% 0)", bottom: "inset(100% 0 0 0)" };
    frames = [hidden[from], "inset(0)"];
  } else {
    const r = from.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    frames = [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`];
  }
  root.classList.add("yay-wiping");
  const run = document.startViewTransition(() => flushSync(update));
  run.ready
    .then(() => root.animate({ clipPath: frames }, { duration: 620 * motionScale(root), easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" }))
    .catch(() => {});
  run.finished.catch(() => {}).finally(() => root.classList.remove("yay-wiping"));
}

export interface ThemeWipeButtonProps extends Omit<ThemeSwitchProps, "ref"> {
  /** Where the new theme comes from. */
  from?: "button" | "left" | "right" | "top" | "bottom";
}

/** ThemeWipeButton — a theme switch whose new look spreads out over the page. */
export function ThemeWipeButton({ from = "button", onDarkChange, ...props }: ThemeWipeButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null);
  return (
    <ThemeSwitch
      ref={ref}
      onDarkChange={(dark) => themeWipe(() => onDarkChange?.(dark), from === "button" ? (ref.current ?? "left") : from)}
      {...props}
    />
  );
}

/* ---- ClickSpark -------------------------------------------------------------- */

export interface ClickSparkProps extends React.ComponentProps<"div"> {
  variant?: "burst" | "ring" | "ripple" | "cross" | "stars";
  /** Pieces per click (burst and stars). */
  count?: number;
}

const sparkTint = ["text-primary", "text-accent", "text-success"];

/** ClickSpark — every click inside leaves a little spark. Purely for show: it never blocks what you clicked. */
export function ClickSpark({ variant = "burst", count = 8, className, children, onPointerDown, ...props }: ClickSparkProps) {
  const [sparks, setSparks] = React.useState<{ id: number; x: number; y: number }[]>([]);
  const id = React.useRef(0);
  const drop = (gone: number) => setSparks((all) => all.filter((s) => s.id !== gone));
  return (
    <div
      data-slot="click-spark"
      className={cn("relative", className)}
      onPointerDown={(e) => {
        if (!isCalm(e.currentTarget)) {
          const r = e.currentTarget.getBoundingClientRect();
          const spark = { id: id.current++, x: e.clientX - r.left, y: e.clientY - r.top };
          setSparks((all) => [...all.slice(-7), spark]);
        }
        onPointerDown?.(e);
      }}
      {...props}
    >
      {children}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
        {sparks.map((s) => (
          <span key={s.id} className="absolute" style={{ left: s.x, top: s.y }} onAnimationEnd={() => drop(s.id)}>
            {variant === "ring" ? (
              <span data-fx="" className="yay-spark-ring absolute size-12 rounded-full border-[3px] border-primary" />
            ) : variant === "ripple" ? (
              <span data-fx="" className="yay-spark-ring absolute size-20 rounded-full bg-primary/40" />
            ) : variant === "cross" ? (
              [0, 90, 180, 270].map((a) => (
                <span key={a} data-fx="" className="yay-spark absolute text-primary" style={{ ["--a" as string]: `${a}deg` }}>
                  <span className="block h-[3px] w-5 rounded-full bg-current" />
                </span>
              ))
            ) : (
              Array.from({ length: count }, (_, i) => (
                <span key={i} data-fx="" className={cn("yay-spark absolute", sparkTint[i % 3])} style={{ ["--a" as string]: `${((360 / count) * i).toFixed(1)}deg` }}>
                  {variant === "stars" ? "★" : <span className="block h-[3px] w-3 rounded-full bg-current" />}
                </span>
              ))
            )}
          </span>
        ))}
      </span>
    </div>
  );
}

/* ---- ParticleBurst ------------------------------------------------------------ */

export interface ParticleBurstProps extends React.ComponentProps<"span"> {
  /** What sets it off: a click inside, or scrolling into view (once). `none` leaves it to `play`. */
  on?: "click" | "view" | "none";
  /** Change this value to set off a burst yourself, e.g. after a save. */
  play?: React.Key;
  /** Where the specks come from. */
  side?: "center" | "top" | "bottom" | "left" | "right";
  count?: number;
  /** How far they fly, in px. */
  radius?: number;
  /** Degrees they fan out over, centred on `side`. */
  spread?: number;
}

const burstFrom = {
  center: { at: { left: "50%", top: "50%" }, turn: -90 },
  top: { at: { left: "50%", top: 0 }, turn: -90 },
  bottom: { at: { left: "50%", top: "100%" }, turn: 90 },
  left: { at: { left: 0, top: "50%" }, turn: 180 },
  right: { at: { left: "100%", top: "50%" }, turn: 0 },
};

/** ParticleBurst — wrap a button or badge and a handful of specks pop out of it. Never moves the layout. */
export function ParticleBurst({ on = "click", play, side = "center", count = 8, radius = 34, spread = 360, className, children, onClick, ...props }: ParticleBurstProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [shot, setShot] = React.useState(0);
  const seen = useInView(ref);
  const last = React.useRef(play);
  const fire = React.useCallback(() => {
    if (ref.current && !isCalm(ref.current)) setShot((n) => n + 1);
  }, []);
  React.useEffect(() => {
    if (on === "view" && seen) fire();
  }, [on, seen, fire]);
  React.useEffect(() => {
    if (play === last.current) return;
    last.current = play;
    fire();
  }, [play, fire]);
  const { at, turn } = burstFrom[side];
  const full = spread >= 360;
  return (
    <span
      ref={ref}
      data-slot="particle-burst"
      className={cn("relative inline-flex", className)}
      onClick={(e) => {
        onClick?.(e);
        if (on === "click") fire();
      }}
      {...props}
    >
      {children}
      {shot ? (
        <span key={shot} aria-hidden="true" className="pointer-events-none absolute z-10" style={at}>
          {Array.from({ length: count }, (_, i) => {
            const angle = full ? turn + (360 / count) * i : turn - spread / 2 + (count > 1 ? (spread / (count - 1)) * i : spread / 2);
            return (
              <span
                key={i}
                data-fx=""
                className={cn("yay-particle absolute size-1.5 rounded-full bg-current", sparkTint[i % 3])}
                style={{ ["--a" as string]: `${angle.toFixed(1)}deg`, ["--r" as string]: `${radius}px`, animationDelay: `calc(${i * 25}ms * var(--yay-motion-scale))` }}
              />
            );
          })}
        </span>
      ) : null}
    </span>
  );
}

/* ---- CursorLabel ------------------------------------------------------------- */

export interface CursorLabelProps extends React.ComponentProps<"div"> {
  /** What rides along with the pointer. Decorative: say it in the content too. */
  label: React.ReactNode;
  /** Replace the arrow with a sticker pointer. */
  sticker?: boolean;
}

/** CursorLabel — a name tag that trails the pointer inside an area, like in a shared canvas. Mouse only. */
export function CursorLabel({ label, sticker = true, className, children, ...props }: CursorLabelProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const tip = React.useRef<HTMLSpanElement>(null);
  const tag = React.useRef<HTMLSpanElement>(null);
  const calm = useCalm(ref);
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const area = ref.current;
    if (!area || calm) return;
    let raf = 0, x = 0, y = 0, tx = 0, ty = 0;
    const step = () => {
      tx += (x - tx) * 0.2;
      ty += (y - ty) * 0.2;
      if (tag.current) tag.current.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
      raf = Math.abs(x - tx) + Math.abs(y - ty) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = area.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      if (e.type === "pointerenter") {
        tx = x;
        ty = y;
        setOn(true);
      }
      if (tip.current) tip.current.style.translate = `${x}px ${y}px`;
      if (!raf) raf = requestAnimationFrame(step);
    };
    const leave = () => setOn(false);
    area.addEventListener("pointerenter", move);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      area.removeEventListener("pointerenter", move);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, [calm]);
  const fade = cn("pointer-events-none absolute left-0 top-0 z-10 transition-opacity duration-150", on && !calm ? "opacity-100" : "opacity-0");
  return (
    <div ref={ref} data-slot="cursor-label" className={cn("relative overflow-hidden", sticker && on && !calm && "cursor-none [&_*]:cursor-none", className)} {...props}>
      {children}
      {sticker ? (
        <span ref={tip} aria-hidden="true" className={fade}>
          <svg viewBox="0 0 24 24" className="size-7 -translate-x-1 -translate-y-1 fill-primary stroke-[#fff] drop-shadow" strokeWidth="2" strokeLinejoin="round"><path d="M4 3l16 7-7 2.6L10 20z" /></svg>
        </span>
      ) : null}
      <span ref={tag} aria-hidden="true" className={fade}>
        <span className="ms-5 mt-5 block w-max rounded-pill border-2 border-edge bg-primary px-3 py-1 font-display text-sm font-bold text-on-primary shadow-sticker">{label}</span>
      </span>
    </div>
  );
}

/* ---- DotMatrix --------------------------------------------------------------- */

/** Each frame is the list of lit cells in a 5 × 5 grid, counted from the top left. */
const patterns = {
  snake: [0, 1, 2, 3, 4, 9, 14, 19, 24, 23, 22, 21, 20, 15, 10, 5].map((_, i, ring) => [0, 1, 2, 3, 4].map((k) => ring[(i + k) % ring.length]!)),
  wave: Array.from({ length: 9 }, (_, d) => Array.from({ length: 25 }, (_, c) => c).filter((c) => [d, d - 1].includes((c % 5) + Math.floor(c / 5)))),
  pulse: [[12], [7, 11, 12, 13, 17], [2, 6, 7, 8, 10, 11, 13, 14, 16, 17, 18, 22], [1, 3, 5, 9, 15, 19, 21, 23], [0, 4, 20, 24], []],
  heart: [[1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 22], [6, 8, 11, 12, 13, 17], [1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 22], [1, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 22]],
};

export interface DotMatrixProps extends React.ComponentProps<"span"> {
  pattern?: keyof typeof patterns;
  /** Your own animation: lit cells (0–24) per frame. */
  frames?: number[][];
  /** ms per frame. */
  speed?: number;
  label?: string;
}

/** DotMatrix — a 5 × 5 light board that plays tiny animations while something works. */
export function DotMatrix({ pattern = "snake", frames, speed = 110, label = "Loading", className, ...props }: DotMatrixProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const calm = useCalm(ref);
  const reel = frames?.length ? frames : patterns[pattern];
  const [f, setF] = React.useState(0);
  React.useEffect(() => {
    if (calm) return setF(0);
    const t = setInterval(() => setF((v) => v + 1), speed * motionScale(ref.current));
    return () => clearInterval(t);
  }, [calm, speed]);
  const lit = new Set(reel[f % reel.length]);
  return (
    <span ref={ref} role="status" data-slot="dot-matrix" className={cn("inline-grid size-12 grid-cols-5 gap-[8%] text-primary", className)} {...props}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: 25 }, (_, i) => (
        <span key={i} aria-hidden="true" className={cn("rounded-full bg-current transition-opacity duration-150", lit.has(i) ? "opacity-100" : "opacity-15")} />
      ))}
    </span>
  );
}

/* ---- PinnedList -------------------------------------------------------------- */

export interface PinnedItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  pinned?: boolean;
}

export interface PinnedListProps extends Omit<React.ComponentProps<"div">, "onChange"> {
  items: PinnedItem[];
  onPinnedChange: (id: string, pinned: boolean) => void;
  pinnedTitle?: string;
  restTitle?: string;
  pinLabel?: (name: string) => string;
}

/** PinnedList — pin a row and it glides up into the pinned group; unpin and it glides back. */
export function PinnedList({ items, onPinnedChange, pinnedTitle = "Pinned", restTitle = "All", pinLabel = (n) => `Pin ${n}`, className, ...props }: PinnedListProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const tops = React.useRef(new Map<string, number>());
  const refocus = React.useRef<string | null>(null);
  const order = [...items.filter((i) => i.pinned), ...items.filter((i) => !i.pinned)].map((i) => `${i.id}${i.pinned ? "+" : ""}`).join("|");

  React.useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const next = new Map<string, number>();
    root.querySelectorAll<HTMLElement>("[data-row]").forEach((el) => {
      const id = el.dataset.row!;
      next.set(id, el.offsetTop);
      const from = tops.current.get(id);
      if (from === undefined || from === el.offsetTop || isCalm(root)) return;
      el.animate?.([{ translate: `0 ${from - el.offsetTop}px` }, { translate: "0 0" }], { duration: 420 * motionScale(root), easing: "cubic-bezier(0.34, 1.3, 0.64, 1)" });
    });
    tops.current = next;
    // the row moved to the other list, so give its button the focus back
    if (refocus.current) root.querySelector<HTMLElement>(`[data-row="${CSS.escape(refocus.current)}"] button`)?.focus({ preventScroll: true });
    refocus.current = null;
  }, [order]);

  const group = (title: string, rows: PinnedItem[]) =>
    rows.length ? (
      <section aria-label={title} className="flex flex-col gap-1.5">
        <h3 className="m-0 px-1 font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">{title}</h3>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {rows.map((it) => (
            <li key={it.id} data-row={it.id} className="flex items-center gap-3 rounded-[14px] border-2 border-line bg-surface py-1.5 pe-1.5 ps-3.5">
              {it.icon ? <span aria-hidden="true" className="grid size-5 place-items-center">{it.icon}</span> : null}
              <span className="min-w-0 flex-1 truncate font-semibold">{it.label}</span>
              <button
                type="button"
                aria-pressed={Boolean(it.pinned)}
                aria-label={pinLabel(it.label)}
                onClick={() => {
                  refocus.current = it.id;
                  onPinnedChange(it.id, !it.pinned);
                }}
                className="grid size-9 place-items-center rounded-[10px] text-fg-muted outline-none transition-[background-color,color,rotate] duration-200 hover:bg-fg/8 hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus aria-pressed:-rotate-45 aria-pressed:text-primary"
              >
                <svg viewBox="0 0 24 24" className="size-[18px]" fill={it.pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M8 3h8l-1 6 3 4H6l3-4zM12 13v8" /></svg>
              </button>
            </li>
          ))}
        </ul>
      </section>
    ) : null;
  return (
    <div ref={ref} data-slot="pinned-list" className={cn("relative flex flex-col gap-4", className)} {...props}>
      {group(pinnedTitle, items.filter((i) => i.pinned))}
      {group(restTitle, items.filter((i) => !i.pinned))}
    </div>
  );
}

/* ---- SpringToy --------------------------------------------------------------- */

export interface SpringToyProps extends React.ComponentProps<"div"> {
  /** Higher snaps back faster. */
  stiffness?: number;
  /** Higher stops wobbling sooner. */
  damping?: number;
}

/** A zig-zag coil from the anchor (0,0) to the piece. */
const coil = (x: number, y: number) => {
  const d = Math.hypot(x, y);
  if (d < 6) return "";
  const nx = -y / d, ny = x / d;
  const turns = 14;
  const wide = Math.max(3, 12 - d / 28);
  let path = "M0 0";
  for (let i = 1; i < turns; i++) {
    const t = i / turns;
    const s = i % 2 ? wide : -wide;
    path += ` L${(x * t + nx * s).toFixed(1)} ${(y * t + ny * s).toFixed(1)}`;
  }
  return `${path} L${x.toFixed(1)} ${y.toFixed(1)}`;
};

/** SpringToy — drag the piece away and a coil pulls it home with a wobble. Just for fun. */
export function SpringToy({ stiffness = 180, damping = 9, className, children, ...props }: SpringToyProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const piece = React.useRef<HTMLDivElement>(null);
  const line = React.useRef<SVGPathElement>(null);
  React.useEffect(() => {
    const el = piece.current;
    if (!el) return;
    let x = 0, y = 0, vx = 0, vy = 0, sx = 0, sy = 0, raf = 0, last = 0;
    const paint = () => {
      el.style.translate = `${x}px ${y}px`;
      el.style.rotate = `${Math.max(-14, Math.min(14, x / 9))}deg`;
      line.current?.setAttribute("d", coil(x, y));
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000) / motionScale(el);
      last = now;
      // two half-steps keep a stiff spring steady
      for (let i = 0; i < 2; i++) {
        vx += (-stiffness * x - damping * vx) * (dt / 2);
        vy += (-stiffness * y - damping * vy) * (dt / 2);
        x += vx * (dt / 2);
        y += vy * (dt / 2);
      }
      if (Math.hypot(x, y) < 0.4 && Math.hypot(vx, vy) < 4) {
        x = y = vx = vy = raf = 0;
        paint();
        return;
      }
      paint();
      raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX - sx;
      y = e.clientY - sy;
      paint();
    };
    const up = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      if (isCalm(el)) {
        x = y = 0;
        paint();
        return;
      }
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    const down = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      vx = vy = 0;
      sx = e.clientX - x;
      sy = e.clientY - y;
      el.setPointerCapture?.(e.pointerId);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
    };
    el.addEventListener("pointerdown", down);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [stiffness, damping]);
  return (
    <div ref={ref} data-slot="spring-toy" className={cn("relative inline-grid place-items-center", className)} {...props}>
      <svg aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 size-px overflow-visible text-fg-muted">
        <circle r="5" className="fill-current" />
        <path ref={line} fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div ref={piece} className="relative cursor-grab touch-none select-none active:cursor-grabbing [&_img]:pointer-events-none">{children}</div>
    </div>
  );
}
