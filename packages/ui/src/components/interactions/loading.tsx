"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useCalm } from "../motion/hooks";

/* ---- Particles --------------------------------------------------------------- */

export interface ParticlesProps extends React.ComponentProps<"div"> {
  /** "drift": floating specks; "trail": a sprinkle that follows the pointer. */
  mode?: "drift" | "trail";
  density?: number;
  colors?: string[];
}

/** Particles — tiny sticker specks on a canvas. Decorative; still in calm mode. */
export function Particles({ mode = "drift", density = 40, colors = ["#d7381b", "#ffc531", "#3fc1a0", "#5aa9ff", "#e2569c"], className, ...props }: ParticlesProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const calm = useCalm(ref);
  React.useEffect(() => {
    const wrap = ref.current, c = canvas.current;
    const ctx = c?.getContext?.("2d");
    if (!wrap || !c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, raf = 0;
    type P = { x: number; y: number; vx: number; vy: number; r: number; c: string; life: number };
    let ps: P[] = [];
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      c.width = w * dpr;
      c.height = h * dpr;
      c.style.width = `${w}px`;
      c.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (mode === "drift") ps = Array.from({ length: density }, () => ({ x: rand(0, w), y: rand(0, h), vx: rand(-0.15, 0.15), vy: rand(-0.35, -0.08), r: rand(1.5, 4), c: colors[Math.floor(rand(0, colors.length))]!, life: 1 }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of ps) {
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const step = () => {
      for (const p of ps) {
        p.x += p.vx;
        p.y += p.vy;
        if (mode === "trail") {
          p.vy += 0.05;
          p.life -= 0.02;
        } else if (p.y < -5) {
          p.y = h + 5;
          p.x = rand(0, w);
        }
      }
      if (mode === "trail") ps = ps.filter((p) => p.life > 0);
      draw();
      raf = requestAnimationFrame(step);
    };
    const onMove = (e: PointerEvent) => {
      if (mode !== "trail") return;
      const r = wrap.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > w || y > h) return;
      for (let i = 0; i < 2; i++) ps.push({ x, y, vx: rand(-1.2, 1.2), vy: rand(-2, -0.5), r: rand(2, 4), c: colors[Math.floor(rand(0, colors.length))]!, life: 1 });
    };
    resize();
    draw();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);
    if (!calm) {
      raf = requestAnimationFrame(step);
      window.addEventListener("pointermove", onMove, { passive: true });
    }
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [mode, density, colors, calm]);
  return (
    <div ref={ref} aria-hidden="true" data-slot="particles" className={cn("pointer-events-none overflow-hidden", className)} {...props}>
      <canvas ref={canvas} className="block" />
    </div>
  );
}

/* ---- AsciiWave --------------------------------------------------------------- */

export interface AsciiWaveProps extends React.ComponentProps<"div"> {
  cols?: number;
  rows?: number;
  label?: string;
  /** Set false to use it as a background instead of a loading status. */
  status?: boolean;
}

const RAMP = " .:-=+*#%@";

/** AsciiWave — a ripple of text characters; a retro "working on it" or a background texture. */
export function AsciiWave({ cols = 36, rows = 8, label = "Loading", status = true, className, ...props }: AsciiWaveProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const pre = React.useRef<HTMLPreElement>(null);
  const calm = useCalm(ref);
  React.useEffect(() => {
    let raf = 0;
    const frame = (t: number) => {
      const s = t / 600;
      let out = "";
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const v = (Math.sin(x / 3 + s) + Math.sin(y / 2 - s * 1.3) + Math.sin((x + y) / 5 + s * 0.7)) / 3;
          out += RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(((v + 1) / 2) * RAMP.length)))];
        }
        out += "\n";
      }
      if (pre.current) pre.current.textContent = out;
      if (!calm) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [cols, rows, calm]);
  return (
    <div ref={ref} data-slot="ascii-wave" role={status ? "status" : undefined} aria-hidden={status ? undefined : true} className={cn("inline-block max-w-full overflow-hidden", className)} {...props}>
      {status ? <span className="sr-only">{label}</span> : null}
      <pre ref={pre} aria-hidden="true" className="m-0 font-mono text-xs leading-[1.1] text-primary" />
    </div>
  );
}
