"use client";

import * as React from "react";
import { Slot } from "radix-ui";
import { cn } from "../lib/cn";
import { useCalm } from "./motion/hooks";
import { useFieldControl } from "./field";
import { Avatar, AvatarFallback, AvatarImage, type AvatarTone } from "./avatar";

// Bundlers (Next.js, Vite, …) replace this at build time; declared here so the kit needs no Node types.
declare const process: { env: { NODE_ENV?: string } };

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/* ---- DynamicIsland ------------------------------------------------------------- */

export interface DynamicIslandProps extends React.ComponentProps<"div"> {
  /** Names the island for screen readers ("Activity"). */
  label?: string;
}

/**
 * DynamicIsland — a dark pill that smoothly grows and shrinks around whatever
 * you put in it: an upload, a timer, a call. Changes are announced politely.
 */
export function DynamicIsland({ label = "Activity", className, children, style, ...props }: DynamicIslandProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inner = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null);
  const [max, setMax] = React.useState<number | undefined>(undefined);

  useIsoLayoutEffect(() => {
    const el = inner.current;
    const parent = ref.current?.parentElement;
    if (!el || typeof ResizeObserver === "undefined") return;
    // never grow wider than the space it sits in; the content wraps instead
    const fit = () => setMax(parent ? parent.clientWidth - 8 : undefined);
    const ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
    const pro = new ResizeObserver(fit);
    fit();
    ro.observe(el);
    if (parent) pro.observe(parent);
    return () => {
      ro.disconnect();
      pro.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      data-slot="dynamic-island"
      className={cn(
        "relative mx-auto overflow-hidden rounded-[28px] border-[3px] border-edge bg-[#1d1a2b] text-[#fff6e9] shadow-sticker-lift",
        !calm && "transition-[width,height] duration-500 ease-pop",
        className,
      )}
      style={{ width: size ? size.w : undefined, height: size ? size.h : undefined, ...style }}
      {...props}
    >
      <div ref={inner} aria-live="polite" className="w-max" style={{ maxWidth: max }}>
        <div key={calm ? undefined : React.Children.count(children)} className={cn(!calm && "animate-yay-fade-in")}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ---- SmoothCaretInput ---------------------------------------------------------- */

export interface SmoothCaretInputProps extends Omit<React.ComponentProps<"input">, "type"> {
  type?: "text" | "search" | "email" | "url" | "tel";
}

/**
 * SmoothCaretInput — a text box whose cursor glides to its new spot instead of
 * jumping. Selections and calm mode fall back to the normal blinking caret.
 */
export function SmoothCaretInput({ className, type = "text", onFocus, onBlur, ...props }: SmoothCaretInputProps) {
  const controlProps = useFieldControl(props);
  const ref = React.useRef<HTMLInputElement>(null);
  const mirror = React.useRef<HTMLSpanElement>(null);
  const wrap = React.useRef<HTMLSpanElement>(null);
  const calm = useCalm(wrap);
  const [caret, setCaret] = React.useState<{ x: number; show: boolean }>({ x: 0, show: false });

  const update = React.useCallback(() => {
    const el = ref.current, m = mirror.current;
    if (!el || !m) return;
    const focused = document.activeElement === el;
    const collapsed = el.selectionStart === el.selectionEnd;
    const cs = getComputedStyle(el);
    m.style.font = cs.font;
    m.style.letterSpacing = cs.letterSpacing;
    m.textContent = el.value.slice(0, el.selectionStart ?? 0);
    const x = parseFloat(cs.paddingInlineStart) + parseFloat(cs.borderInlineStartWidth) + m.offsetWidth - el.scrollLeft;
    setCaret({ x: Math.min(x, el.clientWidth), show: focused && collapsed });
  }, []);

  React.useEffect(() => {
    const onSel = () => {
      if (document.activeElement === ref.current) update();
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, [update]);

  const custom = !calm;
  return (
    <span ref={wrap} data-slot="smooth-caret-input" className="relative block w-full">
      <input
        ref={ref}
        type={type}
        className={cn(
          "h-11 w-full min-w-0 rounded-sticker border-2 border-line bg-surface px-3.5 text-base text-fg outline-none",
          "placeholder:text-fg-muted hover:border-fg-muted/60 focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
          "aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-55",
          custom && caret.show && "caret-transparent",
          className,
        )}
        onFocus={(e) => {
          update();
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setCaret((c) => ({ ...c, show: false }));
          onBlur?.(e);
        }}
        onInput={update}
        onKeyUp={update}
        onScroll={update}
        {...controlProps}
      />
      <span aria-hidden="true" className="pointer-events-none absolute start-0 top-0 size-0 overflow-hidden"><span ref={mirror} className="invisible absolute start-0 top-0 whitespace-pre" /></span>
      {custom && caret.show ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 h-[1.3em] w-[2.5px] -translate-y-1/2 rounded-full bg-primary transition-[left] duration-150 ease-out [animation:yay-blink_1s_steps(2,start)_infinite]"
          style={{ left: caret.x }}
        />
      ) : null}
    </span>
  );
}

/* ---- AutoFitInput -------------------------------------------------------------- */

export interface AutoFitInputProps extends React.ComponentProps<"input"> {
  /** Largest font size in px. */
  maxSize?: number;
  /** Smallest font size in px; it scrolls after that. */
  minSize?: number;
}

/**
 * AutoFitInput — big, bold text (a title, an amount) that shrinks to fit the
 * box as you type, so nothing gets cut off.
 */
export function AutoFitInput({ maxSize = 56, minSize = 18, className, style, onChange, ...props }: AutoFitInputProps) {
  const controlProps = useFieldControl(props);
  const ref = React.useRef<HTMLInputElement>(null);
  const mirror = React.useRef<HTMLSpanElement>(null);
  const [size, setSize] = React.useState(maxSize);

  const fit = React.useCallback(() => {
    const el = ref.current, m = mirror.current;
    if (!el || !m) return;
    const cs = getComputedStyle(el);
    m.style.fontFamily = cs.fontFamily;
    m.style.fontWeight = cs.fontWeight;
    m.style.letterSpacing = cs.letterSpacing;
    m.style.fontSize = `${maxSize}px`;
    m.textContent = el.value || el.placeholder || "";
    const avail = el.clientWidth - parseFloat(cs.paddingInlineStart) - parseFloat(cs.paddingInlineEnd) - 4;
    const w = m.offsetWidth;
    setSize(!w || avail <= 0 ? maxSize : Math.max(minSize, Math.min(maxSize, Math.floor((maxSize * avail) / w))));
  }, [maxSize, minSize]);

  useIsoLayoutEffect(() => {
    fit();
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fit, props.value]);

  return (
    <span data-slot="auto-fit-input" className="relative block w-full">
      <input
        ref={ref}
        className={cn(
          "w-full min-w-0 rounded-sticker border-2 border-line bg-surface px-4 py-2 font-display font-extrabold leading-tight tracking-[-0.03em] text-fg outline-none",
          "transition-[font-size] duration-150 motion-reduce:transition-none",
          "placeholder:text-fg-muted/70 hover:border-fg-muted/60 focus-visible:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
          className,
        )}
        style={{ fontSize: size, ...style }}
        onChange={(e) => {
          fit();
          onChange?.(e);
        }}
        {...controlProps}
      />
      <span aria-hidden="true" className="pointer-events-none absolute start-0 top-0 size-0 overflow-hidden"><span ref={mirror} className="invisible absolute start-0 top-0 whitespace-pre" /></span>
    </span>
  );
}

/* ---- ExpandableTabs ------------------------------------------------------------ */

export interface ExpandableTabItem {
  value: string;
  label: string;
  icon: React.ReactNode;
}

export interface ExpandableTabsProps extends Omit<React.ComponentProps<"div">, "defaultValue" | "onChange"> {
  items: ExpandableTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Names the group. */
  label: string;
}

/**
 * ExpandableTabs — a row of icon buttons; the chosen one slides its label out.
 * Every button is named by its label even when it's collapsed. Arrow keys move.
 */
export function ExpandableTabs({ items, value: valueProp, defaultValue, onValueChange, label, className, ...props }: ExpandableTabsProps) {
  const [inner, setInner] = React.useState(defaultValue ?? items[0]?.value);
  const value = valueProp ?? inner;
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const choose = (v: string) => {
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };
  function onKeyDown(e: React.KeyboardEvent, i: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    const to = e.key === "Home" ? 0 : e.key === "End" ? items.length - 1 : dir ? (i + dir + items.length) % items.length : -1;
    if (to < 0) return;
    e.preventDefault();
    refs.current[to]?.focus();
    choose(items[to]!.value);
  }
  return (
    <div role="radiogroup" aria-label={label} data-slot="expandable-tabs" className={cn("inline-flex items-center gap-1 rounded-[18px] border-[3px] border-edge bg-surface p-1 shadow-sticker", className)} {...props}>
      {items.map((it, i) => {
        const on = it.value === value;
        return (
          <button
            key={it.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={it.label}
            tabIndex={on ? 0 : -1}
            onClick={() => choose(it.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "inline-flex h-10 items-center rounded-[13px] px-2.5 font-semibold outline-none transition-colors duration-200",
              on ? "bg-primary text-on-primary" : "text-fg-muted hover:bg-sunken hover:text-fg",
              "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
              "[&_svg]:size-5 [&_svg]:shrink-0",
            )}
          >
            <span aria-hidden="true" className="grid place-items-center">{it.icon}</span>
            <span
              aria-hidden="true"
              className={cn(
                "grid transition-[grid-template-columns,opacity,margin] duration-300 ease-pop motion-reduce:transition-none",
                on ? "ms-2 grid-cols-[1fr] opacity-100" : "ms-0 grid-cols-[0fr] opacity-0",
              )}
            >
              <span className="overflow-hidden whitespace-nowrap">{it.label}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---- RollLink ------------------------------------------------------------------ */

export interface RollLinkProps extends React.ComponentProps<"a"> {
  /** Merge onto your router's Link. */
  asChild?: boolean;
  /** Roll letter by letter, or the whole line at once. */
  by?: "letter" | "line";
  /** The words; required so they can roll letter by letter. */
  children: string;
}

/** RollLink — nav text that rolls up letter by letter on hover or focus. */
export function RollLink({ asChild, by = "letter", className, children, ...props }: RollLinkProps) {
  const Comp = asChild ? Slot.Root : "a";
  const letters = Array.from(children);
  const row = () =>
    letters.map((ch, i) => (
      <span
        key={i}
        className="inline-block transition-transform duration-300 ease-pop group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover/roll:translate-y-0"
        style={{ transitionDelay: by === "line" ? undefined : `${i * 18}ms` }}
      >
        {ch === " " ? "\u00a0" : ch}
      </span>
    ));
  return (
    <Comp
      data-slot="roll-link"
      className={cn(
        "group/roll relative inline-flex overflow-hidden rounded-[6px] font-semibold leading-[1.25] text-fg outline-none",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:hover:underline",
        className,
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span className="sr-only">{children}</span>
          <span aria-hidden="true" className="relative block">
            <span className="block">{row()}</span>
            <span className="absolute inset-x-0 top-full block text-primary">{row()}</span>
          </span>
        </>
      )}
    </Comp>
  );
}

/* ---- MorphIcon ----------------------------------------------------------------- */

export type MorphIconName = "menu" | "play" | "check" | "heart" | "bell" | "copy" | "theme";

export interface MorphIconProps extends React.ComponentProps<"svg"> {
  icon: MorphIconName;
  /** menu→close, play→pause, check draws, heart fills, bell rings, copy→done, sun→moon. */
  active?: boolean;
}

/**
 * MorphIcon — small icons that change shape with their state. Always
 * decorative: put them in a button that has a name.
 */
export function MorphIcon({ icon, active = false, className, ...props }: MorphIconProps) {
  const maskId = `yay-moon-${React.useId().replace(/:/g, "")}`;
  const t = "transition-all duration-300 ease-pop motion-reduce:transition-none";
  const o = { transformBox: "fill-box", transformOrigin: "center" } as const;
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    "data-slot": "morph-icon",
    "data-active": active ? "" : undefined,
    className: cn("size-6", className),
    ...props,
  };
  switch (icon) {
    case "menu":
      return (
        <svg {...common}>
          <path d="M4 7h16" className={t} style={{ transformOrigin: "12px 12px", transform: active ? "translateY(5px) rotate(45deg)" : "none" }} />
          <path d="M4 12h16" className={t} style={{ opacity: active ? 0 : 1 }} />
          <path d="M4 17h16" className={t} style={{ transformOrigin: "12px 12px", transform: active ? "translateY(-5px) rotate(-45deg)" : "none" }} />
        </svg>
      );
    case "play":
      return (
        <svg {...common} fill="currentColor" strokeWidth={0}>
          <path d="M7 5v14l11-7z" className={t} style={{ ...o, opacity: active ? 0 : 1, transform: active ? "scale(.6)" : "none" }} />
          <g className={t} style={{ ...o, opacity: active ? 1 : 0, transform: active ? "none" : "scale(.6)" }}>
            <rect x="6" y="5" width="4" height="14" rx="1.2" />
            <rect x="14" y="5" width="4" height="14" rx="1.2" />
          </g>
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" className={t} style={{ opacity: active ? 1 : 0.35 }} />
          <path d="M7.5 12.5l3 3 6-6.5" pathLength={1} className={t} style={{ strokeDasharray: 1, strokeDashoffset: active ? 0 : 1 }} />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path
            d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
            className={t}
            style={{ ...o, fill: active ? "var(--yay-color-primary)" : "transparent", stroke: active ? "var(--yay-color-primary)" : "currentColor", transform: active ? "scale(1.08)" : "none" }}
          />
        </svg>
      );
    case "bell":
      return (
        <svg {...common}>
          <g className={cn(active && "motion-safe:[animation:yay-bell-ring_900ms_ease-in-out_2]")} style={{ transformOrigin: "12px 3px" }}>
            <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
            <path d="M10 20.5a2 2 0 0 0 4 0" />
          </g>
          <circle cx="18.5" cy="5.5" r="3" fill="var(--yay-color-primary)" stroke="none" className={t} style={{ ...o, transform: active ? "scale(1)" : "scale(0)" }} />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <g className={t} style={{ ...o, opacity: active ? 0 : 1, transform: active ? "scale(.7)" : "none" }}>
            <rect x="8" y="8" width="12" height="12" rx="3" />
            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
          </g>
          <path d="M6 12.5l4 4 8-9" pathLength={1} className={t} style={{ strokeDasharray: 1, strokeDashoffset: active ? 0 : 1, transitionDelay: active ? "120ms" : "0ms" }} />
        </svg>
      );
    case "theme":
      return (
        <svg {...common}>
          <mask id={maskId}>
            <rect width="24" height="24" fill="#fff" />
            <circle cx={active ? 17 : 30} cy={active ? 7 : -6} r="7" fill="#000" className={t} />
          </mask>
          <circle cx="12" cy="12" r={active ? 8 : 4.5} mask={`url(#${maskId})`} fill={active ? "currentColor" : "none"} className={t} />
          <g className={t} style={{ ...o, opacity: active ? 0 : 1, transform: active ? "rotate(-90deg) scale(.4)" : "none" }}>
            <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
          </g>
        </svg>
      );
  }
}

/* ---- ThemeSwitch --------------------------------------------------------------- */

export interface ThemeSwitchProps extends Omit<React.ComponentProps<"button">, "onChange"> {
  dark?: boolean;
  defaultDark?: boolean;
  onDarkChange?: (dark: boolean) => void;
  /** Names the button; aria-pressed says whether it's on. */
  label?: string;
}

/** ThemeSwitch — a sticker button whose sun turns into a moon. */
export function ThemeSwitch({ dark: darkProp, defaultDark = false, onDarkChange, label = "Dark mode", className, onClick, ...props }: ThemeSwitchProps) {
  const [inner, setInner] = React.useState(defaultDark);
  const dark = darkProp ?? inner;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={dark}
      data-slot="theme-switch"
      onClick={(e) => {
        if (darkProp === undefined) setInner(!dark);
        onDarkChange?.(!dark);
        onClick?.(e);
      }}
      className={cn(
        "grid size-11 place-items-center rounded-sticker border-[3px] border-edge bg-surface text-fg shadow-sticker outline-none transition-[transform,background-color] duration-200 ease-pop",
        "hover:bg-sunken aria-pressed:bg-[#1d1a2b] aria-pressed:text-accent",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
        className,
      )}
      {...props}
    >
      <MorphIcon icon="theme" active={dark} className="size-[22px]" />
    </button>
  );
}

/* ---- ProgressiveBlur ----------------------------------------------------------- */

export interface ProgressiveBlurProps extends React.ComponentProps<"div"> {
  side?: "top" | "bottom" | "left" | "right";
  /** How deep the fade is, in px. */
  size?: number;
}

const blurSteps = [1, 2, 4, 8];

/**
 * ProgressiveBlur — a soft fade-and-blur at the edge of a scrolling area, so
 * content melts away instead of being chopped. Put it inside a relative box.
 */
export function ProgressiveBlur({ side = "bottom", size = 64, className, style, ...props }: ProgressiveBlurProps) {
  const dir = { top: "to top", bottom: "to bottom", left: "to left", right: "to right" }[side];
  const pos = {
    top: "inset-x-0 top-0",
    bottom: "inset-x-0 bottom-0",
    left: "inset-y-0 start-0",
    right: "inset-y-0 end-0",
  }[side];
  const vertical = side === "top" || side === "bottom";
  return (
    <div
      aria-hidden="true"
      data-slot="progressive-blur"
      className={cn("pointer-events-none absolute z-10", pos, className)}
      style={{ [vertical ? "height" : "width"]: size, ...style }}
      {...props}
    >
      {blurSteps.map((b, i) => {
        const a = (i / blurSteps.length) * 100, z = ((i + 1) / blurSteps.length) * 100;
        const mask = `linear-gradient(${dir}, transparent ${a}%, #000 ${z}%)`;
        return <div key={b} className="absolute inset-0" style={{ backdropFilter: `blur(${b}px)`, WebkitBackdropFilter: `blur(${b}px)`, maskImage: mask, WebkitMaskImage: mask }} />;
      })}
      <div className="absolute inset-0" style={{ background: `linear-gradient(${dir}, transparent, var(--yay-color-surface))` }} />
    </div>
  );
}

/* ---- StickerPreloader ---------------------------------------------------------- */

export interface StickerPreloaderProps extends React.ComponentProps<"div"> {
  /** How long the count-up takes, in ms. */
  duration?: number;
  onDone?: () => void;
}

/**
 * StickerPreloader — a full-screen intro that counts to 100, then peels away
 * like a sticker to reveal the page. It hides itself with CSS even if
 * JavaScript never runs, and is skipped in calm mode.
 */
export function StickerPreloader({ duration = 1600, onDone, className, children, style, ...props }: StickerPreloaderProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [n, setN] = React.useState(0);
  const [gone, setGone] = React.useState(false);

  React.useEffect(() => {
    if (calm) {
      setGone(true);
      onDone?.();
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      setN(Math.round(100 * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const done = setTimeout(() => {
      setGone(true);
      onDone?.();
    }, duration + 700);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calm, duration]);

  if (gone) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="sticker-preloader"
      className={cn(
        "fixed inset-0 z-[100] grid place-items-center bg-primary text-on-primary",
        "[animation:yay-preloader-out_650ms_cubic-bezier(.6,0,.4,1)_forwards] motion-reduce:hidden",
        className,
      )}
      style={{ animationDelay: `${duration}ms`, ...style }}
      {...props}
    >
      <div className="flex flex-col items-center gap-4">
        {children}
        <span className="flex items-center gap-[0.04em] font-display text-[clamp(4rem,18vw,10rem)] font-extrabold leading-none tabular-nums tracking-[-0.05em]">
          {n}
          <span className="text-[0.4em]">%</span>
        </span>
      </div>
      <span className="absolute bottom-0 end-0 size-24 rounded-ss-[32px] bg-surface shadow-[-6px_-6px_0_0_rgb(var(--yay-shadow-ink)/0.15)]" />
    </div>
  );
}

/* ---- CursorTrail --------------------------------------------------------------- */

export interface CursorTrailProps extends React.ComponentProps<"div"> {
  /** What drops off the pointer, in turn. */
  stickers?: React.ReactNode[];
  /** Pixels the pointer travels between stickers. */
  spacing?: number;
}

/**
 * CursorTrail — tiny stickers fall off the pointer as it moves over the area.
 * Pure decoration: mouse and pen only, and off in calm mode.
 */
export function CursorTrail({ stickers = ["★", "♥", "✦", "●", "☺"], spacing = 48, className, children, onPointerMove, ...props }: CursorTrailProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const last = React.useRef<{ x: number; y: number } | null>(null);
  const count = React.useRef(0);
  const [drops, setDrops] = React.useState<{ id: number; x: number; y: number; r: number; i: number }[]>([]);

  return (
    <div
      ref={ref}
      data-slot="cursor-trail"
      className={cn("relative overflow-hidden", className)}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (calm || e.pointerType === "touch") return;
        const box = ref.current!.getBoundingClientRect();
        const x = e.clientX - box.left, y = e.clientY - box.top;
        if (last.current && Math.hypot(x - last.current.x, y - last.current.y) < spacing) return;
        last.current = { x, y };
        const id = ++count.current;
        setDrops((d) => [...d.slice(-11), { id, x, y, r: ((id * 47) % 50) - 25, i: id % stickers.length }]);
        setTimeout(() => setDrops((d) => d.filter((s) => s.id !== id)), 900);
      }}
      {...props}
    >
      {children}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {drops.map((s) => (
          <span
            key={s.id}
            className="absolute grid size-8 place-items-center rounded-full border-[3px] border-edge bg-accent text-sm font-bold text-on-accent shadow-sticker [animation:yay-trail-drop_900ms_ease-in_forwards]"
            style={{ left: s.x - 16, top: s.y - 16, ["--r" as string]: `${s.r}deg` }}
          >
            {stickers[s.i]}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---- HoverMembers -------------------------------------------------------------- */

export interface Member {
  name: string;
  src?: string;
  initials?: string;
  tone?: AvatarTone;
}

export interface HoverMembersProps extends React.ComponentProps<"ul"> {
  members: Member[];
  /** Names the list ("Project team"). */
  label: string;
}

/**
 * HoverMembers — an avatar stack that fans out on hover or keyboard focus,
 * with each person's name popping up above them. Names are always in the
 * accessibility tree, not only on hover.
 */
export function HoverMembers({ members, label, className, onKeyDown, onFocus, onBlur, ...props }: HoverMembersProps) {
  // keyboard: focusing the stack fans it out; ←/→ walk through the names one at a time
  const [active, setActive] = React.useState<number | null>(null);
  return (
    <ul
      aria-label={label}
      tabIndex={0}
      data-slot="hover-members"
      data-focused={active !== null ? "" : undefined}
      onFocus={(e) => {
        if (e.target === e.currentTarget && active === null) setActive(0);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setActive(null);
        onBlur?.(e);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (active === null) return;
        const n = members.length;
        const to = e.key === "ArrowRight" ? (active + 1) % n : e.key === "ArrowLeft" ? (active - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
        if (to < 0) return;
        e.preventDefault();
        setActive(to);
      }}
      className={cn(
        "group/members m-0 flex list-none items-center rounded-[12px] p-0 pt-9 outline-none",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus",
        className,
      )}
      {...props}
    >
      {members.map((m, i) => (
        <li
          key={m.name}
          data-active={active === i ? "" : undefined}
          className={cn(
            "group/member relative -ms-4 transition-[margin,translate,rotate] duration-300 ease-pop first:ms-0 motion-reduce:transition-none",
            "group-hover/members:ms-1 group-data-focused/members:ms-1 first:group-hover/members:ms-0 first:group-data-focused/members:ms-0",
            i % 2 ? "rotate-6" : "-rotate-6",
            "group-hover/members:rotate-0 group-data-focused/members:rotate-0 hover:z-10 hover:-translate-y-1.5 data-active:z-10 data-active:-translate-y-1.5",
          )}
        >
          <Avatar size="lg">
            {m.src ? <AvatarImage src={m.src} alt="" /> : null}
            <AvatarFallback tone={m.tone ?? (["tomato", "sunny", "mint", "sky", "berry"] as const)[i % 5]}>
              {m.initials ?? m.name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <span
            className={cn(
              "pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-[8px] border-2 border-edge bg-[#1d1a2b] px-2 py-0.5 text-xs font-bold text-[#fff6e9] opacity-0 shadow-sticker",
              "transition-[opacity,translate] duration-200 group-hover/member:translate-y-0 group-hover/member:opacity-100",
              "group-data-active/member:translate-y-0 group-data-active/member:opacity-100",
            )}
          >
            {m.name}
          </span>
        </li>
      ))}
    </ul>
  );
}

/* ---- FloatingHelpButton -------------------------------------------------------- */

type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface FloatingHelpButtonProps extends React.ComponentProps<"button"> {
  defaultCorner?: Corner;
  /** Stay inside the nearest positioned parent instead of the window. */
  inline?: boolean;
  /** Remember the corner in localStorage under this key. */
  storageKey?: string;
  label?: string;
}

/**
 * FloatingHelpButton — a round button that floats in a corner. Drag it
 * anywhere and it snaps to the nearest corner; with the keyboard, focus it
 * and press Shift + arrow keys. A click still just clicks.
 */
export const FloatingHelpButton = React.forwardRef<HTMLButtonElement, FloatingHelpButtonProps>(function FloatingHelpButton(
  { defaultCorner = "bottom-right", inline = false, storageKey, label = "Help", className, children, onClick, onKeyDown, style, ...props },
  forwarded,
) {
  const [corner, setCorner] = React.useState<Corner>(defaultCorner);
  const [drag, setDrag] = React.useState<{ dx: number; dy: number } | null>(null);
  const start = React.useRef({ x: 0, y: 0, moved: false });
  const ref = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    if (!storageKey) return;
    try {
      const c = localStorage.getItem(storageKey) as Corner | null;
      if (c && ["top-left", "top-right", "bottom-left", "bottom-right"].includes(c)) setCorner(c);
    } catch {
      /* storage blocked */
    }
  }, [storageKey]);
  const save = (c: Corner) => {
    setCorner(c);
    if (storageKey)
      try {
        localStorage.setItem(storageKey, c);
      } catch {
        /* ignore */
      }
  };

  const [v, h] = corner.split("-") as ["top" | "bottom", "left" | "right"];
  return (
    <button
      ref={(el) => {
        ref.current = el;
        if (typeof forwarded === "function") forwarded(el);
        else if (forwarded) forwarded.current = el;
      }}
      type="button"
      aria-label={`${label} — drag, or Shift + arrow keys, to move`}
      data-slot="floating-help-button"
      data-corner={corner}
      data-dragging={drag ? "" : undefined}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        start.current = { x: e.clientX, y: e.clientY, moved: false };
        setDrag({ dx: 0, dy: 0 });
      }}
      onPointerMove={(e) => {
        if (!drag) return;
        const dx = e.clientX - start.current.x, dy = e.clientY - start.current.y;
        if (Math.hypot(dx, dy) > 5) start.current.moved = true;
        setDrag({ dx, dy });
      }}
      onPointerUp={(e) => {
        if (!drag) return;
        setDrag(null);
        if (!start.current.moved) return;
        const box = inline ? ref.current?.offsetParent?.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
        if (!box) return;
        const nx = e.clientX - box.left < box.width / 2 ? "left" : "right";
        const ny = e.clientY - box.top < box.height / 2 ? "top" : "bottom";
        save(`${ny}-${nx}`);
      }}
      onPointerCancel={() => setDrag(null)}
      onClick={(e) => {
        if (start.current.moved) {
          start.current.moved = false;
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!e.shiftKey) return;
        const map: Record<string, () => Corner> = {
          ArrowUp: () => `top-${h}`,
          ArrowDown: () => `bottom-${h}`,
          ArrowLeft: () => `${v}-left`,
          ArrowRight: () => `${v}-right`,
        };
        const f = map[e.key];
        if (f) {
          e.preventDefault();
          save(f());
        }
      }}
      className={cn(
        inline ? "absolute" : "fixed",
        "z-40 grid size-14 cursor-grab touch-none place-items-center rounded-full border-[4px] border-edge bg-primary text-on-primary shadow-sticker-lift outline-none",
        "transition-[top,bottom,left,right,rotate] duration-300 ease-pop data-dragging:cursor-grabbing data-dragging:transition-none data-dragging:-rotate-6 motion-reduce:transition-none",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-3 focus-visible:outline-focus",
        "[&_svg]:size-6",
        className,
      )}
      style={{
        [v]: 16,
        [h]: 16,
        translate: drag ? `${drag.dx}px ${drag.dy}px` : undefined,
        ...style,
      }}
      {...props}
    >
      {children ?? (
        <span aria-hidden="true" className="font-display text-2xl font-extrabold leading-none">?</span>
      )}
    </button>
  );
});

/* ---- BreakpointIndicator ------------------------------------------------------- */

export interface BreakpointIndicatorProps extends React.ComponentProps<"div"> {
  /** Min widths in px; defaults to Tailwind's. */
  breakpoints?: Record<string, number>;
  /** Show even in production builds. Default false. */
  showInProduction?: boolean;
  inline?: boolean;
}

const twBreakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 };

/**
 * BreakpointIndicator — a tiny developer badge in the corner: which
 * breakpoint is active and how wide the window is. Hidden in production.
 */
export function BreakpointIndicator({ breakpoints = twBreakpoints, showInProduction = false, inline = false, className, ...props }: BreakpointIndicatorProps) {
  const [w, setW] = React.useState<number | null>(null);
  React.useEffect(() => {
    const on = () => setW(window.innerWidth);
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  if (!showInProduction && process.env.NODE_ENV === "production") return null;
  if (w === null) return null;
  const name = Object.entries(breakpoints)
    .sort((a, b) => a[1] - b[1])
    .reduce((acc, [k, min]) => (w >= min ? k : acc), "base");
  return (
    <div
      data-slot="breakpoint-indicator"
      className={cn(
        inline ? "relative inline-flex" : "fixed bottom-3 start-3 z-[90] flex",
        "items-center gap-2 rounded-pill border-2 border-edge bg-[#1d1a2b] py-1 ps-1 pe-3 font-mono text-xs font-bold text-[#fff6e9] shadow-sticker",
        className,
      )}
      {...props}
    >
      <span className="rounded-pill bg-accent px-2 py-0.5 text-on-accent">{name}</span>
      <span className="tabular-nums">{w}px</span>
    </div>
  );
}
