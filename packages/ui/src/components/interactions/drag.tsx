"use client";

import {
  useCallback,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { cn } from "../../lib/cn";
import { useSound } from "../sounds";

const focusRing = "outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";
const clamp = (v: number, a = 0, b = 100) => Math.min(b, Math.max(a, v));

/** Shared: drag along an element's width → 0–100, with pointer capture. */
const useTrackDrag = (onPercent: (p: number) => void, onEnd?: () => void) => {
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const at = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    const rtl = getComputedStyle(track.current!).direction === "rtl";
    const p = ((clientX - r.left) / Math.max(1, r.width)) * 100;
    return clamp(rtl ? 100 - p : p);
  };
  return {
    track,
    handlers: {
      onPointerDown: (e: ReactPointerEvent) => {
        dragging.current = true;
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
        onPercent(at(e.clientX));
      },
      onPointerMove: (e: ReactPointerEvent) => dragging.current && onPercent(at(e.clientX)),
      onPointerUp: () => {
        dragging.current = false;
        onEnd?.();
      },
      onPointerCancel: () => {
        dragging.current = false;
        onEnd?.();
      },
    },
  };
};

/* ---- SlideToConfirm ---------------------------------------------------------- */

export interface SlideToConfirmProps extends Omit<ComponentProps<"div">, "onChange"> {
  onConfirm: () => void;
  label?: string;
  doneLabel?: string;
  /** Reset after confirming. */
  resetAfter?: number;
}

/**
 * SlideToConfirm — drag the sticker all the way to send or pay. It's a slider for
 * assistive tech: arrows move it, End jumps to the end and confirms.
 */
export const SlideToConfirm = ({ onConfirm, label = "Slide to send", doneLabel = "Sent!", resetAfter = 1600, className, ...props }: SlideToConfirmProps) => {
  const [p, setP] = useState(0);
  const [done, setDone] = useState(false);
  const play = useSound();
  const confirm = () => {
    play("success");
    setP(100);
    setDone(true);
    onConfirm();
    if (resetAfter) setTimeout(() => (setDone(false), setP(0)), resetAfter);
  };
  const pRef = useRef(0);
  pRef.current = p;
  const { track, handlers } = useTrackDrag(
    (v) => !done && setP(v),
    () => (pRef.current >= 92 ? confirm() : !done && setP(0)),
  );
  return (
    <div
      ref={track}
      data-slot="slide-to-confirm"
      data-done={done ? "" : undefined}
      className={cn(
        "relative h-14 w-full max-w-sm touch-none select-none overflow-hidden rounded-pill border-2 border-line bg-surface",
        "shadow-[inset_0_2px_0_rgb(var(--yay-shadow-ink)/0.05)]",
        className,
      )}
      {...handlers}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-1 start-1 rounded-pill bg-success transition-opacity duration-150"
        style={{ width: `calc((100% - 3.25rem) * ${(p / 100).toFixed(3)} + 2.75rem)`, opacity: p > 0 || done ? 1 : 0 }}
      />
      <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display font-extrabold text-fg-muted transition-opacity" style={{ opacity: done ? 0 : 1 - p / 80 }}>
        {label} →
      </span>
      {done ? <span className="absolute inset-0 grid place-items-center font-display font-extrabold text-on-success">{doneLabel}</span> : null}
      <span
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p)}
        aria-valuetext={done ? doneLabel : `${Math.round(p)}%`}
        onKeyDown={(e) => {
          if (done) return;
          const step = { ArrowRight: 20, ArrowUp: 20, ArrowLeft: -20, ArrowDown: -20 }[e.key];
          if (e.key === "End" || e.key === "Enter") return e.preventDefault(), confirm();
          if (e.key === "Home") return e.preventDefault(), setP(0);
          if (step) {
            e.preventDefault();
            const v = clamp(p + step);
            v >= 100 ? confirm() : setP(v);
          }
        }}
        className={cn("absolute top-1 grid size-11 cursor-grab place-items-center rounded-full border-2 border-edge shadow-sticker transition-colors active:cursor-grabbing", done ? "bg-surface text-success" : "bg-primary text-on-primary", focusRing)}
        style={{ insetInlineStart: `calc((100% - 3.25rem) * ${(p / 100).toFixed(3)} + 0.25rem)` }}
      >
        <svg viewBox="0 0 24 24" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {done ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M9 6l6 6-6 6" />}
        </svg>
      </span>
    </div>
  );
};

/* ---- SwapPanel --------------------------------------------------------------- */

export interface SwapPanelProps extends Omit<ComponentProps<"div">, "children"> {
  top: ReactNode;
  bottom: ReactNode;
  onSwap: () => void;
  swapLabel?: string;
}

/** SwapPanel — two stacked panels ("You pay / You receive") with a round button that flips them. */
export const SwapPanel = ({ top, bottom, onSwap, swapLabel = "Swap", className, ...props }: SwapPanelProps) => {
  const [turns, setTurns] = useState(0);
  const panel = "rounded-card border-2 border-line bg-surface p-5";
  return (
    <div data-slot="swap-panel" className={cn("relative flex w-full max-w-md flex-col gap-1.5", className)} {...props}>
      <div className={panel}>{top}</div>
      <button
        type="button"
        aria-label={swapLabel}
        onClick={() => {
          setTurns((t) => t + 1);
          onSwap();
        }}
        className={cn("absolute left-1/2 top-1/2 z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[4px] border-canvas bg-accent text-on-accent shadow-sticker transition-[rotate] duration-300 ease-[var(--yay-ease-pop)]", focusRing)}
        style={{ rotate: `${turns * 180}deg` }}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 4v14M4 14l4 4 4-4M16 20V6M12 10l4-4 4 4" />
        </svg>
      </button>
      <div className={panel}>{bottom}</div>
    </div>
  );
};

/* ---- ImageCompare ------------------------------------------------------------ */

export interface ImageCompareProps extends Omit<ComponentProps<"div">, "children"> {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  defaultPosition?: number;
}

/** ImageCompare — drag the divider (or use the arrow keys) to compare before and after. */
export const ImageCompare = ({ before, after, beforeLabel = "Before", afterLabel = "After", defaultPosition = 50, className, ...props }: ImageCompareProps) => {
  const [p, setP] = useState(defaultPosition);
  const { track, handlers } = useTrackDrag(setP);
  return (
    <div ref={track} data-slot="image-compare" className={cn("relative isolate touch-none select-none overflow-hidden rounded-card border-[5px] border-[#fff] shadow-sticker-lift", className)} {...handlers} {...props}>
      <div className="[&>*]:block [&>*]:size-full">{after}</div>
      <div className="absolute inset-0 [&>*]:block [&>*]:size-full" style={{ clipPath: `inset(0 ${100 - p}% 0 0)` }}>
        {before}
      </div>
      <span aria-hidden="true" className="absolute start-3 top-3 rounded-[min(var(--yay-radius-pill),0.875rem)] bg-ink/80 px-2 py-0.5 text-xs font-bold text-[#fff]">{beforeLabel}</span>
      <span aria-hidden="true" className="absolute end-3 top-3 rounded-[min(var(--yay-radius-pill),0.875rem)] bg-ink/80 px-2 py-0.5 text-xs font-bold text-[#fff]">{afterLabel}</span>
      <div aria-hidden="true" className="absolute inset-y-0 w-1 -translate-x-1/2 bg-[#fff] shadow-[0_0_0_1px_rgb(0_0_0/0.15)]" style={{ left: `${p}%` }} />
      <span
        role="slider"
        tabIndex={0}
        aria-label={`${beforeLabel} and ${afterLabel} comparison`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(p)}
        aria-valuetext={`${Math.round(p)}% ${beforeLabel.toLowerCase()}`}
        onKeyDown={(e) => {
          const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 20, PageDown: -20 }[e.key];
          if (step) (e.preventDefault(), setP((v) => clamp(v + step)));
          if (e.key === "Home") (e.preventDefault(), setP(0));
          if (e.key === "End") (e.preventDefault(), setP(100));
        }}
        className={cn("absolute top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border-[3px] border-[#fff] bg-accent text-on-accent shadow-sticker", focusRing)}
        style={{ left: `${p}%` }}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" /></svg>
      </span>
    </div>
  );
};

/* ---- TimeScrubber ------------------------------------------------------------ */

export interface TimeScrubberProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Seconds. */
  duration: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (seconds: number) => void;
  markers?: { time: number; label: string }[];
  label?: string;
}

const clock = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
};

/** TimeScrubber — drag along a timeline; markers show chapters; the time rides above the playhead. */
export const TimeScrubber = ({ duration, value: valueProp, defaultValue = 0, onValueChange, markers = [], label = "Seek", className, ...props }: TimeScrubberProps) => {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const set = (s: number) => {
    const v = Math.min(duration, Math.max(0, s));
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
  };
  const { track, handlers } = useTrackDrag((p) => set((p / 100) * duration));
  const pct = duration ? (value / duration) * 100 : 0;
  return (
    <div data-slot="time-scrubber" className={cn("flex w-full flex-col gap-2", className)} {...props}>
      <div ref={track} className="relative h-10 touch-none select-none" {...handlers}>
        <div className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-pill bg-sunken shadow-[inset_0_1px_2px_rgb(0_0_0/0.12)]">
          <div className="h-full rounded-pill bg-primary" style={{ width: `${pct}%` }} />
        </div>
        {markers.map((m) => (
          <span key={m.time} aria-hidden="true" title={m.label} className="absolute top-1/2 h-4 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg/40" style={{ insetInlineStart: `${(m.time / duration) * 100}%` }} />
        ))}
        <span
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(value)}
          aria-valuetext={`${clock(value)} of ${clock(duration)}`}
          onKeyDown={(e) => {
            const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 30, PageDown: -30 }[e.key];
            if (step) (e.preventDefault(), set(value + step));
            if (e.key === "Home") (e.preventDefault(), set(0));
            if (e.key === "End") (e.preventDefault(), set(duration));
          }}
          className={cn("absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[#fff] bg-primary shadow-sticker rtl:translate-x-1/2", focusRing)}
          style={{ insetInlineStart: `${pct}%` }}
        />
        <span aria-hidden="true" className="absolute -top-5 -translate-x-1/2 rounded-[6px] bg-ink px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#fff] rtl:translate-x-1/2" style={{ insetInlineStart: `${pct}%` }}>
          {clock(value)}
        </span>
      </div>
      <div className="flex justify-between font-mono text-xs text-fg-muted wrap-anywhere">
        <span>{clock(value)}</span>
        <span>{markers.filter((m) => m.time <= value).at(-1)?.label ?? ""}</span>
        <span>{clock(duration)}</span>
      </div>
    </div>
  );
};

/* ---- MoodSlider -------------------------------------------------------------- */

export interface MoodSliderProps extends Omit<ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** One label per step, low to high. */
  moods?: string[];
  label?: string;
}

const faces = [
  "M8 16.5c1-1.6 2.4-2.3 4-2.3s3 .7 4 2.3", // sad
  "M8.5 16c1-.8 2.2-1 3.5-1s2.5.2 3.5 1", // meh
  "M8.5 15.5h7", // neutral
  "M8.5 14.5c1 1.2 2.2 1.8 3.5 1.8s2.5-.6 3.5-1.8", // happy
  "M8 14c1 2 2.4 3 4 3s3-1 4-3z", // joy
];
const faceTone = ["bg-sky", "bg-accent/70", "bg-accent", "bg-success", "bg-primary"];

/** MoodSlider — a native range whose sticker face changes as you slide. */
export const MoodSlider = ({ value: valueProp, defaultValue = 2, onValueChange, moods = ["Awful", "Meh", "Okay", "Good", "Amazing"], label = "How was it?", className, id, ...props }: MoodSliderProps) => {
  const [inner, setInner] = useState(defaultValue);
  const value = valueProp ?? inner;
  const autoId = useId();
  const inputId = id ?? autoId;
  const max = moods.length - 1;
  const fi = Math.round((value / Math.max(1, max)) * (faces.length - 1));
  return (
    <div data-slot="mood-slider" className={cn("flex w-full max-w-sm flex-col items-center gap-3", className)}>
      <label htmlFor={inputId} className="font-display font-extrabold min-w-0 wrap-anywhere">{label}</label>
      <span aria-hidden="true" className={cn("grid size-20 place-items-center rounded-full border-[4px] border-[#fff] shadow-sticker-lift transition-[background-color,rotate] duration-300", faceTone[fi])} style={{ rotate: `${(fi - 2) * 6}deg` }}>
        <svg viewBox="0 0 24 24" className="size-14" fill="none" stroke="#1d1a2b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="10" r="1.1" fill="#1d1a2b" />
          <circle cx="15" cy="10" r="1.1" fill="#1d1a2b" />
          <path d={faces[fi]} fill={fi === 4 ? "#fff" : "none"} />
        </svg>
      </span>
      <input
        id={inputId}
        type="range"
        min={0}
        max={max}
        step={1}
        value={value}
        aria-valuetext={moods[value]}
        onChange={(e) => {
          const v = Number(e.target.value);
          if (valueProp === undefined) setInner(v);
          onValueChange?.(v);
        }}
        className="w-full accent-[var(--yay-color-primary)]"
        {...props}
      />
      <span aria-hidden="true" className="font-display text-lg font-bold">{moods[value]}</span>
    </div>
  );
};

/* ---- SignaturePad ------------------------------------------------------------ */

export interface SignaturePadProps extends Omit<ComponentProps<"div">, "onChange"> {
  onValueChange?: (value: { image: string | null; typed: string | null }) => void;
  label?: string;
  height?: number;
}

/**
 * SignaturePad — sign with a mouse, finger or pen. Can't draw? "Type it instead"
 * gives a text box, so signing never depends on fine motor control.
 */
export const SignaturePad = ({ onValueChange, label = "Signature", height = 180, className, ...props }: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<{ x: number; y: number }[][]>([]);
  const [count, setCount] = useState(0);
  const [typed, setTyped] = useState<string | null>(null);
  const drawing = useRef(false);

  const redraw = useCallback(() => {
    const c = canvasRef.current;
    const ctx = c?.getContext?.("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = c.getBoundingClientRect();
    if (c.width !== Math.round(r.width * dpr)) {
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    ctx.strokeStyle = getComputedStyle(c).color;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of strokes.current) {
      ctx.beginPath();
      s.forEach((pt, i) => {
        if (!i) return ctx.moveTo(pt.x, pt.y);
        const prev = s[i - 1]!;
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + pt.x) / 2, (prev.y + pt.y) / 2);
      });
      ctx.stroke();
    }
  }, []);

  const emit = () => onValueChange?.({ image: strokes.current.length ? canvasRef.current?.toDataURL?.("image/png") ?? null : null, typed: null });
  const pt = (e: ReactPointerEvent) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  return (
    <div data-slot="signature-pad" className={cn("flex w-full max-w-lg flex-col gap-2", className)} {...props}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-display font-extrabold min-w-0 wrap-anywhere">{label}</span>
        <div className="flex gap-1">
          {typed === null ? (
            <>
              <button type="button" disabled={!count} onClick={() => (strokes.current.pop(), setCount((n) => n - 1), redraw(), emit())} className={cn("rounded-[min(var(--yay-radius-pill),1rem)] px-3 py-1 text-sm font-semibold shrink-0 hover:bg-fg/6 disabled:opacity-40", focusRing)}>Undo</button>
              <button type="button" disabled={!count} onClick={() => ((strokes.current = []), setCount(0), redraw(), emit())} className={cn("rounded-[min(var(--yay-radius-pill),1rem)] px-3 py-1 text-sm font-semibold shrink-0 hover:bg-fg/6 disabled:opacity-40", focusRing)}>Clear</button>
            </>
          ) : null}
          <button
            type="button"
            onClick={() => {
              const next = typed === null ? "" : null;
              setTyped(next);
              onValueChange?.({ image: null, typed: next });
            }}
            className={cn("rounded-[min(var(--yay-radius-pill),1rem)] px-3 py-1 text-sm font-semibold underline decoration-primary decoration-2 underline-offset-2", focusRing)}
          >
            {typed === null ? "Type it instead" : "Draw instead"}
          </button>
        </div>
      </div>
      {typed === null ? (
        <div className="relative rounded-card border-2 border-dashed border-line bg-surface" style={{ height }}>
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={count ? `${label}: drawn` : `${label}: empty. Draw here, or choose “Type it instead”.`}
            className="block size-full touch-none text-fg"
            onPointerDown={(e) => {
              drawing.current = true;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              strokes.current.push([pt(e)]);
              setCount((n) => n + 1);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              strokes.current.at(-1)!.push(pt(e));
              redraw();
            }}
            onPointerUp={() => {
              drawing.current = false;
              emit();
            }}
          />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-6 bottom-8 border-t-2 border-line" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-9 start-6 text-fg-muted">✕</span>
        </div>
      ) : (
        <input
          aria-label={`${label} (typed)`}
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            onValueChange?.({ image: null, typed: e.target.value });
          }}
          placeholder="Type your full name"
          className={cn("h-16 rounded-card border-2 border-line bg-surface px-4 font-display text-3xl italic", focusRing)}
        />
      )}
    </div>
  );
};
