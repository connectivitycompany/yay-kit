"use client";

import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { calm, chance, focusRing } from "../lib/play";
import { Button } from "./button";
import { isCalm } from "./motion/hooks";

/* Pictures to pick up and look at, and a few things to play with while they dry. */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const steps: Record<string, readonly [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const fill = "[&>*]:block [&>*]:size-full [&>*]:object-cover";

export interface DarkroomPicture {
  id: string;
  /** An <img> or an <svg> that fills its box. */
  picture: ReactNode;
  label: string;
}

/* ---- Loupe ---------------------------------------------------------------- */

export interface LoupeProps extends Omit<ComponentProps<"div">, "children"> {
  /** An <img> or an <svg> that fills its box. It's drawn twice, so keep it plain. */
  picture: ReactNode;
  /** How much bigger. */
  zoom?: number;
  /** The glass, in pixels across. It shrinks on small pictures. */
  size?: number;
  label?: string;
}

/** Loupe — a magnifying glass lying on your picture. Slide it to the part you want to see. */
export const Loupe = ({ picture, zoom = 2.5, size = 150, label = "Magnifying glass. Move it with the arrow keys.", className, ...props }: LoupeProps) => {
  const box = useRef<HTMLDivElement>(null), grip = useRef({ x: 0, y: 0 });
  const [at, setAt] = useState({ x: 0.75, y: 0.55 });
  const [held, setHeld] = useState(false);
  const wide = `min(${size}px, 44cqw)`;
  const point = (e: ReactPointerEvent) => { const r = box.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / (r.width || 1), y: (e.clientY - r.top) / (r.height || 1) }; };
  const put = (x: number, y: number) => setAt({ x: clamp(x, 0, 1), y: clamp(y, 0, 1) });
  return (
    <div ref={box} data-slot="loupe" className={cn("relative isolate aspect-[3/2] w-full max-w-xl overflow-hidden rounded-card [container-type:size]", className)} {...props}>
      <div className={cn("size-full", fill)}>{picture}</div>
      <button
        type="button" aria-label={label}
        className={cn("absolute -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full shadow-[0_0_0_7px_#2b2523,0_0_0_9px_#6d625c,0_14px_26px_6px_rgb(0_0_0/0.35)] active:cursor-grabbing", focusRing, "focus-visible:outline-offset-12", !held && "transition-[left,top] duration-150 ease-out motion-reduce:transition-none")}
        style={{ width: wide, height: wide, left: `${at.x * 100}%`, top: `${at.y * 100}%` }}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); const p = point(e); grip.current = { x: at.x - p.x, y: at.y - p.y }; setHeld(true); }}
        onPointerMove={(e) => { if (!held) return; const p = point(e); put(p.x + grip.current.x, p.y + grip.current.y); }}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onKeyDown={(e) => { const d = steps[e.key]; if (!d) return; e.preventDefault(); const s = e.shiftKey ? 0.15 : 0.04; put(at.x + d[0] * s, at.y + d[1] * s); }}
      >
        <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full bg-surface">
          <span className={cn("absolute block", fill)} style={{ width: `calc(100cqw * ${zoom})`, height: `calc(100cqh * ${zoom})`, left: `calc(${wide} / 2 - 100cqw * ${zoom * at.x})`, top: `calc(${wide} / 2 - 100cqh * ${zoom * at.y})` }}>{picture}</span>
          <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_24%,rgb(255_255_255/0.5),transparent_32%)] shadow-[inset_0_0_18px_rgb(0_0_0/0.45)]" />
        </span>
      </button>
    </div>
  );
};

/* ---- ContactSheet --------------------------------------------------------- */

export interface ContactSheetProps extends Omit<ComponentProps<"fieldset">, "defaultValue" | "onChange"> {
  pictures: DarkroomPicture[];
  /** The ids that are circled. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (ids: string[]) => void;
  /** Stop after this many. */
  max?: number;
  /** What you're choosing. */
  label: ReactNode;
  countLabel?: (n: number, max?: number) => string;
}

/** ContactSheet — a sheet of small prints. Circle the ones you want in red pencil. */
export const ContactSheet = ({ pictures, value, defaultValue = [], onValueChange, max, label, countLabel = (n, most) => (most ? `${n} of ${most} picked` : `${n} picked`), className, ...props }: ContactSheetProps) => {
  const [own, setOwn] = useState(defaultValue);
  const picked = value ?? own, full = max !== undefined && picked.length >= max;
  const flip = (id: string) => {
    const on = picked.includes(id);
    if (!on && full) return;
    const next = on ? picked.filter((p) => p !== id) : [...picked, id];
    if (value === undefined) setOwn(next);
    onValueChange?.(next);
  };
  return (
    <fieldset data-slot="contact-sheet" className={cn("m-0 w-full min-w-0 max-w-xl rounded-card border-0 bg-[#171413] p-4 text-[#f6efe4] shadow-sticker sm:p-5", className)} {...props}>
      <legend className="float-start mb-3 p-0 font-display text-lg font-bold">{label}</legend>
      <span role="status" className="float-end text-base tabular-nums text-[#cdbfae] min-w-0 wrap-anywhere">{countLabel(picked.length, max)}</span>
      <div className="clear-both grid grid-cols-2 gap-x-2 gap-y-3 sm:grid-cols-3">
        {pictures.map(({ id, picture, label: name }, i) => {
          const on = picked.includes(id), off = !on && full;
          return (
            <label key={id} className={cn("relative block rounded-[6px] outline-offset-3 transition-opacity duration-300 has-focus-visible:outline-3 has-focus-visible:outline-dashed has-focus-visible:outline-[#f6efe4]", off ? "cursor-not-allowed opacity-45" : "cursor-pointer")}>
              <input type="checkbox" className="sr-only" checked={on} disabled={off} onChange={() => flip(id)} aria-label={name} />
              <span aria-hidden="true" className="flex justify-between px-1 pb-1 font-mono text-[0.75rem] text-[#e8a33d]"><span>{i + 1}</span><span>▸ {i + 1}A</span></span>
              <span aria-hidden="true" className={cn("block aspect-[3/2] overflow-hidden rounded-[3px]", fill)}>{picture}</span>
              <svg aria-hidden="true" viewBox="0 0 150 110" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-1 bottom-[-6%] top-3 h-[calc(100%-0.4rem)] w-[calc(100%+0.5rem)] overflow-visible">
                <path d="M118 12C84 0 30 6 13 38C-2 68 26 101 74 103C118 105 147 82 142 49C138 22 102 7 60 11" pathLength={1} fill="none" stroke="#f0452f" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={on ? 0 : 1} className={cn("transition-[stroke-dashoffset,opacity] duration-500 ease-out motion-reduce:transition-none", !on && "opacity-0")} />
              </svg>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
};

/* ---- LightTable ----------------------------------------------------------- */

export interface LightTableProps extends Omit<ComponentProps<"div">, "children"> {
  /** Up to about eight. */
  pictures: DarkroomPicture[];
  defaultOn?: boolean;
  labels?: { name?: string; light?: string; slide?: (label: string) => string; tidy?: string };
}

/** LightTable — slides scattered on a lit table. Push them about; the light can go off. */
export const LightTable = ({ pictures, defaultOn = true, labels, className, ...props }: LightTableProps) => {
  const l = { name: "Light table", light: "Light", slide: (s: string) => `${s}. Move it with the arrow keys.`, tidy: "Tidy up", ...labels };
  const table = useRef<HTMLDivElement>(null), grip = useRef({ x: 0, y: 0 });
  const across = Math.min(4, Math.max(2, Math.ceil(Math.sqrt(pictures.length * 1.5)))), rows = Math.ceil(pictures.length / across);
  const neat = pictures.map((_, i) => ({ x: ((i % across) + 0.5) / across, y: (Math.floor(i / across) + 0.5) / rows, r: 0 }));
  const [spots, setSpots] = useState(() => neat.map((s, i) => ({ x: s.x + (((i * 37) % 11) - 5) / 130, y: s.y + (((i * 53) % 11) - 5) / 95, r: ((i * 29) % 17) - 8 })));
  const [order, setOrder] = useState(() => pictures.map((_, i) => i));
  const [held, setHeld] = useState(-1);
  const [on, setOn] = useState(defaultOn);
  const move = (i: number, x: number, y: number) => setSpots((all) => all.map((s, k) => (k === i ? { ...s, x: clamp(x, 0.1, 0.9), y: clamp(y, 0.13, 0.87) } : s)));
  const lift = (i: number) => setOrder((o) => [...o.filter((k) => k !== i), i]);
  const point = (e: ReactPointerEvent) => { const r = table.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / (r.width || 1), y: (e.clientY - r.top) / (r.height || 1) }; };
  return (
    <div role="group" aria-label={l.name} data-slot="light-table" className={cn("w-full max-w-2xl rounded-card bg-[#c9c5bd] p-3 text-[#241f1c] shadow-sticker", className)} {...props}>
      <div ref={table} className={cn("relative aspect-[4/3] overflow-hidden rounded-[12px] transition-[background-color,box-shadow] duration-500 motion-reduce:transition-none sm:aspect-[16/9]", on ? "bg-[#fffef8] shadow-[inset_0_0_40px_rgb(255_240_200/0.9)]" : "bg-[#8d8b86] shadow-[inset_0_0_30px_rgb(0_0_0/0.35)]")}>
        {pictures.map(({ id, picture, label }, i) => {
          const s = spots[i] ?? neat[i]!;
          return (
            <button key={id} type="button" aria-label={l.slide(label)}
              className={cn("absolute w-[26%] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-[6px] bg-[#fbf7ee] p-[2.4%] shadow-[0_2px_5px_rgb(0_0_0/0.3)] active:cursor-grabbing sm:w-[19%] sm:p-[1.8%]", focusRing, "focus-visible:outline-[#241f1c]", held === i ? "shadow-[0_12px_20px_rgb(0_0_0/0.35)]" : "transition-[left,top,rotate,box-shadow] duration-300 ease-out motion-reduce:transition-none")}
              style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, rotate: `${s.r}deg`, zIndex: order.indexOf(i) + 1 }}
              onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); const p = point(e); grip.current = { x: s.x - p.x, y: s.y - p.y }; lift(i); setHeld(i); }}
              onPointerMove={(e) => { if (held !== i) return; const p = point(e); move(i, p.x + grip.current.x, p.y + grip.current.y); }}
              onPointerUp={() => setHeld(-1)}
              onPointerCancel={() => setHeld(-1)}
              onKeyDown={(e) => { const d = steps[e.key]; if (!d) return; e.preventDefault(); lift(i); move(i, s.x + d[0] * 0.05, s.y + d[1] * 0.07); }}
            >
              <span aria-hidden="true" className={cn("block aspect-[3/2] overflow-hidden rounded-[2px] transition-[filter] duration-500 motion-reduce:transition-none", fill)} style={{ filter: on ? "saturate(1.25) brightness(1.06)" : "saturate(0.35) brightness(0.45)" }}>{picture}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <button type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)} className={cn("flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] px-2 font-display text-lg font-bold min-w-0 wrap-anywhere", focusRing, "focus-visible:outline-[#241f1c]")}>
          <span aria-hidden="true" className="relative h-8 w-5 rounded-[5px] bg-[#241f1c] p-0.5"><span className={cn("absolute inset-x-0.5 h-3.5 rounded-[3px] transition-[top,background-color] duration-300 motion-reduce:transition-none", on ? "top-0.5 bg-[#ffd34d]" : "top-4 bg-[#8d8b86]")} /></span>{l.light}
        </button>
        <Button variant="paper" onClick={() => setSpots(neat)}>{l.tidy}</Button>
      </div>
    </div>
  );
};

/* ---- PhotoMobile ---------------------------------------------------------- */

export interface PhotoMobileProps extends Omit<ComponentProps<"div">, "children"> {
  /** Three to eight hang best. */
  pictures: DarkroomPicture[];
  label?: string;
  onFront?: (id: string) => void;
}

/** PhotoMobile — pictures on strings, turning over the cot. Give it a push, or press one to bring it round. */
export const PhotoMobile = ({ pictures, label = "Hanging pictures", onFront, className, ...props }: PhotoMobileProps) => {
  const n = pictures.length, step = (Math.PI * 2) / Math.max(1, n);
  const [turn, setTurn] = useState(0);
  const live = useRef(0), frame = useRef(0), drag = useRef<{ x: number; last: number; speed: number; far: number } | null>(null), pushed = useRef(false);
  const show = (t: number) => { live.current = t; setTurn(t); };
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const settle = (to: number, el: Element) => {
    cancelAnimationFrame(frame.current);
    const front = ((Math.round(-to / step) % n) + n) % n, done = () => { show(to); const p = pictures[front]; if (p) onFront?.(p.id); };
    if (isCalm(el) || calm()) return done();
    const from = live.current, t0 = performance.now(), ms = clamp(Math.abs(to - from) * 900, 350, 2600);
    const go = (now: number) => { const p = Math.min(1, (now - t0) / ms); if (p >= 1) return done(); show(from + (to - from) * (1 - (1 - p) ** 3)); frame.current = requestAnimationFrame(go); };
    frame.current = requestAnimationFrame(go);
  };
  const bring = (i: number, el: Element) => { const goal = -i * step, round = Math.PI * 2; settle(goal + Math.round((live.current - goal) / round) * round, el); };
  return (
    <div
      role="group" aria-label={label} data-slot="photo-mobile"
      className={cn("relative aspect-[4/3] w-full max-w-md cursor-grab touch-pan-y select-none text-fg active:cursor-grabbing", className)}
      onPointerDown={(e) => { if (e.button) return; cancelAnimationFrame(frame.current); pushed.current = false; drag.current = { x: e.clientX, last: e.timeStamp, speed: 0, far: 0 }; }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const by = (e.clientX - d.x) / 130, dt = Math.max(1, e.timeStamp - d.last);
        d.far += Math.abs(e.clientX - d.x);
        if (d.far > 6 && !pushed.current) { pushed.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); }
        d.speed = by / dt; d.x = e.clientX; d.last = e.timeStamp;
        show(live.current - by);
      }}
      onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && pushed.current) settle(Math.round((live.current - clamp(d.speed * 420, -9, 9)) / step) * step, e.currentTarget); }}
      onPointerCancel={(e) => { if (drag.current) { drag.current = null; settle(Math.round(live.current / step) * step, e.currentTarget); } }}
      {...props}
    >
      <svg aria-hidden="true" viewBox="0 0 400 320" preserveAspectRatio="none" className="absolute inset-0 size-full"><path d="M200 0v34" className="stroke-fg" strokeWidth="2" vectorEffect="non-scaling-stroke" /><ellipse cx="200" cy="42" rx="140" ry="15" fill="none" stroke="#a8743c" strokeWidth="7" vectorEffect="non-scaling-stroke" /><path d="M60 42L200 30L340 42" fill="none" className="stroke-fg" strokeWidth="1.500" vectorEffect="non-scaling-stroke" /></svg>
      {pictures.map(({ id, picture, label: name }, i) => {
        const a = i * step + turn, x = Math.sin(a), z = Math.cos(a), big = 0.72 + 0.28 * ((z + 1) / 2);
        return (
          <div key={id} className="pointer-events-none absolute w-[34%] origin-top" style={{ left: `${(50 + x * 35).toFixed(3)}%`, top: `${(13.1 + z * 4.7).toFixed(3)}%`, transform: `translateX(-50%) scale(${big.toFixed(4)})`, zIndex: Math.round(z * 50) + 60, filter: `brightness(${(0.72 + 0.28 * ((z + 1) / 2)).toFixed(3)})` }}>
            <span aria-hidden="true" className="mx-auto block w-px bg-fg" style={{ height: `${2 + ((i * 5) % 3) * 1.1}rem` }} />
            <button type="button" aria-label={name} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) bring(i, e.currentTarget); }} onClick={(e) => { if (!pushed.current) bring(i, e.currentTarget); }} className={cn("pointer-events-auto block w-full cursor-[inherit] rounded-[6px] bg-[#fffdf6] p-[5%] shadow-[0_8px_16px_rgb(0_0_0/0.22)]", focusRing)}>
              <span aria-hidden="true" className={cn("block aspect-square overflow-hidden rounded-[2px]", fill)}>{picture}</span>
            </button>
          </div>
        );
      })}
    </div>
  );
};

/* ---- PhotoCube ------------------------------------------------------------ */

export interface PhotoCubeProps extends Omit<ComponentProps<"div">, "children"> {
  /** Four pictures, one for each side. */
  pictures: DarkroomPicture[];
  /** Pixels along an edge. */
  size?: number;
  labels?: { name?: string; back?: string; on?: string };
  onSideChange?: (index: number) => void;
}

/** PhotoCube — the acrylic cube from your aunt's desk, with a picture on each side. */
export const PhotoCube = ({ pictures, size = 220, labels, onSideChange, className, ...props }: PhotoCubeProps) => {
  const l = { name: "Photo cube", back: "Turn back", on: "Turn on", ...labels };
  const sides = pictures.slice(0, 4), side = (q: number) => ((q % 4) + 4) % 4;
  const [q, setQ] = useState(0);
  const [pull, setPull] = useState<number | null>(null);
  const from = useRef(0);
  const to = (next: number) => { setQ(next); if (side(next) !== side(q)) onSideChange?.(side(next)); };
  const drop = () => { if (pull === null) return; setPull(null); to(q - Math.round(pull / 90)); };
  const face = "absolute inset-0 overflow-hidden rounded-[8px] border-4 border-[#ffffff] bg-[#fffdf6]";
  return (
    <div role="group" aria-label={l.name} data-slot="photo-cube" className={cn("flex w-full flex-col items-center gap-5 text-fg", className)} {...props}>
      <div className="max-w-full cursor-grab touch-pan-y select-none px-8 pb-10 pt-8 active:cursor-grabbing" style={{ perspective: size * 4.5 }}
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); from.current = e.clientX; setPull(0); }}
        onPointerMove={(e) => { if (pull !== null) setPull(clamp((e.clientX - from.current) * 0.6, -180, 180)); }}
        onPointerUp={drop} onPointerCancel={drop}>
        <div className={cn("relative [transform-style:preserve-3d]", pull === null && "transition-transform duration-700 ease-settle motion-reduce:transition-none")} style={{ width: size, height: size, transform: `translateZ(${-size / 2}px) rotateX(-14deg) rotateY(${-q * 90 + (pull ?? 0) - 18}deg)` }}>
          {sides.map((p, i) => (
            <div key={p.id} aria-hidden="true" className={cn(face, "[backface-visibility:hidden]", fill)} style={{ transform: `rotateY(${i * 90}deg) translateZ(${size / 2}px)` }}>{p.picture}</div>
          ))}
          <div aria-hidden="true" className={cn(face, "bg-[linear-gradient(135deg,#ffffff,#dfe6e8)]")} style={{ transform: `rotateX(90deg) translateZ(${size / 2}px)` }} />
          <div aria-hidden="true" className="absolute inset-0 rounded-[8px] bg-[rgb(0_0_0/0.28)] blur-lg" style={{ transform: `rotateX(-90deg) translateZ(${size / 2 + 6}px)` }} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="paper" aria-label={l.back} onClick={() => to(q - 1)}><span aria-hidden="true">←</span></Button>
        <span role="status" className="min-w-32 text-center font-display text-lg font-bold min-w-0 wrap-anywhere">{sides[side(q)]?.label}</span>
        <Button variant="paper" aria-label={l.on} onClick={() => to(q + 1)}><span aria-hidden="true">→</span></Button>
      </div>
    </div>
  );
};

/* ---- BrokenPane ----------------------------------------------------------- */

export interface BrokenPaneProps extends ComponentProps<"div"> {
  /** Knocks before it goes. */
  knocks?: number;
  label?: string;
  /** Painted on the glass. */
  sign?: ReactNode;
  onBreak?: () => void;
}
type Hit = { x: number; y: number; rays: { a: number; bend: number; far: number }[] };

/** BrokenPane — glass in front of your content. Knock on it a few times. */
export const BrokenPane = ({ knocks = 3, label = "Knock on the glass", sign, onBreak, children, className, ...props }: BrokenPaneProps) => {
  const [hits, setHits] = useState<Hit[]>([]);
  const [broken, setBroken] = useState(false);
  const pane = useRef<HTMLButtonElement>(null), shards = useRef<HTMLDivElement>(null), inside = useRef<HTMLDivElement>(null), keyed = useRef(false);
  const knock = (x: number, y: number) => {
    const n = 11, rays = Array.from({ length: n }, (_, i) => ({ a: ((i + (chance(70) - 35) / 100) / n) * Math.PI * 2, bend: (chance(60) - 30) / 100, far: 22 + chance(26) }));
    const next = [...hits, { x, y, rays }];
    setHits(next);
    if (next.length >= knocks) { setBroken(true); onBreak?.(); }
  };
  useEffect(() => {
    if (!broken) return;
    if (keyed.current) inside.current?.focus();
    const all = [...(shards.current?.children ?? [])] as HTMLElement[];
    if (!all[0]?.animate || isCalm(shards.current)) { all.forEach((s) => { s.style.display = "none"; }); return; }
    all.forEach((s, i) => {
      s.animate([{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: `${((i * 37) % 50) - 25}px 130%`, rotate: `${((i * 53) % 80) - 40}deg`, opacity: 1, offset: 0.9 }, { translate: "0 140%", opacity: 0 }], { duration: 700 + ((i * 71) % 380), delay: (i * 23) % 130, easing: "cubic-bezier(.5,0,.9,.5)", fill: "forwards" }).onfinish = () => { s.style.display = "none"; };
    });
  }, [broken]);
  const last = hits.at(-1), edge = (h: Hit, a: number) => `${(h.x + Math.cos(a) * 160).toFixed(2)}% ${(h.y + Math.sin(a) * 160).toFixed(2)}%`;
  const glass = "bg-[linear-gradient(115deg,rgb(214_234_240/0.93),rgb(180_212_222/0.9)_45%,rgb(226_242_246/0.95)_52%,rgb(176_208_220/0.92))]";
  return (
    <div data-slot="broken-pane" className={cn("relative isolate overflow-hidden rounded-card text-fg", className)} {...props}>
      <div ref={inside} tabIndex={-1} inert={!broken} className="size-full outline-none">{children}</div>
      {broken && last ? (
        <div ref={shards} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {last.rays.map((r, i) => { const b = last.rays[(i + 1) % last.rays.length]!.a + (i === last.rays.length - 1 ? Math.PI * 2 : 0); return <div key={i} className={cn("absolute inset-0", glass)} style={{ clipPath: `polygon(${last.x}% ${last.y}%, ${edge(last, r.a)}, ${edge(last, (r.a + b) / 2)}, ${edge(last, b)})`, transformOrigin: `${last.x}% ${last.y}%` }} />; })}
        </div>
      ) : (
        <button ref={pane} type="button" aria-label={label} className={cn("absolute inset-0 cursor-pointer backdrop-blur-md", glass, focusRing, "rounded-card focus-visible:-outline-offset-8 focus-visible:outline-[#14313c]")}
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(), byKey = e.detail === 0 || !r.width; keyed.current = byKey; knock(byKey ? 25 + chance(50) : ((e.clientX - r.left) / r.width) * 100, byKey ? 25 + chance(50) : ((e.clientY - r.top) / r.height) * 100); }}>
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center text-[#14313c]">{sign}</span>
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" fill="none" strokeLinecap="round">
            {hits.map((h, k) => {
              const at = (r: Hit["rays"][number], t: number) => `${(h.x + Math.cos(r.a + r.bend * t) * r.far * t).toFixed(2)} ${(h.y + Math.sin(r.a + r.bend * t) * r.far * t * 1.5).toFixed(2)}`;
              const d = h.rays.map((r) => `M${h.x.toFixed(2)} ${h.y.toFixed(2)}L${at(r, 0.4)}L${at(r, 1)}`).join("") + [0.2, 0.46].map((t) => `M${h.rays.map((r) => at(r, t)).join("L")}Z`).join("");
              return <g key={k}><path d={d} stroke="#5f8492" strokeWidth="1.500" vectorEffect="non-scaling-stroke" /><path d={d} stroke="#fff" strokeWidth="1" transform="translate(.25 .35)" vectorEffect="non-scaling-stroke" /></g>;
            })}
          </svg>
        </button>
      )}
    </div>
  );
};

/* ---- Candle --------------------------------------------------------------- */

export interface CandleProps extends Omit<ComponentProps<"button">, "children"> {
  lit?: boolean;
  defaultLit?: boolean;
  onLitChange?: (lit: boolean) => void;
  /** The wax. */
  colour?: string;
  /** From 1, new, to 0, nearly gone. */
  left?: number;
  label?: string;
}

/** Candle — press to blow it out, press to light it again. */
export const Candle = ({ lit, defaultLit = true, onLitChange, colour = "#e9dcc3", left = 1, label = "Candle", onClick, className, ...props }: CandleProps) => {
  const [own, setOwn] = useState(defaultLit);
  const on = lit ?? own, tall = 34 + clamp(left, 0, 1) * 96, top = 188 - tall;
  return (
    <button type="button" aria-label={label} aria-pressed={on} data-slot="candle" onClick={(e) => { onClick?.(e); if (e.defaultPrevented) return; if (lit === undefined) setOwn(!on); onLitChange?.(!on); }} className={cn("relative inline-block w-32 cursor-pointer rounded-[16px]", focusRing, className)} {...props}>
      <svg aria-hidden="true" viewBox="0 0 120 210" className="block h-auto w-full overflow-visible">
        <circle cx="60" cy={top - 26} r="52" fill="#ffc44d" className={cn("transition-opacity duration-500 motion-reduce:transition-none", on ? "opacity-20" : "opacity-0")} />
        <ellipse cx="60" cy="190" rx="50" ry="13" fill="#8a6a3c" /><ellipse cx="60" cy="186" rx="50" ry="12" fill="#c79a55" /><ellipse cx="60" cy="185" rx="36" ry="7.500" fill="#a87d3e" />
        <path d={`M38 ${top}v${tall - 4}c0 9 44 9 44 0v${4 - tall}z`} fill={colour} /><path d={`M70 ${top}v${tall - 1}c8-1 12-2 12-5v${4 - tall}z`} fill="#000" opacity=".1" />
        <path d={`M38 ${top + 2}c0 20 7 20 7 6s6-8 6 4 6 10 7-6`} fill={colour} stroke="#000" strokeOpacity=".08" /><ellipse cx="60" cy={top} rx="22" ry="6" fill={colour} /><ellipse cx="60" cy={top} rx="16" ry="4" fill={on ? "#ffe3a1" : "#000"} fillOpacity={on ? 1 : 0.08} />
        <path d={`M60 ${top + 1}q-2-7 1-13`} fill="none" stroke="#2b2320" strokeWidth="3" strokeLinecap="round" />
        <g className={cn("transition-[opacity,scale] duration-300 motion-reduce:transition-none", on ? "opacity-100" : "scale-y-0 opacity-0")} style={{ transformOrigin: `61px ${top - 6}px` }}><g className="yay-flame" style={{ transformOrigin: `61px ${top - 6}px` }}><path d={`M61 ${top - 56}c4 16 17 24 17 37c0 11-8 17-17 17s-17-6-17-17c0-13 13-21 17-37z`} fill="#f58a1f" /><path d={`M61 ${top - 38}c3 10 10 15 10 23c0 7-4 11-10 11s-10-4-10-11c0-8 7-13 10-23z`} fill="#ffd65c" /></g></g>
        {!on ? <path key="smoke" d={`M61 ${top - 14}c-9-12 9-18 0-31s8-18 1-30`} fill="none" strokeWidth="4" strokeLinecap="round" className="yay-smoke stroke-fg-muted" /> : null}
      </svg>
    </button>
  );
};

/* ---- SnakeGame ------------------------------------------------------------ */

export interface SnakeGameProps extends Omit<ComponentProps<"div">, "children"> {
  /** Squares across and down. */
  size?: [number, number];
  /** Milliseconds a step takes at the start. */
  speed?: number;
  onEnd?: (score: number) => void;
  labels?: { name?: string; start?: string; again?: string; score?: (n: number) => string; over?: (n: number) => string; up?: string; down?: string; left?: string; right?: string };
}
type Snake = { body: number[]; dir: readonly [number, number]; turns: (readonly [number, number])[]; apple: number };

/** SnakeGame — the one from the old phone. For a 404 page, a waiting room, or a Friday. */
export const SnakeGame = ({ size: [w, h] = [15, 11], speed = 190, onEnd, labels, className, ...props }: SnakeGameProps) => {
  const l = { name: "Snake", start: "Play", again: "Again", score: (n: number) => `Score ${n}`, over: (n: number) => `Ouch. ${n} ${n === 1 ? "apple" : "apples"}.`, up: "Up", down: "Down", left: "Left", right: "Right", ...labels };
  const fresh = (): Snake => { const m = Math.floor(h / 2) * w + 2; return { body: [m + 2, m + 1, m], dir: [1, 0], turns: [], apple: Math.floor(h / 2) * w + w - 4 }; };
  const [snake, setSnake] = useState(fresh);
  const [state, setState] = useState<"ready" | "on" | "over">("ready");
  const now = useRef(snake), board = useRef<HTMLDivElement>(null), end = useRef(onEnd);
  const score = snake.body.length - 3;
  useEffect(() => { end.current = onEnd; });
  useEffect(() => {
    if (state !== "on") return;
    let timer = 0;
    const tick = () => {
      const s = now.current, dir = s.turns[0] ?? s.dir, head = s.body[0]!, x = (head % w) + dir[0], y = Math.floor(head / w) + dir[1], at = y * w + x, ate = at === s.apple;
      if (x < 0 || y < 0 || x >= w || y >= h || (ate ? s.body : s.body.slice(0, -1)).includes(at)) { setState("over"); end.current?.(s.body.length - 3); return; }
      const body = [at, ...(ate ? s.body : s.body.slice(0, -1))], free = ate ? Array.from({ length: w * h }, (_, i) => i).filter((i) => !body.includes(i)) : [];
      now.current = { body, dir, turns: s.turns.slice(1), apple: ate ? (free[chance(free.length || 1)] ?? -1) : s.apple };
      setSnake(now.current);
      if (ate && !free.length) { setState("over"); end.current?.(body.length - 3); return; }
      timer = window.setTimeout(tick, Math.max(85, speed - (body.length - 3) * 4));
    };
    timer = window.setTimeout(tick, speed);
    const away = () => { if (document.hidden) window.clearTimeout(timer); else timer = window.setTimeout(tick, speed); };
    document.addEventListener("visibilitychange", away);
    return () => { window.clearTimeout(timer); document.removeEventListener("visibilitychange", away); };
  }, [state, w, h, speed]);
  const steer = (d: readonly [number, number]) => {
    const s = now.current, last = s.turns.at(-1) ?? s.dir;
    if (state !== "on" || s.turns.length > 2 || last[0] === d[0] || last[0] === -d[0]) return;
    now.current = { ...s, turns: [...s.turns, d] };
  };
  const play = () => { now.current = fresh(); setSnake(now.current); setState("on"); board.current?.focus(); };
  const keys = (e: ReactKeyboardEvent) => { const d = steps[e.key] ?? ({ w: steps.ArrowUp, a: steps.ArrowLeft, s: steps.ArrowDown, d: steps.ArrowRight } as Record<string, readonly [number, number] | undefined>)[e.key]; if (d && state === "on") { e.preventDefault(); steer(d); } };
  const spot = (i: number): CSSProperties => ({ left: `${((i % w) / w) * 100}%`, top: `${(Math.floor(i / w) / h) * 100}%`, width: `${100 / w}%`, height: `${100 / h}%` });
  const pad = (key: string, name: string, sign: string, at: string) => <button type="button" aria-label={name} onClick={() => steer(steps[key]!)} className={cn("grid size-12 cursor-pointer place-items-center rounded-[12px] bg-[#3b4a2c] text-xl font-bold text-[#dcefb0] transition-[background-color,scale] active:scale-94", focusRing, at)}><span aria-hidden="true">{sign}</span></button>;
  return (
    <div role="group" aria-label={l.name} data-slot="snake-game" onKeyDown={keys} className={cn("flex w-full max-w-md flex-col gap-3 rounded-[26px] bg-[#59693f] p-4 text-[#f3f9df] shadow-sticker", className)} {...props}>
      <div ref={board} tabIndex={-1} className="relative overflow-hidden rounded-[12px] bg-[#c3d790] shadow-[inset_0_3px_8px_rgb(0_0_0/0.35)] outline-none" style={{ aspectRatio: `${w} / ${h}` }}>
        <div aria-hidden="true">
          {snake.apple >= 0 ? <span className="absolute p-[1%]" style={spot(snake.apple)}><span className="block size-full rounded-full bg-[#b3261e]" /></span> : null}
          {snake.body.map((b, i) => <span key={i} className="absolute p-px" style={spot(b)}><span className={cn("block size-full bg-[#26331a]", i ? "rounded-[3px]" : "rounded-[6px] shadow-[inset_0_0_0_3px_#26331a,inset_0_0_0_9px_#c3d790]")} /></span>)}
        </div>
        {state !== "on" ? <div className="absolute inset-0 grid auto-rows-max [align-content:safe_center] justify-items-center gap-3 overflow-auto p-3 text-center wrap-anywhere bg-[rgb(195_215_144/0.82)] text-[#26331a]"><strong className="font-display text-3xl font-extrabold tracking-[-0.03em]">{state === "over" ? l.over(score) : l.name}</strong><Button variant="solid" onClick={play}>{state === "over" ? l.again : l.start}</Button></div> : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span role="status" className="min-w-24 flex-1 font-display text-xl font-bold tabular-nums wrap-anywhere">{l.score(score)}</span>
        <div className="grid shrink-0 grid-cols-3 gap-1.5">{pad("ArrowUp", l.up, "↑", "col-start-2")}{pad("ArrowLeft", l.left, "←", "col-start-1 row-start-2")}{pad("ArrowDown", l.down, "↓", "col-start-2 row-start-2")}{pad("ArrowRight", l.right, "→", "col-start-3 row-start-2")}</div>
      </div>
    </div>
  );
};
