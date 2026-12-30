"use client";

import { Fragment, useEffect, useId, useRef, useState, type ComponentProps, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "../lib/cn";
import { calm, chance, focusRing, wait } from "../lib/play";
import { Button } from "./button";

/* ---- Knob ----------------------------------------------------------------- */

export interface KnobProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** Names the knob, and shows under it. */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** The value as words: `(v) => \`${v} dB\`` */
  format?: (value: number) => string;
  /** Across, in px. */
  size?: number;
  disabled?: boolean;
}

/** Knob — turn it by dragging around it, or with the arrow keys. It's a slider to a screen reader. */
export const Knob = ({ label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, format = String, size = 112, disabled = false, className, ...props }: KnobProps) => {
  const [own, setOwn] = useState(defaultValue ?? min);
  const v = Math.min(max, Math.max(min, value ?? own));
  const drag = useRef<{ angle: number; raw: number } | null>(null);
  const dial = useRef<HTMLDivElement>(null);
  const id = useId();
  const t = max > min ? (v - min) / (max - min) : 0, turn = -135 + t * 270;
  const set = (n: number) => {
    // rounding to the step without leaving 0.30000000000000004 behind
    const next = Number(Math.min(max, Math.max(min, min + Math.round((n - min) / step) * step)).toFixed(6));
    if (next === v) return;
    setOwn(next);
    onValueChange?.(next);
  };
  const angle = (e: ReactPointerEvent) => {
    const r = dial.current!.getBoundingClientRect();
    return (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI;
  };
  const marks = 28;
  return (
    <div data-slot="knob" className={cn("inline-flex w-min flex-col items-center gap-1 text-center text-fg", disabled && "opacity-55", className)} {...props}>
      <div
        ref={dial}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-labelledby={id}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={v}
        aria-valuetext={format(v)}
        aria-disabled={disabled || undefined}
        className={cn("relative shrink-0 touch-none rounded-full", focusRing, disabled ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing")}
        style={{ width: size, height: size }}
        onPointerDown={(e) => {
          if (disabled || e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { angle: angle(e), raw: v };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const now = angle(e), step = ((now - d.angle + 540) % 360) - 180;
          d.angle = now;
          d.raw = Math.min(max, Math.max(min, d.raw + (step / 270) * (max - min)));
          set(d.raw);
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onKeyDown={(e) => {
          if (disabled) return;
          const big = Math.max(step, (max - min) / 10);
          const to = { ArrowUp: v + step, ArrowRight: v + step, ArrowDown: v - step, ArrowLeft: v - step, PageUp: v + big, PageDown: v - big, Home: min, End: max }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          set(to);
        }}
      >
        <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full">
          {Array.from({ length: marks }, (_, i) => {
            const p = i / (marks - 1), a = ((-225 + p * 270) * Math.PI) / 180;
            return <path key={i} d={`M${(50 + Math.cos(a) * 43).toFixed(2)} ${(50 + Math.sin(a) * 43).toFixed(2)}L${(50 + Math.cos(a) * 48.5).toFixed(2)} ${(50 + Math.sin(a) * 48.5).toFixed(2)}`} strokeWidth="2.6" strokeLinecap="round" className={cn("transition-[stroke] duration-150", p <= t + 0.001 && t > 0 ? "stroke-primary" : "stroke-fg-muted/35")} />;
          })}
        </svg>
        <span aria-hidden="true" className="absolute inset-[13%] rounded-full border-(length:--yay-edge-width) border-edge bg-surface shadow-sticker-lift" />
        <span aria-hidden="true" className="absolute inset-[13%]" style={{ rotate: `${turn}deg` }}><span className="absolute left-1/2 top-[9%] h-[27%] w-[9%] -translate-x-1/2 rounded-full bg-primary" /></span>
      </div>
      <span aria-hidden="true" className="font-display text-xl font-extrabold tabular-nums tracking-[-0.03em]">{format(v)}</span>
      <span id={id} className="text-sm font-semibold text-fg-muted min-w-0 wrap-anywhere">{label}</span>
    </div>
  );
};

/* ---- SplitFlap ------------------------------------------------------------ */

const drum = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-€$%&!?";

const Flap = ({ to, delay }: { to: string; delay: number }) => {
  const [now, setNow] = useState(to);
  const [was, setWas] = useState(to);
  const at = useRef(to);
  useEffect(() => {
    if (at.current === to) return;
    const show = (c: string) => {
      setWas(at.current);
      at.current = c;
      setNow(c);
    };
    const start = drum.indexOf(at.current), end = drum.indexOf(to);
    if (calm() || start < 0 || end < 0) return show(to);
    // like the real thing it only turns forward, but never more than 14 cards, so nobody waits
    let i = start, timer = 0;
    const far = (end - start + drum.length) % drum.length;
    if (far > 14) i = (end - 14 + drum.length) % drum.length;
    const next = () => {
      i = (i + 1) % drum.length;
      show(drum[i]!);
      if (i !== end) timer = window.setTimeout(next, 62);
    };
    timer = window.setTimeout(next, delay);
    return () => clearTimeout(timer);
  }, [to, delay]);
  const half = "absolute inset-x-0 h-1/2 overflow-hidden bg-fg text-canvas";
  const face = "absolute inset-x-0 grid h-[200%] place-items-center leading-none";
  return (
    <span className="relative h-[1.5em] w-[1.02em] shrink-0 [perspective:6em]">
      <span className={cn(half, "top-0 rounded-t-[0.16em]")}><span className={cn(face, "top-0")}>{now}</span></span>
      <span className={cn(half, "bottom-0 rounded-b-[0.16em]")}><span className={cn(face, "bottom-0")}>{now === was ? now : was}</span></span>
      {now !== was ? (
        <Fragment key={now + was}>
          <span className={cn(half, "yay-flap-top top-0 origin-bottom rounded-t-[0.16em]")}><span className={cn(face, "top-0")}>{was}</span></span>
          <span className={cn(half, "yay-flap-bottom bottom-0 origin-top rounded-b-[0.16em]")}><span className={cn(face, "bottom-0")}>{now}</span></span>
        </Fragment>
      ) : null}
      <span className="absolute inset-x-0 top-1/2 h-px bg-canvas/70" />
    </span>
  );
};

export interface SplitFlapProps extends Omit<ComponentProps<"span">, "children"> {
  /** Letters, numbers and simple signs. Shown in capitals. */
  text: string;
  /** How many cards. Shorter texts leave the rest blank. */
  length?: number;
  /** Which side a short text sits on. */
  align?: "start" | "end";
  /** Read changes out loud. Turn it off for clocks and counters. */
  announce?: boolean;
}

/** SplitFlap — the station board. Change the text and the cards flip round to it. */
export const SplitFlap = ({ text, length, align = "start", announce = true, className, ...props }: SplitFlapProps) => {
  const n = length ?? Math.max(1, [...text].length), raw = [...text.toUpperCase()].slice(0, n).join("");
  const cards = [...(align === "end" ? raw.padStart(n) : raw.padEnd(n))];
  return (
    <span data-slot="split-flap" className={cn("inline-flex max-w-full font-display text-4xl font-extrabold uppercase", className)} {...props}>
      <span className="sr-only" aria-live={announce ? "polite" : undefined}>{text}</span>
      <span aria-hidden="true" dir="ltr" className="flex gap-[0.08em]">{cards.map((c, i) => <Flap key={i} to={c} delay={i * 45} />)}</span>
    </span>
  );
};

/* ---- PullCord ------------------------------------------------------------- */

export interface PullCordProps extends Omit<ComponentProps<"button">, "onChange" | "value" | "defaultValue"> {
  /** What it turns on, like "Lamp". */
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Cord length in px. */
  length?: number;
}

/** PullCord — pull it down and let go, like a bathroom light. A click or the space bar does the same. */
export const PullCord = ({ label, checked, defaultChecked = false, onCheckedChange, length = 120, disabled, className, onClick, ...props }: PullCordProps) => {
  const [own, setOwn] = useState(defaultChecked);
  const [pull, setPull] = useState(0);
  const [held, setHeld] = useState(false);
  const start = useRef<number | null>(null);
  const dragged = useRef(false);
  const on = checked ?? own;
  const flip = () => {
    setOwn(!on);
    onCheckedChange?.(!on);
  };
  const drop = () => {
    const far = pull > 34;
    start.current = null;
    setHeld(false);
    setPull(0);
    if (far) flip();
  };
  const moving = held ? "" : "transition-[height,translate] duration-500 ease-pop motion-reduce:transition-none";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      data-slot="pull-cord"
      disabled={disabled}
      className={cn("group relative inline-flex w-14 cursor-grab touch-none flex-col items-center border-0 bg-transparent p-0 text-fg active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-55", focusRing, "rounded-[14px]", className)}
      style={{ height: length + 46 }}
      onPointerDown={(e) => {
        if (disabled || e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = e.clientY;
        dragged.current = false;
        setHeld(true);
      }}
      onPointerMove={(e) => {
        if (start.current === null) return;
        const by = e.clientY - start.current;
        if (Math.abs(by) > 5) dragged.current = true;
        // it gets stiffer the further you pull
        setPull(Math.max(0, 74 * (1 - Math.exp(-Math.max(0, by) / 70))));
      }}
      onPointerUp={drop}
      onPointerCancel={() => { start.current = null; setHeld(false); setPull(0); }}
      onClick={(e) => {
        onClick?.(e);
        if (dragged.current) { dragged.current = false; return; }
        flip();
        if (calm()) return;
        setPull(30);
        setTimeout(() => setPull(0), 130);
      }}
      {...props}
    >
      <span aria-hidden="true" className="h-2 w-7 shrink-0 rounded-b-[8px] bg-fg" />
      <span aria-hidden="true" className={cn("w-[3px] shrink-0 bg-[repeating-linear-gradient(180deg,var(--yay-color-fg)_0_5px,var(--yay-color-fg-muted)_5px_8px)]", moving)} style={{ height: length + pull }} />
      <span aria-hidden="true" className={cn("-mt-px h-9 w-6 shrink-0 rounded-[8px_8px_12px_12px] border-2 border-fg transition-colors duration-300", on ? "bg-primary" : "bg-surface")} />
    </button>
  );
};

/* ---- PrizeWheel ----------------------------------------------------------- */

export interface WheelPrize {
  id: string;
  label: string;
  /** Twice the weight, twice as likely. All slices look the same size, so say so in your rules. */
  weight?: number;
}

export interface PrizeWheelProps extends Omit<ComponentProps<"div">, "onChange"> {
  prizes: WheelPrize[];
  /** Decide on your server which one it is, and return its id. Without this the browser picks. */
  pick?: () => Promise<string> | string;
  onResult?: (prize: WheelPrize) => void;
  /** Turns left. Leave out for as many as they like. */
  spins?: number;
  label?: string;
  spinLabel?: string;
  spinningLabel?: string;
  resultLabel?: (prize: string) => string;
  failedLabel?: string;
}

/** PrizeWheel — spin for a discount, a lunch place, or whose turn it is. The server can decide; the wheel only shows it. */
export const PrizeWheel = ({ prizes, pick, onResult, spins, label = "Prize wheel", spinLabel = "Spin", spinningLabel = "Spinning…", resultLabel = (p) => `It's ${p}`, failedLabel = "The wheel is stuck. Try again.", className, ...props }: PrizeWheelProps) => {
  const [turn, setTurn] = useState(0);
  const [busy, setBusy] = useState(false);
  const [won, setWon] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [used, setUsed] = useState(0);
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const n = prizes.length, slice = 360 / n, R = 146;
  const out = spins !== undefined && used >= spins;
  const at = (deg: number, r: number) => `${(150 + Math.sin((deg * Math.PI) / 180) * r).toFixed(2)} ${(150 - Math.cos((deg * Math.PI) / 180) * r).toFixed(2)}`;

  const spin = async () => {
    if (busy || out || n < 2) return;
    setBusy(true);
    setFailed(false);
    setWon(null);
    try {
      let i: number;
      if (pick) {
        const id = await pick();
        i = prizes.findIndex((p) => p.id === id);
        if (i < 0) throw new Error("unknown prize");
      } else {
        const w = prizes.map((p) => Math.max(0, Math.round((p.weight ?? 1) * 1000)));
        let r = chance(Math.max(1, w.reduce((a, b) => a + b, 0)));
        i = Math.max(0, w.findIndex((x) => (r -= x) < 0));
      }
      if (!live.current) return;
      const quick = calm();
      // land somewhere inside the slice, never on a line
      const inside = (chance(60) - 30) / 100;
      const stop = 360 - (i + inside) * slice;
      setTurn((t) => Math.ceil(t / 360) * 360 + (quick ? 0 : 1800) + stop);
      await wait(quick ? 0 : 4300);
      if (!live.current) return;
      setWon(prizes[i]!.label);
      setUsed((u) => u + 1);
      onResult?.(prizes[i]!);
    } catch {
      if (live.current) setFailed(true);
    } finally {
      if (live.current) setBusy(false);
    }
  };

  return (
    <div role="group" aria-label={label} data-slot="prize-wheel" className={cn("flex w-full max-w-xs flex-col items-center gap-4 text-center text-fg", className)} {...props}>
      <div className="relative w-full pt-3">
        <svg viewBox="0 0 300 300" role="img" aria-label={prizes.map((p) => p.label).join(", ")} className="block w-full drop-shadow-[0_6px_0_rgb(var(--yay-shadow-ink)/0.14)]">
          <circle cx="150" cy="150" r="149" className="fill-fg" />
          <g style={{ rotate: `${turn}deg`, transformOrigin: "150px 150px", transition: busy ? "rotate 4.2s cubic-bezier(0.12, 0.72, 0.08, 1)" : "none" }} className="motion-reduce:!transition-none">
            {prizes.map((p, i) => {
              const a = (i - 0.5) * slice, b = a + slice;
              return (
                <g key={p.id}>
                  <path d={`M150 150L${at(a, R)}A${R} ${R} 0 ${slice > 180 ? 1 : 0} 1 ${at(b, R)}Z`} className="stroke-surface" strokeWidth="3" style={{ fill: `color-mix(in oklab, var(--yay-color-${["primary", "accent", "success"][n % 3 === 1 && i === n - 1 ? 1 : i % 3]}) ${i % 2 ? 24 : 42}%, var(--yay-color-surface))` }} />
                  <g transform={`rotate(${i * slice - 90} 150 150)`}><text x={150 + R - 32} y="150" dy="0.34em" textAnchor="end" className="fill-fg font-display text-[15px] font-bold">{p.label}</text></g>
                </g>
              );
            })}
          </g>
          <circle cx="150" cy="150" r="24" className="fill-surface stroke-fg" strokeWidth="5" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 40 46" className="absolute left-1/2 top-0 w-9 -translate-x-1/2"><path d="M20 43 5 14a16 16 0 1 1 30 0Z" className="fill-accent stroke-fg" strokeWidth="4" strokeLinejoin="round" /></svg>
      </div>
      <p role="status" className="m-0 min-h-7 font-display text-xl font-extrabold">{failed ? failedLabel : won ? resultLabel(won) : ""}</p>
      <Button size="lg" onClick={() => void spin()} disabled={out} aria-disabled={busy || undefined} aria-busy={busy || undefined}>{busy ? spinningLabel : spinLabel}</Button>
    </div>
  );
};

/* ---- PunchCard ------------------------------------------------------------ */

export interface PunchCardProps extends Omit<ComponentProps<"section">, "title"> {
  title: string;
  /** Holes on the card. */
  total: number;
  punched: number;
  /** What a full card gets: "A free coffee". */
  reward: string;
  /** Shows a button when the card is full. */
  onClaim?: () => void;
  claimLabel?: string;
  /** "3 of 10 punched" */
  countLabel?: (punched: number, total: number) => string;
  /** "7 more to go" */
  leftLabel?: (left: number) => string;
}

/** PunchCard — ten coffees and the next one's free. Real holes, so your page shows through. */
export const PunchCard = ({ title, total, punched, reward, onClaim, claimLabel = "Claim it", countLabel = (p, t) => `${p} of ${t} punched`, leftLabel = (n) => `${n} more to go`, className, ...props }: PunchCardProps) => {
  const id = useId();
  const done = Math.max(0, Math.min(total, punched)), full = done >= total;
  const [first] = useState(done);
  const cols = total > 6 ? Math.ceil(total / 2) : total, rows = Math.ceil(total / cols);
  return (
    <section aria-labelledby={`${id}-t`} data-slot="punch-card" data-full={full || undefined} className={cn("w-full max-w-sm drop-shadow-[0_4px_0_rgb(var(--yay-shadow-ink)/0.16)]", className)} {...props}>
      <div className="overflow-hidden rounded-card">
        <div className="flex flex-col gap-1 bg-primary px-6 pb-1 pt-5 text-on-primary">
          <h3 id={`${id}-t`} className="m-0 font-display text-2xl font-extrabold leading-tight tracking-[-0.03em]">{title}</h3>
          <p className="m-0 font-semibold">{reward}</p>
        </div>
        {/* the punched holes are cut out of the colour itself */}
        <svg aria-hidden="true" viewBox={`0 0 ${cols * 40 + 16} ${rows * 40 + 16}`} className="-my-px block w-full">
          <mask id={`${id}-m`}>
            <rect width="100%" height="100%" fill="#fff" />
            {Array.from({ length: total }, (_, i) => (i < done ? <circle key={i} cx={28 + (i % cols) * 40} cy={28 + Math.floor(i / cols) * 40} r="14" fill="#000" className={i >= first ? "yay-punch" : undefined} /> : null))}
          </mask>
          <rect width="100%" height="100%" className="fill-primary" mask={`url(#${id}-m)`} />
          {Array.from({ length: total }, (_, i) => {
            const x = 28 + (i % cols) * 40, y = 28 + Math.floor(i / cols) * 40;
            return i < done ? <circle key={i} cx={x} cy={y} r="14" fill="none" className="stroke-fg/25" strokeWidth="1.5" /> : (
              <g key={i} className="text-on-primary"><circle cx={x} cy={y} r="14" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3.300" />{i === total - 1 ? <path d={`m${x} ${y - 8} 2.400 5 5.500.700-4 3.800 1 5.500-4.900-2.700-4.900 2.700 1-5.500-4-3.800 5.500-.700z`} fill="currentColor" /> : <text x={x} y={y} dy="0.35em" textAnchor="middle" fill="currentColor" className="font-display text-[12px] font-bold">{i + 1}</text>}</g>
            );
          })}
        </svg>
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 bg-primary px-6 pb-5 pt-1 text-on-primary">
          <p role="status" className="m-0 font-semibold tabular-nums">{countLabel(done, total)}{full ? null : <span className="font-normal">. {leftLabel(total - done)}</span>}</p>
          {full && onClaim ? <Button variant="paper" onClick={onClaim}>{claimLabel}</Button> : null}
        </div>
      </div>
    </section>
  );
};

/* ---- Polaroid ------------------------------------------------------------- */

export interface PolaroidProps extends ComponentProps<"figure"> {
  /** Written on the white edge. */
  caption?: string;
  /** Seconds until the picture is all there. */
  seconds?: number;
  /** Adds a button that hurries it along. */
  shakeLabel?: string | null;
  onDeveloped?: () => void;
}

/** Polaroid — a picture that develops in front of you. Shake it if you can't wait. Put an image, or anything, inside. */
export const Polaroid = ({ caption, seconds = 6, shakeLabel = "Shake it", onDeveloped, className, children, ...props }: PolaroidProps) => {
  const ref = useRef<HTMLElement>(null);
  const film = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [ready, setReady] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (calm()) { setSeen(true); setReady(true); return; }
    if (typeof IntersectionObserver === "undefined") return setSeen(true);
    const eye = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setSeen(true); eye.disconnect(); } }, { threshold: 0.4 });
    if (ref.current) eye.observe(ref.current);
    return () => eye.disconnect();
  }, []);
  const shake = () => {
    card.current?.animate?.({ rotate: ["0deg", "-5deg", "4deg", "-3deg", "2deg", "0deg"], translate: ["0 0", "-6px 0", "6px 0", "-4px 0", "3px 0", "0 0"] }, { duration: 520, easing: "ease-in-out" });
    for (const a of film.current?.getAnimations?.({ subtree: true }) ?? []) a.currentTime = Number(a.currentTime ?? 0) + (seconds * 1000) / 3;
  };
  const finish = () => {
    if (ready) return;
    setReady(true);
    onDeveloped?.();
  };
  return (
    <figure ref={ref} data-slot="polaroid" data-ready={ready || undefined} className={cn("m-0 inline-flex w-full max-w-xs flex-col items-center gap-4 text-fg", className)} {...props}>
      <div ref={card} className="w-full rounded-[6px] bg-[#fbfaf6] p-4 pb-0 text-[#1c1b1a] shadow-sticker-lift ring-1 ring-[#1c1b1a]/10">
        <div ref={film} className="relative aspect-square overflow-hidden bg-[#1f2523]" onAnimationEnd={(e) => e.animationName === "yay-develop" && finish()}>
          <div className={cn("size-full [&>*]:size-full [&>img]:object-cover", !ready && "yay-develop")} style={{ animationDuration: `${seconds}s`, animationPlayState: seen ? "running" : "paused" }}>{children}</div>
          {ready ? null : <span aria-hidden="true" className="yay-emulsion pointer-events-none absolute inset-0" style={{ animationDuration: `${seconds}s`, animationPlayState: seen ? "running" : "paused" }} />}
        </div>
        <div className="grid min-h-16 place-items-center px-2 py-3 text-center font-display text-lg font-bold leading-tight">{caption ? <figcaption>{caption}</figcaption> : null}</div>
      </div>
      {/* it keeps its place when it's done, so nothing jumps */}
      {shakeLabel ? <Button size="sm" variant="paper" disabled={ready} onClick={shake}>{shakeLabel}</Button> : null}
    </figure>
  );
};

/* ---- Dice ----------------------------------------------------------------- */

const pips: Record<number, number[]> = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
/** Which way to turn the cube so this number faces you. */
const facing: Record<number, [x: number, y: number]> = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
const sides: Record<number, string> = { 1: "", 2: "rotateY(90deg) ", 3: "rotateX(90deg) ", 4: "rotateX(-90deg) ", 5: "rotateY(-90deg) ", 6: "rotateY(180deg) " };

export interface DiceProps extends Omit<ComponentProps<"div">, "onChange" | "defaultValue"> {
  /** How many dice, 1 to 6. */
  count?: number;
  defaultValue?: number[];
  onRoll?: (values: number[]) => void;
  rollLabel?: string;
  /** Read out and shown after a roll. */
  resultLabel?: (values: number[], sum: number) => string;
  /** One die, in px. */
  size?: number;
}

/** Dice — real cubes that tumble and land. Fair, too. */
export const Dice = ({ count = 2, defaultValue, onRoll, rollLabel = "Roll", resultLabel = (v, sum) => (v.length > 1 ? `${v.join(" and ")} makes ${sum}` : `You rolled ${sum}`), size = 72, className, ...props }: DiceProps) => {
  const n = Math.max(1, Math.min(6, count));
  const [roll, setRoll] = useState<{ values: number[]; turns: number }>(() => ({ values: Array.from({ length: n }, (_, i) => defaultValue?.[i] ?? (i % 6) + 1), turns: 0 }));
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState("");
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const values = Array.from({ length: n }, (_, i) => roll.values[i] ?? 1);
  const go = () => {
    if (busy) return;
    const next = values.map(() => chance(6) + 1);
    setRoll({ values: next, turns: roll.turns + 1 });
    setBusy(true);
    setSaid("");
    timer.current = window.setTimeout(() => {
      setBusy(false);
      setSaid(resultLabel(next, next.reduce((a, b) => a + b, 0)));
      onRoll?.(next);
    }, calm() ? 0 : 1000 + n * 70);
  };
  return (
    <div data-slot="dice" className={cn("flex flex-col items-center gap-3 text-fg", className)} {...props}>
      <div aria-hidden="true" className="flex flex-wrap justify-center" style={{ gap: size * 0.45, padding: size * 0.25 }}>
        {values.map((v, i) => {
          const [x, y] = facing[v]!, spin = roll.turns * 360, way = i % 2 ? -1 : 1;
          return (
            <span key={i} className="block" style={{ width: size, height: size }}>
              <span className={cn("block size-full [perspective:600px]", busy && "yay-toss")} style={{ animationDelay: `${i * 70}ms` }}>
                <Cube x={x + spin * 2} y={y + spin * way} size={size} delay={i * 70} />
              </span>
            </span>
          );
        })}
      </div>
      <p role="status" className="m-0 min-h-7 font-display text-xl font-extrabold">{said}</p>
      <Button onClick={go} aria-disabled={busy || undefined}>{rollLabel}</Button>
    </div>
  );
};

const Cube = ({ x, y, size, delay }: { x: number; y: number; size: number; delay: number }) => (
  <span className="yay-cube relative block size-full [transform-style:preserve-3d]" style={{ transform: `rotateX(-14deg) rotateY(16deg) rotateX(${x}deg) rotateY(${y}deg)`, transitionDelay: `${delay}ms` }}>
    {[1, 2, 3, 4, 5, 6].map((f) => (
      <span key={f} className="absolute inset-0 grid grid-cols-3 grid-rows-3 rounded-[18%] border-2 border-fg/20 bg-surface [backface-visibility:hidden]" style={{ padding: size * 0.13, transform: `${sides[f]}translateZ(${size / 2}px)` }}>
        {Array.from({ length: 9 }, (_, i) => <span key={i} className="grid place-items-center">{pips[f]!.includes(i) ? <span className={cn("rounded-full", f === 1 ? "bg-accent" : "bg-fg")} style={{ width: size * (f === 1 ? 0.24 : 0.16), height: size * (f === 1 ? 0.24 : 0.16) }} /> : null}</span>)}
      </span>
    ))}
  </span>
);

/* ---- MagnetWords ---------------------------------------------------------- */

export interface MagnetWordsProps extends Omit<ComponentProps<"div">, "onChange"> {
  words: string[];
  /** The poem so far, line by line, whenever it changes. */
  onPoemChange?: (lines: string[]) => void;
  label?: string;
  help?: string;
  emptyLabel?: string;
  clearLabel?: string;
}

type Spot = { x: number; y: number } | null;

/** MagnetWords — fridge poetry. Drag words up, or press Enter on one to add it to the line. */
export const MagnetWords = ({ words, onPoemChange, label = "Fridge door", help = "Drag words onto the door, or press one to add it. Arrow keys nudge it.", emptyLabel = "Nothing on the door yet", clearLabel = "Take them all down", className, ...props }: MagnetWordsProps) => {
  const door = useRef<HTMLDivElement>(null);
  const [spots, setSpots] = useState<Spot[]>(() => words.map(() => null));
  const [held, setHeld] = useState<number | null>(null);
  const drag = useRef<{ i: number; dx: number; dy: number; x: number; y: number; moved: boolean } | null>(null);
  const skip = useRef(false);
  const id = useId();
  const chips = () => [...(door.current?.parentElement?.querySelectorAll<HTMLElement>("[data-word]") ?? [])];
  const sizeOf = (i: number) => { const r = chips().find((c) => c.dataset.word === String(i))?.getBoundingClientRect(); return { w: r?.width || words[i]!.length * 10 + 24, h: r?.height || 40 }; };
  const linesOf = (all: Spot[]) => {
    const up = all.flatMap((s, i) => (s ? [{ ...s, i }] : [])).sort((a, b) => a.y - b.y), rows: (typeof up)[] = [];
    for (const w of up) {
      const row = rows[rows.length - 1];
      if (row && w.y - row[0]!.y < 26) row.push(w); else rows.push([w]);
    }
    return rows.map((r) => r.sort((a, b) => a.x - b.x).map((w) => words[w.i]).join(" "));
  };
  const lines = linesOf(spots);
  const set = (next: Spot[]) => {
    setSpots(next);
    onPoemChange?.(linesOf(next));
  };
  const keep = (i: number, x: number, y: number) => {
    const box = door.current!, { w, h } = sizeOf(i);
    return { x: Math.max(6, Math.min((box.clientWidth || 480) - w - 6, x)), y: Math.max(6, Math.min((box.clientHeight || 280) - h - 6, y)) };
  };
  const place = (i: number, s: Spot) => set(spots.map((o, k) => (k === i ? s : o)));
  /** The next free place after the last word, on a new line when the door ends. */
  const next = (i: number) => {
    const up = spots.flatMap((s, k) => (s && k !== i ? [{ ...s, k }] : []));
    if (!up.length) return keep(i, 20, 24);
    const last = up.reduce((a, b) => (b.y - a.y > 26 || (Math.abs(b.y - a.y) <= 26 && b.x > a.x) ? b : a));
    const x = last.x + sizeOf(last.k).w + 8;
    return x + sizeOf(i).w + 6 > (door.current!.clientWidth || 480) ? keep(i, 20, last.y + 52) : keep(i, x, last.y);
  };
  const word = (i: number) => {
    const s = spots[i];
    return (
      <button
        key={i}
        type="button"
        data-word={i}
        aria-pressed={Boolean(s)}
        aria-describedby={`${id}-h`}
        className={cn("touch-none select-none rounded-[5px] border-0 bg-[#fffdf7] px-3 py-2 font-body text-base font-semibold leading-tight text-[#1c1b1a] shadow-[0_0_0_1px_rgb(var(--yay-shadow-ink)/0.12),0_2px_0_rgb(var(--yay-shadow-ink)/0.25)] min-w-0 wrap-anywhere", focusRing, "focus-visible:outline-offset-2", held === i ? "z-10 cursor-grabbing shadow-sticker-lift" : "cursor-grab", s && "absolute")}
        style={{ rotate: `${((i * 37) % 7) - 3}deg`, ...(s ? { left: s.x, top: s.y } : null) }}
        onPointerDown={(e) => {
          if (e.button) return;
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { i, dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.i !== i) return;
          if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 6) return;
          d.moved = true;
          setHeld(i);
          e.currentTarget.style.translate = `${e.clientX - d.x}px ${e.clientY - d.y}px`;
        }}
        onPointerUp={(e) => {
          const d = drag.current, el = e.currentTarget;
          drag.current = null;
          setHeld(null);
          el.style.translate = "";
          if (!d?.moved) return;
          skip.current = true;
          const box = door.current!.getBoundingClientRect();
          place(i, e.clientY > box.bottom ? null : keep(i, e.clientX - box.left - d.dx, e.clientY - box.top - d.dy));
        }}
        onPointerCancel={(e) => { drag.current = null; setHeld(null); e.currentTarget.style.translate = ""; }}
        onClick={() => {
          if (skip.current) { skip.current = false; return; }
          place(i, s ? null : next(i));
        }}
        onKeyDown={(e) => {
          const by = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
          if (!by || !s) return;
          e.preventDefault();
          place(i, keep(i, s.x + by[0]!, s.y + by[1]!));
        }}
      >
        {words[i]}
      </button>
    );
  };
  // one list, so a word keeps focus when it moves between the tray and the door
  return (
    <div role="group" aria-label={label} data-slot="magnet-words" className={cn("relative flex w-full max-w-2xl flex-col gap-4 text-fg", className)} {...props}>
      <div ref={door} className="h-72 rounded-card border-(length:--yay-edge-width) border-edge bg-[linear-gradient(100deg,color-mix(in_oklab,var(--yay-color-success)_26%,var(--yay-color-surface)),color-mix(in_oklab,var(--yay-color-success)_40%,var(--yay-color-surface)))] shadow-sticker" />
      <div className="flex flex-wrap items-start gap-2.5">{words.map((_, i) => word(i))}</div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p id={`${id}-h`} className="m-0 max-w-[60ch] text-sm text-fg-muted">{help}</p>
        {lines.length ? <Button size="sm" variant="ghost" onClick={() => { set(words.map(() => null)); chips()[0]?.focus(); }}>{clearLabel}</Button> : null}
      </div>
      <p role="status" className="sr-only">{lines.length ? lines.join(". ") : emptyLabel}</p>
    </div>
  );
};
