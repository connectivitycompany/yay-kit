"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { cn } from "../lib/cn";
import { calm, chance, focusRing, wait } from "../lib/play";
import { Button } from "./button";
import { Input } from "./input";
import { Slider } from "./slider";

/* ---- ComboLock ------------------------------------------------------------ */

export interface ComboLockProps extends Omit<ComponentProps<"div">, "children"> {
  /** The numbers that open it: "417". Anyone can read it in your code, so it's for games, not secrets. */
  code: string;
  onOpen?: () => void;
  label?: string;
  wheelLabel?: (n: number) => string;
  closedLabel?: string;
  openLabel?: string;
}

/** ComboLock — a padlock with number wheels. It springs open on the right ones. */
export const ComboLock = ({ code, onOpen, label = "Padlock", wheelLabel = (n) => `Wheel ${n}`, closedLabel = "Locked", openLabel = "It's open!", className, ...props }: ComboLockProps) => {
  const [now, setNow] = useState<number[]>(() => [...code].map(() => 0));
  const open = now.join("") === code;
  const turn = (i: number, d: number) => {
    const next = now.map((n, k) => (k === i ? (n + d + 10) % 10 : n));
    setNow(next);
    if (next.join("") === code) onOpen?.();
  };
  const drag = useRef(0);
  return (
    <div role="group" aria-label={label} data-slot="combo-lock" data-open={open || undefined} className={cn("inline-flex flex-col items-center gap-4 text-fg", className)} {...props}>
      <div className="flex flex-col items-center">
        <svg aria-hidden="true" viewBox="0 0 120 92" className={cn("-mb-5 w-30 origin-[82%_100%] transition-[translate,rotate] duration-500 ease-pop motion-reduce:transition-none", open && "-translate-y-4 rotate-12")}><path d="M22 92V50a38 38 0 0 1 76 0v42" fill="none" stroke="#8d949c" strokeWidth="15" /><path d="M18 92V50a42 42 0 0 1 42-42" fill="none" stroke="#c9ced4" strokeWidth="3" /></svg>
        <div className="relative flex gap-2 rounded-[22px] bg-primary px-5 py-6 shadow-sticker">
          {now.map((n, i) => (
            <div
              key={i} role="spinbutton" tabIndex={0} aria-label={wheelLabel(i + 1)} aria-valuemin={0} aria-valuemax={9} aria-valuenow={n}
              className={cn("relative h-24 w-13 cursor-ns-resize touch-none select-none overflow-hidden rounded-[10px] bg-[#1c1b1a] text-[#fffdf7]", focusRing)}
              onKeyDown={(e) => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); turn(i, d); } else if (/^\d$/.test(e.key)) turn(i, Number(e.key) - n); }}
              onPointerDown={(e) => { e.currentTarget.setPointerCapture?.(e.pointerId); drag.current = e.clientY; }}
              onPointerMove={(e) => { if (e.buttons !== 1) return; const d = Math.trunc((e.clientY - drag.current) / 26); if (d) { drag.current += d * 26; turn(i, -Math.sign(d)); } }}
              onClick={(e) => { if (Math.abs(e.clientY - drag.current) > 4) return; const r = e.currentTarget.getBoundingClientRect(); turn(i, e.clientY < r.top + r.height / 2 ? -1 : 1); }}
            >
              <span aria-hidden="true" className="absolute inset-0 flex flex-col items-center justify-center font-display text-3xl font-extrabold leading-10 tabular-nums"><span className="opacity-35">{(n + 9) % 10}</span><span>{n}</span><span className="opacity-35">{(n + 1) % 10}</span></span>
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(rgb(0_0_0/0.6),transparent_35%,transparent_65%,rgb(0_0_0/0.6))]" />
            </div>
          ))}
        </div>
      </div>
      <p role="status" className="m-0 font-display text-lg font-extrabold">{open ? openLabel : closedLabel}</p>
    </div>
  );
};

/* ---- EggTimer ------------------------------------------------------------- */

export interface EggTimerProps extends Omit<ComponentProps<"div">, "children"> {
  /** Minutes on the dial. */
  max?: number;
  defaultMinutes?: number;
  onDone?: () => void;
  label?: string;
  startLabel?: string;
  pauseLabel?: string;
  doneLabel?: string;
  /** The time left as words, for screen readers. */
  timeText?: (minutes: number, seconds: number) => string;
}

/** EggTimer — wind it to the minutes you want and it ticks back to zero. */
export const EggTimer = ({ max = 60, defaultMinutes = 5, onDone, label = "Kitchen timer", startLabel = "Start", pauseLabel = "Pause", doneLabel = "Ding! Time's up.", timeText = (m, s) => [m || !s ? `${m} ${m === 1 ? "minute" : "minutes"}` : "", s ? `${s} ${s === 1 ? "second" : "seconds"}` : ""].filter(Boolean).join(" "), className, ...props }: EggTimerProps) => {
  const [left, setLeft] = useState(defaultMinutes * 60);
  const [ends, setEnds] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const dial = useRef<HTMLDivElement>(null), from = useRef(0), finished = useRef(onDone);
  useEffect(() => { finished.current = onDone; });
  useEffect(() => {
    if (ends === null) return;
    let t = 0;
    const tick = () => {
      const s = Math.max(0, Math.ceil((ends - Date.now()) / 1000));
      setLeft(s);
      if (!s) { clearInterval(t); setEnds(null); setDone(true); finished.current?.(); if (!calm()) dial.current?.animate?.({ rotate: ["0deg", "-4deg", "4deg", "-4deg", "4deg", "0deg"] }, { duration: 350, iterations: 3 }); }
    };
    t = window.setInterval(tick, 200);
    return () => clearInterval(t);
  }, [ends]);
  const set = (minutes: number) => { setEnds(null); setDone(false); setLeft(Math.round(Math.min(max, Math.max(0, minutes))) * 60); };
  const angle = (e: ReactPointerEvent) => { const r = dial.current!.getBoundingClientRect(); return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; };
  const raw = useRef(0), m = Math.floor(left / 60), s = left % 60, turn = (left / 60 / max) * 360;
  return (
    <div data-slot="egg-timer" className={cn("inline-flex flex-col items-center gap-4 text-fg", className)} {...props}>
      <div
        ref={dial} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round((left / 60) * 100) / 100} aria-valuetext={timeText(m, s)}
        className={cn("relative size-60 cursor-grab touch-none select-none rounded-full active:cursor-grabbing", focusRing)}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); from.current = angle(e); raw.current = left / 60; }}
        onPointerMove={(e) => { if (e.buttons !== 1) return; const a = angle(e); let d = a - from.current; if (d > 180) d -= 360; if (d < -180) d += 360; from.current = a; if (!d) return; raw.current = Math.min(max, Math.max(0, raw.current + (d / 360) * max)); set(raw.current); }}
        onKeyDown={(e) => { const n = { ArrowUp: m + 1, ArrowRight: m + 1, ArrowDown: Math.ceil(left / 60) - 1, ArrowLeft: Math.ceil(left / 60) - 1, PageUp: m + 5, PageDown: m - 5, Home: 0, End: max }[e.key]; if (n !== undefined) { e.preventDefault(); set(n); } }}
      >
        <svg aria-hidden="true" viewBox="0 0 240 240" className="size-full overflow-visible">
          <circle cx="120" cy="120" r="116" className="fill-accent" />
          <circle cx="120" cy="120" r="88" className="fill-surface" />
          <g style={{ rotate: `${-turn}deg`, transformOrigin: "120px 120px", transition: ends === null ? "none" : "rotate 200ms linear" }}>
            {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M120 36v6" : "M120 36v11"} className="stroke-fg" strokeWidth={i % 5 ? 1.5 : 3} strokeLinecap="round" transform={`rotate(${i * 6} 120 120)`} />)}
            {Array.from({ length: 12 }, (_, i) => <text key={i} x="120" y="63" textAnchor="middle" className="fill-fg font-display text-[13px] font-bold" transform={`rotate(${i * 30} 120 120)`}>{Math.round((i * max) / 12)}</text>)}
          </g>
          <path d="M120 40l-9-17h18z" className="fill-fg" />
        </svg>
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center font-display text-4xl font-extrabold tracking-[-0.04em] tabular-nums">{m}:{String(s).padStart(2, "0")}</span>
      </div>
      <p role="status" className="m-0 min-h-7 font-display text-lg font-extrabold">{done ? doneLabel : ""}</p>
      <Button size="lg" aria-disabled={!left || undefined} onClick={() => { if (!left) return; if (ends !== null) setEnds(null); else { setDone(false); setEnds(Date.now() + left * 1000); } }}>{ends === null ? startLabel : pauseLabel}</Button>
    </div>
  );
};

/* ---- BeatMaker ------------------------------------------------------------ */

const drums = ["kick", "snare", "hat", "blip"] as const;
export type Drum = (typeof drums)[number];
export type Beat = Record<Drum, boolean[]>;

const hit = (ctx: AudioContext, drum: Drum, at: number) => {
  const gain = ctx.createGain();
  gain.connect(ctx.destination);
  const fade = (from: number, time: number) => { gain.gain.setValueAtTime(from, at); gain.gain.exponentialRampToValueAtTime(0.001, at + time); };
  if (drum === "kick" || drum === "blip") {
    const o = ctx.createOscillator();
    o.type = drum === "kick" ? "sine" : "triangle";
    o.frequency.setValueAtTime(drum === "kick" ? 150 : 660, at);
    if (drum === "kick") o.frequency.exponentialRampToValueAtTime(45, at + 0.14);
    fade(drum === "kick" ? 0.7 : 0.2, drum === "kick" ? 0.3 : 0.16);
    o.connect(gain); o.start(at); o.stop(at + 0.32);
    return;
  }
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.2), ctx.sampleRate), d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  n.buffer = buffer; f.type = "highpass"; f.frequency.value = drum === "hat" ? 7500 : 1400;
  fade(drum === "hat" ? 0.18 : 0.35, drum === "hat" ? 0.05 : 0.18);
  n.connect(f); f.connect(gain); n.start(at);
};

export interface BeatMakerProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  defaultValue?: Partial<Beat>;
  onValueChange?: (beat: Beat) => void;
  /** Beats a minute. */
  defaultTempo?: number;
  steps?: number;
  label?: string;
  names?: Record<Drum, string>;
  playLabel?: string;
  stopLabel?: string;
  tempoLabel?: string;
  stepLabel?: (drum: string, step: number) => string;
}

/** BeatMaker — press squares, press play, and it's a beat. The sounds are made in the browser, with no files. */
export const BeatMaker = ({ defaultValue, onValueChange, defaultTempo = 104, steps = 16, label = "Beat", names = { kick: "Kick", snare: "Snare", hat: "Hat", blip: "Blip" }, playLabel = "Play", stopLabel = "Stop", tempoLabel = "Tempo", stepLabel = (d, s) => `${d}, step ${s}`, className, ...props }: BeatMakerProps) => {
  const [beat, setBeat] = useState<Beat>(() => Object.fromEntries(drums.map((d) => [d, Array.from({ length: steps }, (_, i) => defaultValue?.[d]?.[i] ?? false)])) as Beat);
  const [tempo, setTempo] = useState(defaultTempo);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(-1);
  const live = useRef({ beat, tempo }), sound = useRef<AudioContext | null>(null), paint = useRef<boolean | null>(null);
  useEffect(() => { live.current = { beat, tempo }; });
  useEffect(() => () => { void sound.current?.close(); }, []);
  useEffect(() => {
    if (!playing) return;
    const ctx = sound.current, clock = () => (ctx ? ctx.currentTime : performance.now() / 1000);
    let step = 0, next = clock() + 0.06;
    const marks: [number, number][] = [];
    // sounds are booked a moment ahead, so a busy page doesn't make it stumble
    const t = setInterval(() => {
      while (next < clock() + 0.12) {
        if (ctx) for (const d of drums) if (live.current.beat[d][step]) hit(ctx, d, next);
        marks.push([next, step]);
        step = (step + 1) % steps;
        next += 60 / live.current.tempo / 4;
      }
      while (marks[0] && marks[0][0] <= clock()) setAt(marks.shift()![1]);
    }, 25);
    return () => { clearInterval(t); setAt(-1); };
  }, [playing, steps]);
  const set = (d: Drum, i: number, on: boolean) => { if (beat[d][i] === on) return; const next = { ...beat, [d]: beat[d].map((x, k) => (k === i ? on : x)) }; setBeat(next); onValueChange?.(next); };
  const tone: Record<Drum, string> = { kick: "bg-primary", snare: "bg-accent", hat: "bg-success", blip: "bg-fg" };
  return (
    <div role="group" aria-label={label} data-slot="beat-maker" className={cn("@container w-full max-w-2xl rounded-card border-(length:--yay-edge-width) border-edge bg-surface p-4 text-fg shadow-sticker @lg:p-5", className)} {...props}>
      <div className="flex flex-col gap-3" onPointerUp={() => { paint.current = null; }} onPointerLeave={() => { paint.current = null; }}>
        {drums.map((d) => (
          <div key={d} role="group" aria-label={names[d]} className="flex flex-col gap-1.5 @lg:flex-row @lg:items-center @lg:gap-3">
            <span aria-hidden="true" className="w-14 shrink-0 font-display text-sm font-bold">{names[d]}</span>
            <div className="grid flex-1 grid-cols-8 gap-1.5 @lg:grid-cols-[repeat(16,1fr)]">
              {beat[d].map((on, i) => (
                <button
                  key={i} type="button" aria-pressed={on} aria-label={stepLabel(names[d], i + 1)}
                  className={cn("h-9 touch-manipulation cursor-pointer rounded-[8px] border-0 p-0", focusRing, "focus-visible:outline-offset-2", on ? tone[d] : Math.floor(i / 4) % 2 ? "bg-[color-mix(in_oklab,var(--yay-color-fg)_20%,var(--yay-color-surface))]" : "bg-sunken", at === i && "ring-3 ring-fg/45")}
                  onPointerDown={(e) => { if (e.pointerType === "mouse") paint.current = !on; }}
                  onPointerEnter={() => { if (paint.current !== null) set(d, i, paint.current); }}
                  onPointerLeave={() => { if (paint.current !== null) set(d, i, paint.current); }}
                  onClick={(e) => set(d, i, paint.current !== null && e.detail ? paint.current : !on)}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Button onClick={() => {
          if (!playing) { if (!sound.current && typeof AudioContext !== "undefined") sound.current = new AudioContext(); void sound.current?.resume(); }
          setPlaying(!playing);
        }}>{playing ? stopLabel : playLabel}</Button>
        <div className="flex min-w-48 flex-1 items-center gap-3 font-semibold"><span aria-hidden="true">{tempoLabel}</span><Slider aria-label={tempoLabel} min={60} max={180} value={[tempo]} onValueChange={([n]) => setTempo(n!)} /><span className="w-9 text-end tabular-nums">{tempo}</span></div>
      </div>
    </div>
  );
};

/* ---- PixelPad ------------------------------------------------------------- */

export interface PixelPadProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Squares across and down. */
  size?: number;
  colors?: { value: string; name: string }[];
  /** One colour, or null, for each square, row by row. */
  defaultValue?: (string | null)[];
  onValueChange?: (pixels: (string | null)[]) => void;
  label?: string;
  help?: string;
  eraserLabel?: string;
  undoLabel?: string;
  clearLabel?: string;
  /** null hides the button. */
  saveLabel?: string | null;
  spotLabel?: (column: number, row: number, color: string | null) => string;
}
const inks = [{ value: "#1c1b1a", name: "Black" }, { value: "#e4572e", name: "Red" }, { value: "#f3b61f", name: "Yellow" }, { value: "#4f9d69", name: "Green" }, { value: "#2e86ab", name: "Blue" }, { value: "#e59fb5", name: "Pink" }];

/** PixelPad — draw a tiny picture square by square and keep it as a PNG. */
export const PixelPad = ({ size = 16, colors = inks, defaultValue, onValueChange, label = "Drawing", help = "Drag to draw. With the keyboard: arrows move, Space paints.", eraserLabel = "Eraser", undoLabel = "Undo", clearLabel = "Clear", saveLabel = "Save as PNG", spotLabel = (c, r, k) => `Column ${c}, row ${r}, ${k ?? "empty"}`, className, ...props }: PixelPadProps) => {
  const [px, setPx] = useState<(string | null)[]>(() => Array.from({ length: size * size }, (_, i) => defaultValue?.[i] ?? null));
  const [ink, setInk] = useState<string | null>(colors[0]?.value ?? "#1c1b1a");
  const [spot, setSpot] = useState(0);
  const [keys, setKeys] = useState(false);
  const past = useRef<(string | null)[][]>([]), now = useRef(px), last = useRef(-1), uid = useId();
  const [undos, setUndos] = useState(0);
  const put = (next: (string | null)[]) => { now.current = next; setPx(next); onValueChange?.(next); };
  const mark = () => { past.current = [...past.current.slice(-49), now.current]; setUndos(past.current.length); };
  const paint = (to: number, from = to) => {
    // a quick stroke skips squares, so the gap between two points is filled in
    const next = [...now.current], ax = from % size, ay = Math.floor(from / size), bx = to % size, by = Math.floor(to / size), n = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1);
    for (let i = 0; i <= n; i++) next[Math.round(ay + ((by - ay) * i) / n) * size + Math.round(ax + ((bx - ax) * i) / n)] = ink;
    put(next);
  };
  const cell = (e: ReactPointerEvent) => { const r = e.currentTarget.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width) * size), y = Math.floor(((e.clientY - r.top) / r.height) * size); return x < 0 || y < 0 || x >= size || y >= size ? -1 : y * size + x; };
  const png = () => {
    const c = document.createElement("canvas"), k = Math.ceil(512 / size), g = c.getContext("2d");
    c.width = c.height = size * k;
    px.forEach((v, i) => { if (v && g) { g.fillStyle = v; g.fillRect((i % size) * k, Math.floor(i / size) * k, k, k); } });
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png"); a.download = "drawing.png"; a.click();
  };
  const nameOf = (v: string | null) => (v ? (colors.find((c) => c.value === v)?.name ?? v) : null);
  const swatch = (v: string | null, name: string) => (
    <button key={name} type="button" aria-label={name} aria-pressed={ink === v} onClick={() => setInk(v)} className={cn("grid size-10 cursor-pointer place-items-center rounded-full border-2 border-surface p-0 text-[#1c1b1a]", focusRing, ink === v ? "ring-3 ring-fg" : "ring-1 ring-line")} style={{ background: v ?? "#fffdf7" }}>
      {v ? null : <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinejoin="round"><path d="m4 15 9-10 7 6-8 9H8zM9 9.500l7 6" /></svg>}
    </button>
  );
  return (
    <div data-slot="pixel-pad" className={cn("flex w-full max-w-sm flex-col gap-4 text-fg", className)} {...props}>
      <div
        role="application" tabIndex={0} aria-label={label} aria-describedby={uid}
        className={cn("relative aspect-square w-full cursor-crosshair touch-none overflow-hidden rounded-[10px] bg-[#fffdf7] shadow-sticker", focusRing)}
        onPointerDown={(e) => { if (e.button) return; const c = cell(e); if (c < 0) return; e.currentTarget.setPointerCapture?.(e.pointerId); setKeys(false); mark(); last.current = c; setSpot(c); paint(c); }}
        onPointerMove={(e) => { if (e.buttons !== 1 || last.current < 0) return; const c = cell(e); if (c < 0 || c === last.current) return; paint(c, last.current); last.current = c; setSpot(c); }}
        onPointerUp={() => { last.current = -1; }} onPointerCancel={() => { last.current = -1; }}
        onKeyDown={(e) => {
          const x = spot % size, y = Math.floor(spot / size), to = { ArrowLeft: [x - 1, y], ArrowRight: [x + 1, y], ArrowUp: [x, y - 1], ArrowDown: [x, y + 1] }[e.key];
          if (to) { e.preventDefault(); setKeys(true); setSpot(Math.min(size - 1, Math.max(0, to[1]!)) * size + Math.min(size - 1, Math.max(0, to[0]!))); }
          else if (e.key === " " || e.key === "Enter") { e.preventDefault(); setKeys(true); mark(); paint(spot); }
        }}
        onBlur={() => setKeys(false)}
      >
        <svg aria-hidden="true" viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" className="pointer-events-none block size-full">
          {px.map((v, i) => (v ? <rect key={i} x={i % size} y={Math.floor(i / size)} width="1" height="1" fill={v} /> : null))}
          <path d={Array.from({ length: size - 1 }, (_, i) => `M${i + 1} 0v${size}M0 ${i + 1}h${size}`).join("")} stroke="#1c1b1a" strokeOpacity="0.13" vectorEffect="non-scaling-stroke" />
          {keys ? <rect x={spot % size} y={Math.floor(spot / size)} width="1" height="1" fill="none" stroke="#e4572e" strokeWidth="3" vectorEffect="non-scaling-stroke" /> : null}
        </svg>
      </div>
      <p id={uid} className="m-0 text-sm text-fg-muted">{help}</p>
      <div className="flex flex-wrap gap-2.5">{colors.map((c) => swatch(c.value, c.name))}{swatch(null, eraserLabel)}</div>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="paper" aria-disabled={!undos || undefined} onClick={() => { const p = past.current.pop(); setUndos(past.current.length); if (p) put(p); }}>{undoLabel}</Button>
        <Button size="sm" variant="paper" onClick={() => { if (!now.current.some(Boolean)) return; mark(); put(now.current.map(() => null)); }}>{clearLabel}</Button>
        {saveLabel ? <Button size="sm" onClick={png}>{saveLabel}</Button> : null}
      </div>
      <span role="status" className="sr-only">{keys ? spotLabel((spot % size) + 1, Math.floor(spot / size) + 1, nameOf(px[spot] ?? null)) : ""}</span>
    </div>
  );
};

/* ---- BubbleWrap ----------------------------------------------------------- */

export interface BubbleWrapProps extends Omit<ComponentProps<"div">, "children"> {
  rows?: number;
  columns?: number;
  onPop?: (left: number) => void;
  label?: string;
  bubbleLabel?: (row: number, column: number) => string;
  leftLabel?: (left: number) => string;
  againLabel?: string;
}

/** BubbleWrap — press to pop, or drag right across. There's always another sheet. */
export const BubbleWrap = ({ rows = 6, columns = 8, onPop, label = "Bubble wrap", bubbleLabel = (r, c) => `Bubble ${r}, ${c}`, leftLabel = (n) => (n ? `${n} to go` : "All popped. Lovely."), againLabel = "New sheet", className, ...props }: BubbleWrapProps) => {
  const all = rows * columns;
  const [popped, setPopped] = useState<ReadonlySet<number>>(() => new Set());
  const [spot, setSpot] = useState(0);
  const done = useRef(popped), down = useRef(false), sheet = useRef<HTMLDivElement>(null);
  const pop = (i: number) => { if (done.current.has(i)) return; done.current = new Set(done.current).add(i); setPopped(done.current); setSpot(i); onPop?.(all - done.current.size); };
  // a finger keeps hold of the bubble it landed on, so look up what's under it
  const under = (e: ReactPointerEvent) => { const el = document.elementFromPoint?.(e.clientX, e.clientY)?.closest<HTMLElement>("[data-bubble]"); if (el && sheet.current?.contains(el)) pop(Number(el.dataset.bubble)); };
  return (
    <div data-slot="bubble-wrap" className={cn("flex w-full max-w-md flex-col gap-4 text-fg", className)} {...props}>
      <div
        ref={sheet} role="group" aria-label={label} className="grid touch-none select-none gap-1.5 rounded-[12px] bg-[color-mix(in_oklab,var(--yay-color-primary)_16%,var(--yay-color-surface))] p-3 shadow-sticker" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        onPointerDown={(e) => { if (e.button) return; down.current = true; under(e); }} onPointerMove={(e) => down.current && e.buttons === 1 && under(e)} onPointerUp={() => { down.current = false; }} onPointerCancel={() => { down.current = false; }}
        onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key]; if (!d) return; e.preventDefault(); const to = spot + d; if (to < 0 || to >= all) return; setSpot(to); sheet.current?.querySelector<HTMLElement>(`[data-bubble="${to}"]`)?.focus(); }}
      >
        {Array.from({ length: all }, (_, i) => {
          const flat = popped.has(i);
          return (
            <button
              key={i} type="button" data-bubble={i} tabIndex={i === spot ? 0 : -1} aria-pressed={flat} aria-label={bubbleLabel(Math.floor(i / columns) + 1, (i % columns) + 1)} onClick={() => pop(i)} onFocus={() => setSpot(i)}
              className={cn("aspect-square cursor-pointer rounded-full border-0 p-0", focusRing, "focus-visible:outline-offset-1", flat ? "bg-[color-mix(in_oklab,var(--yay-color-primary)_24%,var(--yay-color-surface))] shadow-[inset_0_2px_5px_rgb(0_0_0/0.28)]" : "bg-[radial-gradient(circle_at_34%_28%,#fff_0_9%,transparent_24%),radial-gradient(circle_at_50%_45%,color-mix(in_oklab,var(--yay-color-primary)_18%,white),color-mix(in_oklab,var(--yay-color-primary)_48%,white))] shadow-[0_2px_4px_rgb(0_0_0/0.25)]")}
            >
              {flat ? <svg aria-hidden="true" viewBox="0 0 40 40" className="block size-full" fill="none" stroke="rgb(0 0 0 / 0.28)" strokeWidth="2" strokeLinecap="round"><path d={["M12 16c5 4 6-3 10 2s5 1 7 6M15 26c3-3 6 1 9 0", "M13 24c3-7 8-2 9-9M20 28c4 0 4-5 8-6", "M12 20c6-2 7 5 16-2M17 13c1 3 4 2 6 4"][i % 3]} /></svg> : null}
            </button>
          );
        })}
      </div>
      <div className="flex min-h-11 items-center justify-between gap-4">
        <p role="status" className="m-0 font-semibold tabular-nums">{leftLabel(all - popped.size)}</p>
        <Button variant="paper" onClick={() => { done.current = new Set(); setPopped(done.current); setSpot(0); }}>{againLabel}</Button>
      </div>
    </div>
  );
};

/* ---- MagicBall ------------------------------------------------------------ */

export interface MagicBallProps extends Omit<ComponentProps<"form">, "onSubmit" | "children"> {
  answers?: string[];
  onAnswer?: (answer: string, question: string) => void;
  label?: string;
  askLabel?: string;
  emptyLabel?: string;
}
const replies = ["Yes, clearly", "Not today", "Ask your mother", "Only on Fridays", "It looks good", "I wouldn't", "Yes, but slowly", "Sleep on it", "Of course", "Try again after tea"];

/** MagicBall — ask it something, and an answer floats up from the dark. */
export const MagicBall = ({ answers = replies, onAnswer, label = "Ask a yes or no question", askLabel = "Shake it", emptyLabel = "Ask it something first.", className, ...props }: MagicBallProps) => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [empty, setEmpty] = useState(false);
  const ball = useRef<HTMLDivElement>(null), input = useRef<HTMLInputElement>(null), live = useRef(true), last = useRef(-1), uid = useId();
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const ask = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !answers.length) return;
    if (!question.trim()) { setEmpty(true); input.current?.focus(); return; }
    setBusy(true);
    setAnswer("");
    if (!calm()) ball.current?.animate?.({ translate: ["0 0", "-14px 6px", "12px -8px", "-10px -4px", "8px 6px", "0 0"], rotate: ["0deg", "-7deg", "6deg", "-4deg", "3deg", "0deg"] }, { duration: 420, iterations: 2, easing: "ease-in-out" });
    await wait(calm() ? 0 : 1100);
    if (!live.current) return;
    let i = chance(answers.length);
    if (i === last.current) i = (i + 1) % answers.length;
    last.current = i;
    setAnswer(answers[i]!);
    setBusy(false);
    onAnswer?.(answers[i]!, question.trim());
  };
  return (
    <form noValidate data-slot="magic-ball" onSubmit={ask} className={cn("flex w-full max-w-xs flex-col items-center gap-6 text-fg", className)} {...props}>
      <div ref={ball} className="relative grid size-60 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_24%,#77727f_0,#35313c_22%,#141219_62%)] shadow-[0_18px_22px_-12px_rgb(0_0_0/0.55)]">
        <div className="relative grid size-34 place-items-center overflow-hidden rounded-full bg-[radial-gradient(circle,#1b2a63,#0b1028)] shadow-[inset_0_4px_12px_#000,0_0_0_5px_#26232c]">
          <div className={cn("relative grid size-full place-items-center transition-[opacity,scale] duration-700 motion-reduce:transition-none", answer ? "scale-100 opacity-100" : "scale-60 opacity-0")}>
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full"><path d="M9 26h82L50 94z" fill="#3854c9" stroke="#3854c9" strokeWidth="8" strokeLinejoin="round" /></svg>
            <p role="status" className="relative m-0 -mt-9 max-w-[5.500rem] text-balance text-center font-display text-sm font-bold leading-tight text-[#fff]">{answer}</p>
          </div>
        </div>
      </div>
      <div className="flex w-full flex-col gap-1.5">
        <label htmlFor={uid} className="font-display font-bold">{label}</label>
        <Input ref={input} id={uid} autoComplete="off" value={question} aria-invalid={empty || undefined} aria-describedby={empty ? `${uid}-e` : undefined} onChange={(e) => { setQuestion(e.target.value); setEmpty(false); }} />
        {empty ? <p id={`${uid}-e`} role="alert" className="m-0 text-sm font-semibold text-danger">{emptyLabel}</p> : null}
      </div>
      <Button type="submit" size="lg" aria-disabled={busy || undefined}>{askLabel}</Button>
    </form>
  );
};
