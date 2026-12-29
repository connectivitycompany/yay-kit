"use client";

import { useEffect, useRef, useState, type ComponentProps, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { calm } from "../lib/play";
import { Problem, useSave } from "../lib/use-save";
import { Button } from "./button";
import { Slider } from "./slider";
import { jitter } from "./motion/hooks";

/* Things that live on a desk. */

/* ---- SnowGlobe ------------------------------------------------------------ */

export interface SnowGlobeProps extends Omit<ComponentProps<"div">, "children"> {
  /** What's inside: a picture, a logo, an SVG. */
  children: ReactNode;
  flakes?: number;
  shakeLabel?: string;
}

/** SnowGlobe — your picture under glass. Drag the globe about, or press the button, and it snows. */
export const SnowGlobe = ({ children, flakes = 130, shakeLabel = "Shake it", className, ...props }: SnowGlobeProps) => {
  const globe = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef<(x: number, y: number) => void>(() => {});
  const grab = useRef<{ x: number; y: number; lx: number; ly: number } | null>(null);
  useEffect(() => {
    const c = canvas.current, ctx = c?.getContext?.("2d");
    if (!c || !ctx) return;
    // the glass is a circle of radius 1 round 0,0; the ground is at y = 0.62
    const floor = 0.62, all = Array.from({ length: flakes }, (_, i) => ({ x: (jitter(i, 1) * 2 - 1) * 0.74, y: floor + jitter(i, 2) * 0.05, vx: 0, vy: 0, r: 1.4 + 1.8 * jitter(i, 3), i }));
    let raf = 0, last = 0, t = 0, size = 0;
    const paint = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = "#fff";
      for (const f of all) { ctx.beginPath(); ctx.arc((f.x + 1) * size / 2, (f.y + 1) * size / 2, f.r * (size / 240), 0, 7); ctx.fill(); }
    };
    const loop = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      t += dt;
      let moving = false;
      for (const f of all) {
        const ground = floor + jitter(f.i, 2) * 0.05;
        if (f.y >= ground && Math.hypot(f.vx, f.vy) < 0.05) continue;
        moving = true;
        const slow = Math.exp(-dt * 1.7);
        f.vx = f.vx * slow + Math.sin(t * 1.6 + f.i) * 0.1 * dt;
        f.vy = f.vy * slow + (0.16 + 0.12 * jitter(f.i, 4)) * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        const d = Math.hypot(f.x, f.y);
        if (d > 0.95) { const nx = f.x / d, ny = f.y / d, hit = f.vx * nx + f.vy * ny; f.x = nx * 0.95; f.y = ny * 0.95; if (hit > 0) { f.vx -= 1.5 * hit * nx; f.vy -= 1.5 * hit * ny; } }
        if (f.y >= ground) { f.y = ground; f.vx = 0; f.vy = 0; }
      }
      paint();
      raf = moving && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const fit = () => { const dpr = Math.min(2, window.devicePixelRatio || 1); size = c.clientWidth; c.width = c.height = size * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); paint(); };
    let n = 0;
    api.current = (x, y) => {
      n++;
      const power = Math.min(1, Math.hypot(x, y));
      for (const f of all) {
        if (calm()) { f.x = (jitter(f.i + n, 5) * 2 - 1) * 0.6; f.y = (jitter(f.i + n, 6) * 2 - 1) * 0.6; continue; }
        f.vx += (-x * 0.6 + (jitter(f.i + n, 7) - 0.5) * 2.2 * power) * (0.6 + jitter(f.i, 8));
        f.vy += (-y * 0.6 - jitter(f.i + n, 9) * 2.2 * power) * (0.6 + jitter(f.i, 8));
      }
      if (calm()) paint(); else wake();
    };
    fit();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    ro?.observe(c);
    document.addEventListener("visibilitychange", wake);
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); document.removeEventListener("visibilitychange", wake); api.current = () => {}; };
  }, [flakes]);
  const shake = () => {
    api.current(0, 1);
    if (!calm()) globe.current?.animate?.({ translate: ["0 0", "-16px -8px", "15px -4px", "-10px -7px", "7px 0", "0 0"], rotate: ["0deg", "-7deg", "6deg", "-4deg", "2deg", "0deg"] }, { duration: 620, easing: "ease-in-out" });
  };
  const drop = () => {
    const el = globe.current;
    if (!grab.current || !el) return;
    grab.current = null;
    const from = el.style.translate;
    el.style.translate = "";
    if (!calm()) el.animate?.({ translate: [from || "0 0", "0 0"] }, { duration: 420, easing: "cubic-bezier(.3,1.5,.5,1)" });
  };
  return (
    <div data-slot="snow-globe" className={cn("flex w-fit flex-col items-center gap-5 text-fg", className)} {...props}>
      <div
        ref={globe}
        className="w-60 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture?.(e.pointerId); grab.current = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY }; }}
        onPointerMove={(e) => {
          const g = grab.current;
          if (!g) return;
          const dx = e.clientX - g.lx, dy = e.clientY - g.ly;
          g.lx = e.clientX; g.ly = e.clientY;
          if (globe.current) globe.current.style.translate = `${Math.max(-46, Math.min(46, e.clientX - g.x))}px ${Math.max(-46, Math.min(30, e.clientY - g.y))}px`;
          if (Math.hypot(dx, dy) > 1) api.current(dx / 45, dy / 45);
        }}
        onPointerUp={drop}
        onPointerCancel={drop}
      >
        <div className="relative z-1 aspect-square overflow-hidden rounded-full bg-[linear-gradient(#2f5378,#8fb8d0_72%)] shadow-[inset_0_0_0_3px_rgb(255_255_255/0.35),0_10px_20px_-12px_rgb(0_0_0/0.6)]">
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[19%] bg-[#f4f8fa]" />
          <div className="pointer-events-none absolute inset-x-[19%] bottom-[15%] top-[24%] grid place-items-end justify-items-center [&>svg]:block [&>svg]:h-full [&>svg]:max-w-full">{children}</div>
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
          <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_22%,rgb(255_255_255/0.6),transparent_24%),radial-gradient(circle,transparent_62%,rgb(12_28_48/0.45))]" />
        </div>
        <svg aria-hidden="true" viewBox="0 0 240 58" className="-mt-7 block w-full"><path d="M48 8h144l22 42a6 6 0 0 1-6 8H32a6 6 0 0 1-6-8z" fill="#7a4526" /><path d="M48 8h144l6 11H42z" fill="#5d3118" /><rect x="92" y="28" width="56" height="17" rx="3" fill="#dcae4d" /></svg>
      </div>
      <Button variant="paper" onClick={shake}>{shakeLabel}</Button>
    </div>
  );
};

/* ---- NewtonsCradle -------------------------------------------------------- */

export interface NewtonsCradleProps extends Omit<ComponentProps<"div">, "children"> {
  balls?: number;
  label?: string;
  /** Names the buttons that let balls go. */
  liftLabel?: (n: number) => string;
}

/** NewtonsCradle — steel balls on strings. Pull some back and let go; the same number answers on the other side. */
export const NewtonsCradle = ({ balls = 5, label = "Newton's cradle", liftLabel = (n) => (n === 1 ? "Let go of 1 ball" : `Let go of ${n} balls`), className, ...props }: NewtonsCradleProps) => {
  const svg = useRef<SVGSVGElement>(null), groups = useRef<(SVGGElement | null)[]>([]);
  // one swing carries the lot: below 0 the left balls are up, above 0 the right ones
  const sim = useRef({ a: 0, v: 0, n: 1, raf: 0, last: 0, held: -1 });
  const pull = 26, top = 34, long = 150, left = 200 - ((balls - 1) * pull) / 2;
  const draw = () => {
    const { a, n } = sim.current;
    groups.current.forEach((g, i) => { const up = a < 0 ? i < n : i >= balls - n; g?.setAttribute("transform", `rotate(${up ? (-a * 180) / Math.PI : 0} ${left + i * pull} ${top})`); });
  };
  const run = (now: number) => {
    const s = sim.current, dt = Math.min(0.032, (now - s.last) / 1000);
    s.last = now;
    for (let k = 0; k < 4; k++) { s.v += -34 * Math.sin(s.a) * (dt / 4); s.v *= 1 - 0.035 * (dt / 4) * 4; s.a += s.v * (dt / 4); }
    if (Math.abs(s.a) < 0.006 && Math.abs(s.v) < 0.05) { s.a = s.v = 0; draw(); s.raf = 0; return; }
    draw();
    s.raf = requestAnimationFrame(run);
  };
  const stop = () => { cancelAnimationFrame(sim.current.raf); sim.current.raf = 0; };
  const go = () => { stop(); sim.current.last = performance.now(); sim.current.raf = requestAnimationFrame(run); };
  useEffect(() => stop, []);
  const lift = (n: number) => { stop(); Object.assign(sim.current, { n, a: -0.7, v: 0 }); draw(); if (!calm()) go(); };
  const at = (e: ReactPointerEvent) => { const r = svg.current!.getBoundingClientRect(), k = 400 / (r.width || 400); return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k }; };
  const release = () => { if (sim.current.held < 0) return; sim.current.held = -1; if (calm()) { Object.assign(sim.current, { a: 0, v: 0 }); draw(); } else go(); };
  return (
    <div data-slot="newtons-cradle" role="group" aria-label={label} className={cn("flex w-full max-w-sm flex-col items-center gap-4 text-fg", className)} {...props}>
      <svg
        ref={svg}
        aria-hidden="true"
        viewBox="0 0 400 236"
        className="w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          const p = at(e), i = Math.round((p.x - left) / pull);
          if (e.button || i < 0 || i >= balls || p.y < top) return;
          stop();
          Object.assign(sim.current, { held: i, a: 0, v: 0 });
          draw();
          e.currentTarget.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = sim.current;
          if (s.held < 0) return;
          const p = at(e), a = Math.max(-0.78, Math.min(0.78, Math.atan2(p.x - (left + s.held * pull), Math.max(20, p.y - top))));
          Object.assign(s, { a, n: a < 0 ? s.held + 1 : balls - s.held });
          draw();
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <defs><radialGradient id="yay-steel" cx="35%" cy="28%" r="75%"><stop offset="0" stopColor="#fff" /><stop offset=".35" stopColor="#c3c9d0" /><stop offset="1" stopColor="#4e565f" /></radialGradient></defs>
        <path d={`M${left - 116} 224V44a12 12 0 0 1 12-12h${(balls - 1) * pull + 208}a12 12 0 0 1 12 12v180`} fill="none" stroke="var(--yay-color-primary)" strokeWidth="9" strokeLinecap="round" />
        <path d={`M${left - 134} 226h${(balls - 1) * pull + 268}`} stroke="#8a5a35" strokeWidth="14" strokeLinecap="round" />
        {Array.from({ length: balls }, (_, i) => (
          <g key={i} ref={(g) => { groups.current[i] = g; }}>
            <path d={`M${left + i * pull} ${top}v${long - 13}`} stroke="currentColor" strokeOpacity=".55" strokeWidth="1.6" />
            <circle cx={left + i * pull} cy={top + long} r={pull / 2} fill="url(#yay-steel)" />
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap justify-center gap-2">{Array.from({ length: Math.max(1, balls - 1) }, (_, i) => <Button key={i} variant="paper" aria-label={liftLabel(i + 1)} onClick={() => lift(i + 1)}>{i + 1}</Button>)}</div>
    </div>
  );
};

/* ---- FlipBook ------------------------------------------------------------- */

export interface FlipBookProps extends Omit<ComponentProps<"div">, "children"> {
  /** One drawing for each page. */
  pages: ReactNode[];
  /** What the little film shows, for people who can't see it. */
  label: string;
  /** Pages a second. */
  speed?: number;
  playLabel?: string;
  stopLabel?: string;
  pageText?: (page: number, of: number) => string;
}

/** FlipBook — a pad of drawings. Flick through it with Play, or drag slowly to see how it's done. */
export const FlipBook = ({ pages, label, speed = 10, playLabel = "Flick through", stopLabel = "Stop", pageText = (p, of) => `Page ${p} of ${of}`, className, ...props }: FlipBookProps) => {
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = pages.length - 1, page = Math.min(at, Math.max(0, last)), before = page ? page - 1 : null;
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setAt((x) => Math.min(last, x + 1)), 1000 / speed);
    return () => clearInterval(t);
  }, [playing, speed, last]);
  useEffect(() => { if (page >= last) setPlaying(false); }, [page, last]);
  if (!pages.length) return null;
  return (
    <div data-slot="flip-book" className={cn("flex w-full max-w-sm flex-col gap-4 text-fg", className)} {...props}>
      <div role="img" aria-label={label} className="relative mb-2 aspect-[4/3] [perspective:2200px]">
        {[3, 2, 1].map((k) => <span key={k} className="absolute inset-0 rounded-e-[6px] border border-[#cfc8b6] bg-[#f7f2e5]" style={{ translate: `${k * 2}px ${k * 2}px` }} />)}
        <div className="absolute inset-0 overflow-hidden rounded-e-[6px] border border-[#cfc8b6] bg-[#fffdf6] text-[#23201d] [&>svg]:block [&>svg]:size-full">{pages[page]}</div>
        {before !== null && playing ? <div key={page} className="yay-flip-page absolute inset-0 overflow-hidden rounded-e-[6px] border border-[#cfc8b6] bg-[#fffdf6] text-[#23201d] [&>svg]:block [&>svg]:size-full">{pages[before]}</div> : null}
        <span className="absolute inset-y-0 -start-1 w-4 rounded-s-[5px] bg-primary" />
      </div>
      <div className="flex items-center gap-4">
        <Button className="min-w-34" onClick={() => { if (!playing && page >= last) setAt(0); setPlaying(!playing); }}>{playing ? stopLabel : playLabel}</Button>
        <Slider aria-label={label} min={1} max={pages.length} step={1} value={[page + 1]} onValueChange={([p]) => { setPlaying(false); setAt(p! - 1); }} getValueText={(p) => pageText(p, pages.length)} />
      </div>
    </div>
  );
};

/* ---- Shredder ------------------------------------------------------------- */

export interface ShredderProps extends Omit<ComponentProps<"div">, "children"> {
  /** What's on the paper. */
  children: ReactNode;
  /** Does the deleting. Return a message if it didn't work, and the paper comes back up. */
  onShred: () => string | void | Promise<string | void>;
  shredLabel?: string;
  busyLabel?: string;
  doneLabel?: string;
  errorLabel?: string;
}
const strips = 13;

/** Shredder — for deleting something and enjoying it. The paper goes in, the strips come out. */
export const Shredder = ({ children, onShred, shredLabel = "Shred it", busyLabel = "Shredding…", doneLabel = "It's gone.", errorLabel = "The paper jammed. Try again.", className, ...props }: ShredderProps) => {
  const { busy, error, save } = useSave(errorLabel);
  const [stage, setStage] = useState<"in" | "down" | "gone">("in");
  const press = async () => {
    if (stage !== "in") return;
    setStage("down");
    const ok = await save(async () => {
      const [problem] = await Promise.all([Promise.resolve().then(onShred), new Promise((r) => setTimeout(r, calm() ? 0 : 2000))]);
      return problem;
    });
    setStage(ok ? "gone" : "in");
  };
  const down = stage !== "in", slide = "transition-[translate] duration-1900 ease-linear motion-reduce:transition-none";
  const paper = "h-52 w-full overflow-hidden bg-[#fffdf6] p-5 text-[#23201d]";
  return (
    <div data-slot="shredder" className={cn("flex w-full max-w-xs flex-col items-center gap-5 text-fg", className)} {...props}>
      <div className="w-full">
        <div className="mx-9 h-52 overflow-hidden">
          <div inert={down} className={cn(paper, slide, "rounded-t-[4px] shadow-[inset_0_0_0_1px_#d8d1bf]", down ? "translate-y-full" : "translate-y-0")}>{stage === "gone" ? null : children}</div>
        </div>
        <div aria-hidden="true" className={cn("relative z-1 h-17 rounded-[14px] bg-[#3a3f47] shadow-sticker", busy && "motion-safe:animate-[yay-rattle_90ms_linear_infinite]")}>
          <span className="absolute inset-x-6 top-2 h-2.5 rounded-full bg-[#14161a]" />
          <span className={cn("absolute bottom-4 end-6 size-3.5 rounded-full", busy ? "bg-[#ff5a3c]" : "bg-[#5fd38a]")} />
          <span className="absolute bottom-5 start-6 h-1.5 w-16 rounded-full bg-[#5b626d]" />
        </div>
        <div aria-hidden="true" inert className="relative mx-6 h-32 overflow-hidden rounded-b-[14px] border-2 border-t-0 border-line bg-sunken px-3">
          <div className="relative">
          {Array.from({ length: strips }, (_, i) => (
            <div key={i} className={cn("absolute inset-x-0 top-0 h-52 transition-[translate,rotate] motion-reduce:transition-none", stage === "gone" ? "duration-600 ease-in" : "duration-1900 ease-linear")} style={{ clipPath: `inset(0 ${100 - ((i + 1) * 100) / strips + 0.7}% 0 ${(i * 100) / strips + 0.7}%)`, transformOrigin: `${((i + 0.5) * 100) / strips}% 0`, transitionDelay: stage === "gone" ? `${Math.round(jitter(i, 2) * 260)}ms` : "0ms", translate: stage === "in" ? "0 -100%" : stage === "down" ? "0 0" : `0 ${(44 + jitter(i, 4) * 9).toFixed(1)}%`, rotate: stage === "gone" ? `${((jitter(i, 3) - 0.5) * 26).toFixed(1)}deg` : "0deg" }}>
              <div className={paper}>{children}</div>
            </div>
          ))}
          </div>
        </div>
      </div>
      <div className="flex min-h-11 flex-col items-center justify-center gap-3">
        <p role="status" className="m-0 font-display text-lg font-bold">{stage === "gone" ? doneLabel : ""}</p>
        <Problem>{error}</Problem>
        {stage === "gone" ? null : <Button aria-disabled={busy || undefined} onClick={press}>{busy ? busyLabel : shredLabel}</Button>}
      </div>
    </div>
  );
};
