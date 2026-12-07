"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { jitter, useCalm } from "./hooks";

/*
 * Animated backgrounds. All are decorative (aria-hidden), sit behind content
 * with `absolute inset-0`, and hold still in calm mode. No WebGL, no libraries.
 */

/* ---- HoloFoil ---------------------------------------------------------------- */

export interface HoloFoilProps extends React.ComponentProps<"div"> {
  /** Follow the pointer and scroll, not just drift. */
  interactive?: boolean;
  /** 0–1. */
  intensity?: number;
}

/** HoloFoil — a rainbow foil surface that drifts, and shifts with the pointer and scroll. */
export function HoloFoil({ interactive = true, intensity = 0.8, className, ...props }: HoloFoilProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  React.useEffect(() => {
    if (!interactive || calm) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0, px = 0.5, py = 0.5;
    const paint = () => {
      raf = 0;
      const s = (window.scrollY % 1200) / 1200;
      el.style.setProperty("--bx", `${((px + s) * 100) % 200}%`);
      el.style.setProperty("--by", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--hue", `${(s * 120).toFixed(1)}deg`);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      px = (e.clientX - r.left) / Math.max(1, r.width);
      py = (e.clientY - r.top) / Math.max(1, r.height);
      queue();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", queue, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", queue);
    };
  }, [interactive, calm]);
  return (
    <div ref={ref} aria-hidden="true" data-slot="holo-foil" className={cn("pointer-events-none overflow-hidden", className)} {...props}>
      <div className="absolute inset-0 bg-[#fff6ff]" />
      <div className={cn("yay-holo-sheen absolute inset-0", !interactive && "yay-holo-anim")} style={{ opacity: intensity, mixBlendMode: "normal" }} />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,rgb(255_255_255/0.25)_0_2px,transparent_2px_9px)] mix-blend-overlay" />
    </div>
  );
}

/* ---- Halftone ---------------------------------------------------------------- */

export interface HalftoneProps extends React.ComponentProps<"div"> {
  /** Dot radius in px. */
  dot?: number;
  /** Space between dots in px. */
  gap?: number;
  /** Where the dots fade out: a CSS mask gradient. */
  fade?: string;
}

/** Halftone — printed-look dots that drift slowly, fading out across the area. Colour = currentColor. */
export function Halftone({ dot = 1.6, gap = 14, fade = "radial-gradient(ellipse at 30% 20%, #000 10%, transparent 70%)", className, style, ...props }: HalftoneProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="halftone"
      className={cn("yay-halftone pointer-events-none text-fg/25", className)}
      style={{ ["--dot" as string]: `${dot}px`, ["--gap" as string]: `${gap}px`, maskImage: fade, WebkitMaskImage: fade, ...style }}
      {...props}
    />
  );
}

/* ---- StickerField ------------------------------------------------------------ */

export interface StickerFieldProps extends React.ComponentProps<"div"> {
  /** What floats around; repeats to fill `count`. */
  shapes?: React.ReactNode[];
  count?: number;
}

const defaultShapes = ["★", "●", "♥", "✦", "▲", "☺"];
const tints = ["bg-primary text-on-primary", "bg-accent text-on-accent", "bg-success text-on-success", "bg-sky text-ink", "bg-berry text-[#fff]"];

/** StickerField — tiny tilted stickers drifting lazily behind your content. */
export function StickerField({ shapes = defaultShapes, count = 18, className, ...props }: StickerFieldProps) {
  return (
    <div aria-hidden="true" data-slot="sticker-field" className={cn("pointer-events-none overflow-hidden", className)} {...props}>
      {Array.from({ length: count }, (_, i) => {
        const size = 22 + Math.round(jitter(i, 2) * 26);
        return (
          <span
            key={i}
            className={cn("yay-float absolute grid place-items-center rounded-full border-[3px] border-[#fff] font-bold shadow-sticker", tints[i % tints.length])}
            style={{
              left: `${(jitter(i, 3) * 96).toFixed(1)}%`,
              top: `${(jitter(i, 5) * 92).toFixed(1)}%`,
              width: size,
              height: size,
              fontSize: size * 0.5,
              opacity: Number((0.55 + jitter(i, 7) * 0.4).toFixed(2)),
              ["--dur" as string]: `${(7 + jitter(i, 11) * 8).toFixed(2)}s`,
              ["--delay" as string]: `${(jitter(i, 13) * 8).toFixed(2)}s`,
              ["--dx" as string]: `${((jitter(i, 17) - 0.5) * 40).toFixed(0)}px`,
              ["--dy" as string]: `${(-10 - jitter(i, 19) * 30).toFixed(0)}px`,
              ["--r0" as string]: `${((jitter(i, 23) - 0.5) * 30).toFixed(0)}deg`,
              ["--r1" as string]: `${((jitter(i, 29) - 0.5) * 30).toFixed(0)}deg`,
            }}
          >
            {shapes[i % shapes.length]}
          </span>
        );
      })}
    </div>
  );
}

/* ---- CuttingMat -------------------------------------------------------------- */

export interface CuttingMatProps extends React.ComponentProps<"div"> {
  /** Grid size in px. */
  cell?: number;
  /** How far lines bend toward the pointer. */
  warp?: number;
}

/** CuttingMat — the docs' grid, bending softly around the pointer. Line colour = currentColor. */
export function CuttingMat({ cell = 28, warp = 18, className, ...props }: CuttingMatProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const calm = useCalm(ref);

  React.useEffect(() => {
    const wrap = ref.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext?.("2d");
    if (!ctx) return;
    let w = 0, h = 0, raf = 0;
    let px = -9999, py = -9999, cx = -9999, cy = -9999;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    const draw = () => {
      raf = 0;
      // ease the bend toward the pointer
      cx += (px - cx) * 0.18;
      cy += (py - cy) * 0.18;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = getComputedStyle(wrap).color;
      ctx.lineWidth = 1;
      const bend = (x: number, y: number): [number, number] => {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        const f = d < 160 ? (1 - d / 160) ** 2 * warp : 0;
        return d ? [x - (dx / d) * f, y - (dy / d) * f] : [x, y];
      };
      for (let x = 0; x <= w; x += cell) {
        ctx.beginPath();
        for (let y = 0; y <= h; y += 8) {
          const [bx, by] = bend(x, y);
          y ? ctx.lineTo(bx, by) : ctx.moveTo(bx, by);
        }
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += cell) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const [bx, by] = bend(x, y);
          x ? ctx.lineTo(bx, by) : ctx.moveTo(bx, by);
        }
        ctx.stroke();
      }
      if (Math.abs(px - cx) + Math.abs(py - cy) > 0.5) raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    const onMove = (e: PointerEvent) => {
      if (calm) return;
      const r = wrap.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);
    resize();
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, [cell, warp, calm]);

  return (
    <div ref={ref} aria-hidden="true" data-slot="cutting-mat" className={cn("pointer-events-none overflow-hidden text-fg/10", className)} {...props}>
      <canvas ref={canvasRef} className="block" />
    </div>
  );
}
