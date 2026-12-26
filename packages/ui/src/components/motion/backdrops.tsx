"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { jitter, motionScale, useCalm } from "./hooks";

/*
 * Canvas backdrops. Decorative (aria-hidden), behind your content with
 * `absolute inset-0`. They stop while off screen or in a hidden tab, and paint
 * one still picture in calm mode. Line colour = currentColor.
 */

export interface Stage {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Pointer inside the area, or null. */
  at: { x: number; y: number } | null;
  /** Current text colour, then the theme's primary, accent and success. */
  ink: string;
  tints: string[];
  /** Goes up each time the theme or palette may have changed. */
  look: number;
}

export interface Scene {
  /** Runs on start and when the area changes size. */
  layout?: (s: Stage) => void;
  /** Paints; `dt` is seconds since the last frame. Return false to rest until the pointer moves. */
  frame: (s: Stage, t: number, dt: number) => void | false;
  /** The still picture for calm mode. Defaults to one frame. */
  still?: (s: Stage) => void;
  press?: (s: Stage, x: number, y: number) => void;
}

export interface BackdropProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** React to the pointer and to clicks. */
  interactive?: boolean;
}

/** The shared engine (not exported from the kit). */
export function Backdrop({ scene, interactive = true, slot, under, className, ...props }: BackdropProps & { scene: () => Scene; slot: string; under?: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const calm = useCalm(ref);

  React.useEffect(() => {
    const box = ref.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext?.("2d");
    if (!box || !canvas || !ctx) return;
    const it = scene();
    const s: Stage = { ctx, w: 0, h: 0, at: null, ink: "#888", tints: [], look: 0 };
    let raf = 0, last = 0, t = 0, seen = true;

    const colours = () => {
      const css = getComputedStyle(box);
      s.ink = css.color;
      s.look++;
      s.tints = ["primary", "accent", "success"].map((n) => css.getPropertyValue(`--yay-color-${n}`).trim() || css.color);
    };
    const still = () => {
      ctx.clearRect(0, 0, s.w, s.h);
      if (it.still) it.still(s);
      else it.frame(s, 4, 0);
    };
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000) / motionScale(box);
      last = now;
      t += dt;
      ctx.clearRect(0, 0, s.w, s.h);
      raf = it.frame(s, t, dt) === false ? 0 : requestAnimationFrame(loop);
    };
    const wake = () => {
      if (raf || calm || !seen || document.hidden || !s.w || !s.h) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const rest = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const resize = () => {
      const w = box.clientWidth, h = box.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      s.w = w;
      s.h = h;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      it.layout?.(s);
      if (calm) still();
      else wake();
    };
    const inside = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      return x >= 0 && y >= 0 && x <= r.width && y <= r.height ? { x, y } : null;
    };
    const move = (e: PointerEvent) => {
      const was = s.at;
      s.at = e.pointerType === "touch" ? null : inside(e);
      if (s.at || was) wake();
    };
    const press = (e: PointerEvent) => {
      const p = inside(e);
      if (!p) return;
      it.press?.(s, p.x, p.y);
      wake();
    };
    const out = () => {
      s.at = null;
    };
    const visible = () => (document.hidden ? rest() : wake());

    colours();
    resize();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(resize);
    ro?.observe(box);
    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([e]) => {
            seen = e!.isIntersecting;
            if (seen) wake();
            else rest();
          });
    io?.observe(box);
    // the page switched theme or palette
    const mo = new MutationObserver(() => {
      colours();
      if (calm) still();
      else wake();
    });
    mo.observe(document.documentElement, { attributes: true });
    document.addEventListener("visibilitychange", visible);
    if (interactive && !calm) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerdown", press, { passive: true });
      document.documentElement.addEventListener("pointerleave", out);
    }
    return () => {
      rest();
      ro?.disconnect();
      io?.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, [scene, calm, interactive]);

  return (
    <div ref={ref} aria-hidden="true" data-slot={slot} className={cn("pointer-events-none overflow-hidden", className)} {...props}>
      {under}
      <canvas ref={canvasRef} className="relative block size-full" />
    </div>
  );
}

/* ---- Topography -------------------------------------------------------------- */

export interface TopographyProps extends BackdropProps {
  /** How many height lines. */
  levels?: number;
  /** 1 = a slow breath. */
  speed?: number;
}

/** Topography — map contour lines that slowly breathe; a hill rises under the pointer. */
export function Topography({ levels = 11, speed = 1, className, ...props }: TopographyProps) {
  const scene = React.useCallback((): Scene => {
    const cell = 12;
    let cols = 0, rows = 0, z = new Float32Array(0);
    let hill = 0, hx = 0, hy = 0;
    const waves: { x: number; y: number; age: number }[] = [];
    return {
      layout: (s) => {
        cols = Math.ceil(s.w / cell) + 1;
        rows = Math.ceil(s.h / cell) + 1;
        z = new Float32Array(cols * rows);
      },
      press: (_, x, y) => void waves.push({ x, y, age: 0 }),
      frame: (s, time, dt) => {
        const t = time * 0.18 * speed;
        // the land rises out of flat ground at the start
        const up = 1 - (1 - Math.min(1, time / 1.6)) ** 3;
        hill += ((s.at ? 1 : 0) - hill) * Math.min(1, dt * 4);
        if (s.at) {
          hx = s.at.x;
          hy = s.at.y;
        }
        for (const v of waves) v.age += dt;
        while (waves[0] && waves[0].age > 2) waves.shift();
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const px = i * cell, py = j * cell;
            const x = px / 130, y = py / 130;
            // sines bent by other sines: smooth like a landscape, and cheap
            const bx = x + 0.9 * Math.sin(y * 0.9 + t), by = y + 0.9 * Math.sin(x * 0.7 - t * 0.8);
            let v = 0.5 + 0.22 * Math.sin(bx * 1.3 + t * 0.5) + 0.2 * Math.cos(by * 1.5 - t * 0.4) + 0.12 * Math.sin((bx + by) * 1.9);
            if (hill > 0.01) v += hill * 0.4 * Math.exp(-((px - hx) ** 2 + (py - hy) ** 2) / 9000);
            for (const w of waves) {
              const d = Math.hypot(px - w.x, py - w.y) - w.age * 260;
              v += 0.14 * (1 - w.age / 2) * Math.exp(-(d * d) / 900);
            }
            z[j * cols + i] = 0.5 + (v - 0.5) * up;
          }
        s.ctx.strokeStyle = s.ink;
        for (let l = 1; l <= levels; l++) {
          const at = l / (levels + 1);
          s.ctx.lineWidth = l % 4 === 0 ? 1.8 : 1;
          s.ctx.globalAlpha = l % 4 === 0 ? 1 : 0.6;
          s.ctx.beginPath();
          for (let j = 0; j < rows - 1; j++)
            for (let i = 0; i < cols - 1; i++) {
              const a = z[j * cols + i]!, b = z[j * cols + i + 1]!, c = z[(j + 1) * cols + i + 1]!, d = z[(j + 1) * cols + i]!;
              // where the height line crosses each side of this square
              const cut: [number, number][] = [];
              if (a > at !== b > at) cut.push([i + (at - a) / (b - a), j]);
              if (b > at !== c > at) cut.push([i + 1, j + (at - b) / (c - b)]);
              if (d > at !== c > at) cut.push([i + (at - d) / (c - d), j + 1]);
              if (a > at !== d > at) cut.push([i, j + (at - a) / (d - a)]);
              for (let k = 0; k + 1 < cut.length; k += 2) {
                s.ctx.moveTo(cut[k]![0] * cell, cut[k]![1] * cell);
                s.ctx.lineTo(cut[k + 1]![0] * cell, cut[k + 1]![1] * cell);
              }
            }
          s.ctx.stroke();
        }
        s.ctx.globalAlpha = 1;
      },
    };
  }, [levels, speed]);
  return <Backdrop slot="topography" scene={scene} className={cn("text-fg/30", className)} {...props} />;
}

/* ---- Starfield --------------------------------------------------------------- */

export interface StarfieldProps extends BackdropProps {
  count?: number;
  /** Pull nearby stars in, push them away, or shift the whole sky for depth. */
  pointer?: "pull" | "push" | "parallax";
  /** A soft halo around each star. */
  glow?: boolean;
  speed?: number;
}

/** Starfield — stars drifting up at three depths; the pointer pulls them in, pushes them away or shifts the sky. */
export function Starfield({ count = 140, pointer = "pull", glow = false, speed = 1, className, ...props }: StarfieldProps) {
  const scene = React.useCallback((): Scene => {
    const stars = Array.from({ length: count }, (_, i) => ({ u: jitter(i, 3), v: jitter(i, 5), depth: 1 + Math.floor(jitter(i, 7) * 3), phase: jitter(i, 11) * 6.28, dx: 0, dy: 0 }));
    return {
      frame: (s, t, dt) => {
        s.ctx.fillStyle = s.ink;
        for (const star of stars) {
          star.v = (star.v - (dt * speed * star.depth * 7) / Math.max(1, s.h) + 1) % 1;
          const x = star.u * s.w, y = star.v * s.h;
          let tx = 0, ty = 0, near = 0;
          if (pointer === "parallax") {
            if (s.at) {
              tx = (0.5 - s.at.x / s.w) * star.depth * 22;
              ty = (0.5 - s.at.y / s.h) * star.depth * 22;
            }
          } else if (s.at) {
            const gx = s.at.x - x, gy = s.at.y - y, d = Math.hypot(gx, gy);
            if (d < 150 && d > 1) {
              near = 1 - d / 150;
              const k = pointer === "pull" ? near * 0.55 : (-near * 60) / d;
              tx = gx * k;
              ty = gy * k;
            }
          }
          const ease = Math.min(1, dt * 5);
          star.dx += (tx - star.dx) * ease;
          star.dy += (ty - star.dy) * ease;
          const lit = Math.min(1, 0.3 + star.depth * 0.17 + 0.18 * Math.sin(t * 1.4 + star.phase) + near * 0.4);
          if (glow) {
            // two wide faint discs: far cheaper than a canvas shadow
            for (const [size, faint] of [[5, 0.07], [2.6, 0.14]] as const) {
              s.ctx.globalAlpha = lit * faint * (1 + near);
              s.ctx.beginPath();
              s.ctx.arc(x + star.dx, y + star.dy, (star.depth * 0.62 + near) * size, 0, 6.2832);
              s.ctx.fill();
            }
          }
          s.ctx.globalAlpha = lit;
          s.ctx.beginPath();
          s.ctx.arc(x + star.dx, y + star.dy, star.depth * 0.62 + near, 0, 6.2832);
          s.ctx.fill();
        }
        s.ctx.globalAlpha = 1;
      },
    };
  }, [count, pointer, glow, speed]);
  return <Backdrop slot="starfield" scene={scene} className={cn("text-fg", className)} {...props} />;
}

/* ---- GlyphField -------------------------------------------------------------- */

export interface GlyphFieldProps extends BackdropProps {
  /** The characters to use. */
  glyphs?: string;
  /** Size of one character cell in px. */
  cell?: number;
}

/** GlyphField — a sheet of characters that only shows where light passes; the pointer is a torch and a click sends a ring out. */
export function GlyphField({ glyphs = "YAY★✦●+×/0123456789", cell = 18, className, ...props }: GlyphFieldProps) {
  const scene = React.useCallback((): Scene => {
    const set = [...glyphs];
    let cols = 0, rows = 0, light = new Float32Array(0);
    const rings: { x: number; y: number; age: number }[] = [];
    return {
      layout: (s) => {
        cols = Math.ceil(s.w / cell);
        rows = Math.ceil(s.h / cell);
        light = new Float32Array(cols * rows);
      },
      press: (_, x, y) => void rings.push({ x, y, age: 0 }),
      frame: (s, t, dt) => {
        for (const r of rings) r.age += dt;
        while (rings[0] && rings[0].age > 1.6) rings.shift();
        const lamps = [0, 1, 2].map((i) => ({ x: s.w * (0.5 + 0.42 * Math.sin(t * (0.21 + i * 0.07) + i * 2.1)), y: s.h * (0.5 + 0.4 * Math.cos(t * (0.17 + i * 0.05) + i * 1.3)) }));
        s.ctx.font = `700 ${Math.round(cell * 0.68)}px ui-monospace, Menlo, monospace`;
        s.ctx.textAlign = "center";
        s.ctx.textBaseline = "middle";
        for (let j = 0; j < rows; j++)
          for (let i = 0; i < cols; i++) {
            const k = j * cols + i;
            const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
            let want = 0;
            for (const l of lamps) want += 0.45 * Math.exp(-((x - l.x) ** 2 + (y - l.y) ** 2) / 9000);
            if (s.at) want += Math.exp(-((x - s.at.x) ** 2 + (y - s.at.y) ** 2) / 4200);
            let ring = 0;
            for (const r of rings) {
              const d = Math.hypot(x - r.x, y - r.y) - r.age * 320;
              ring += (1 - r.age / 1.6) * Math.exp(-(d * d) / 500);
            }
            // lights up at once, fades slowly: that's the trail
            const now = light[k]!;
            light[k] = dt === 0 || want > now ? want : now + (want - now) * Math.min(1, dt * 1.8);
            const glow = Math.min(1, light[k]! + ring);
            if (glow < 0.05) continue;
            // now and then a character changes
            const turn = Math.floor(t * 0.5 + jitter(k, 3) * 40);
            s.ctx.globalAlpha = glow;
            s.ctx.fillStyle = ring > 0.25 ? s.tints[k % 3]! : s.ink;
            s.ctx.fillText(set[Math.floor(jitter(k + turn * 7, 9) * set.length)] ?? "", x, y);
          }
        s.ctx.globalAlpha = 1;
      },
    };
  }, [glyphs, cell]);
  return <Backdrop slot="glyph-field" scene={scene} className={cn("text-fg", className)} {...props} />;
}

/* ---- HexGrid ----------------------------------------------------------------- */

export interface HexGridProps extends BackdropProps {
  /** Radius of one hexagon in px. */
  size?: number;
}

/** HexGrid — a honeycomb that lights up under the pointer and fades behind it. Still until touched. */
export function HexGrid({ size = 26, className, ...props }: HexGridProps) {
  const scene = React.useCallback((): Scene => {
    const wide = Math.sqrt(3) * size, tall = size * 1.5;
    const glow = new Map<string, { c: number; r: number; v: number; tint: number }>();
    const centre = (c: number, r: number): [number, number] => [c * wide + (r % 2 ? wide / 2 : 0), r * tall];
    const trace = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6;
        if (i) ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a));
        else ctx.moveTo(x + r * Math.cos(a), y + r * Math.sin(a));
      }
      ctx.closePath();
    };
    const nearest = (x: number, y: number) => {
      let best = { c: 0, r: 0, d: Infinity };
      const r0 = Math.round(y / tall);
      for (const r of [r0 - 1, r0, r0 + 1]) {
        if (r < 0) continue;
        const c = Math.round((x - (r % 2 ? wide / 2 : 0)) / wide);
        const [cx, cy] = centre(c, r);
        const d = Math.hypot(cx - x, cy - y);
        if (d < best.d) best = { c, r, d };
      }
      return best;
    };
    const light = (c: number, r: number, v: number) => glow.set(`${c},${r}`, { c, r, v, tint: Math.floor(jitter(c * 31 + r, 5) * 3) });
    return {
      press: (_, x, y) => {
        const { c, r } = nearest(x, y);
        const [cx, cy] = centre(c, r);
        for (let i = -2; i <= 2; i++)
          for (let j = -2; j <= 2; j++) {
            const [ox, oy] = centre(c + i, Math.max(0, r + j));
            if (Math.hypot(ox - cx, oy - cy) < wide * 1.6) light(c + i, Math.max(0, r + j), 1);
          }
      },
      frame: (s, _t, dt) => {
        const { ctx } = s;
        if (s.at) {
          const { c, r } = nearest(s.at.x, s.at.y);
          light(c, r, 1);
        }
        for (const [key, g] of glow) {
          const [x, y] = centre(g.c, g.r);
          ctx.globalAlpha = g.v * 0.85;
          ctx.fillStyle = s.tints[g.tint]!;
          ctx.beginPath();
          trace(ctx, x, y, size - 1);
          ctx.fill();
          g.v -= dt * 1.1;
          if (g.v <= 0) glow.delete(key);
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let r = 0; r * tall < s.h + size; r++) for (let c = 0; c * wide < s.w + wide; c++) trace(ctx, ...centre(c, r), size - 1);
        ctx.stroke();
        return glow.size > 0 ? undefined : false;
      },
    };
  }, [size]);
  return <Backdrop slot="hex-grid" scene={scene} className={cn("text-fg/15", className)} {...props} />;
}

/* ---- Fireworks --------------------------------------------------------------- */

export interface FireworksProps extends BackdropProps {
  /** Rockets per second, roughly. */
  rate?: number;
  /** Your own colours; the theme's by default. */
  colors?: string[];
}

/** Fireworks — a quiet show that launches by itself; click to send one up where you point. */
export function Fireworks({ rate = 0.9, colors, className, ...props }: FireworksProps) {
  const palette = colors?.join("|");
  const scene = React.useCallback((): Scene => {
    const own = palette?.split("|");
    type Rocket = { x: number; y: number; to: number; tint: number };
    type Bit = { x: number; y: number; vx: number; vy: number; life: number; tint: number };
    const rockets: Rocket[] = [];
    let bits: Bit[] = [];
    let wait = 0.2, n = 0;
    const burst = (x: number, y: number, tint: number) => {
      n++;
      const many = 44;
      for (let i = 0; i < many; i++) {
        const a = (i / many) * 6.2832, v = 60 + jitter(i + n * 50, 3) * 120;
        bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, tint: i % 4 ? tint : tint + 1 });
      }
      bits = bits.slice(-500);
    };
    const paint = (s: Stage) => {
      const tints = own ?? s.tints;
      s.ctx.lineCap = "round";
      s.ctx.lineWidth = 2.4;
      for (const r of rockets) {
        s.ctx.globalAlpha = 0.9;
        s.ctx.strokeStyle = tints[r.tint % tints.length]!;
        s.ctx.beginPath();
        s.ctx.moveTo(r.x, r.y);
        s.ctx.lineTo(r.x, r.y + 16);
        s.ctx.stroke();
      }
      for (const b of bits) {
        s.ctx.globalAlpha = Math.max(0, b.life);
        s.ctx.strokeStyle = tints[b.tint % tints.length]!;
        s.ctx.beginPath();
        s.ctx.moveTo(b.x, b.y);
        s.ctx.lineTo(b.x - b.vx * 0.05, b.y - b.vy * 0.05);
        s.ctx.stroke();
      }
      s.ctx.globalAlpha = 1;
    };
    return {
      press: (s, x, y) => {
        if (rockets.length < 8) rockets.push({ x, y: s.h, to: y, tint: n++ });
      },
      frame: (s, _t, dt) => {
        wait -= dt;
        if (wait <= 0) {
          rockets.push({ x: s.w * (0.12 + jitter(n, 13) * 0.76), y: s.h, to: s.h * (0.15 + jitter(n, 17) * 0.4), tint: n });
          n++;
          wait = (0.6 + jitter(n, 19) * 0.8) / Math.max(0.1, rate);
        }
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i]!;
          r.y -= Math.max(90, (r.y - r.to) * 2.6) * dt;
          if (r.y <= r.to) {
            burst(r.x, r.to, r.tint);
            rockets.splice(i, 1);
          }
        }
        const drag = Math.exp(-1.5 * dt);
        for (const b of bits) {
          b.vx *= drag;
          b.vy = b.vy * drag + 60 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.life -= dt * 0.75;
        }
        bits = bits.filter((b) => b.life > 0);
        paint(s);
      },
      still: (s) => {
        bits = [];
        [[0.25, 0.4], [0.55, 0.28], [0.78, 0.5]].forEach(([x, y], i) => burst(s.w * x!, s.h * y!, i));
        for (const b of bits) {
          b.x += b.vx * 0.35;
          b.y += b.vy * 0.35;
          b.life = 0.7;
        }
        paint(s);
      },
    };
  }, [rate, palette]);
  return <Backdrop slot="fireworks" scene={scene} className={className} {...props} />;
}

/* ---- Tunnel ------------------------------------------------------------------ */

export interface TunnelProps extends BackdropProps {
  /** Number of rings. */
  rings?: number;
  speed?: number;
  /** Coloured light rising out of the hole. */
  glow?: boolean;
}

/** Tunnel — rings slide down a hole while bright specks float out of it. It leans a little toward the pointer. */
export function Tunnel({ rings = 18, speed = 1, glow = true, className, ...props }: TunnelProps) {
  const scene = React.useCallback((): Scene => {
    let lean = 0;
    return {
      frame: (s, t, dt) => {
        const { ctx, w, h } = s;
        lean += ((s.at ? s.at.x / w - 0.5 : 0) - lean) * Math.min(1, dt * 3);
        const ring = (z: number) => {
          // z: 0 at the mouth, 1 deep inside
          const k = (1 - z) ** 2.2;
          return { x: w / 2 + lean * w * 0.25 * z, y: h * (0.22 + 0.62 * z ** 0.8), rx: w * (0.07 + 0.62 * k), ry: h * (0.03 + 0.24 * k) };
        };
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = 1.2;
        for (let i = 0; i < rings; i++) {
          const z = (i / rings + (t * 0.05 * speed)) % 1;
          const r = ring(z);
          ctx.globalAlpha = Math.min(1, z * 6) * (1 - z * 0.75);
          ctx.beginPath();
          ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, 0, 6.2832);
          ctx.stroke();
        }
        // the walls: straight threads that follow the rings down
        ctx.globalAlpha = 0.35;
        for (let a = 0; a < 24; a++) {
          ctx.beginPath();
          for (let i = 0; i <= 14; i++) {
            const r = ring(i / 14);
            const x = r.x + Math.cos((a / 24) * 6.2832) * r.rx, y = r.y + Math.sin((a / 24) * 6.2832) * r.ry;
            if (i) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
        for (let i = 0; i < 36; i++) {
          const p = (jitter(i, 3) + t * speed * (0.05 + jitter(i, 5) * 0.08)) % 1;
          const side = (jitter(i, 7) - 0.5) * w * (0.12 + p * 0.5);
          ctx.globalAlpha = Math.sin(p * Math.PI);
          ctx.fillStyle = s.tints[i % 3]!;
          ctx.beginPath();
          ctx.arc(w / 2 + lean * w * 0.25 * (1 - p) + side, h * (0.85 - p * 0.85), 1.4 + jitter(i, 9) * 1.8, 0, 6.2832);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
    };
  }, [rings, speed]);
  return <Backdrop slot="tunnel" scene={scene} under={glow ? <span data-fx="" className="yay-tunnel-glow absolute inset-x-[22%] bottom-[14%] top-0" /> : null} className={cn("text-fg/40", className)} {...props} />;
}

/* ---- PaintBlobs -------------------------------------------------------------- */

export interface PaintBlobsProps extends BackdropProps {
  /** Any CSS colours; the theme's by default. */
  colors?: string[];
  /** 0–1. */
  intensity?: number;
}

const blobInks = ["var(--yay-color-primary)", "var(--yay-color-accent)", "var(--yay-color-success)", "var(--color-sky)", "var(--color-berry)"];

/** PaintBlobs — soft pools of your theme's colours, mixing slowly. One of them follows the pointer. */
export function PaintBlobs({ colors = blobInks, intensity = 0.8, interactive = true, className, style, ...props }: PaintBlobsProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const lead = React.useRef<HTMLSpanElement>(null);
  const calm = useCalm(ref);
  React.useEffect(() => {
    const box = ref.current;
    if (!interactive || calm || !box) return;
    let raf = 0, x = 0.5, y = 0.5, cx = 0.5, cy = 0.5;
    const step = () => {
      cx += (x - cx) * 0.06;
      cy += (y - cy) * 0.06;
      if (lead.current) lead.current.style.translate = `${((cx - 0.5) * box.clientWidth).toFixed(1)}px ${((cy - 0.5) * box.clientHeight).toFixed(1)}px`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.002 ? requestAnimationFrame(step) : 0;
    };
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
      x = (e.clientX - r.left) / Math.max(1, r.width);
      y = (e.clientY - r.top) / Math.max(1, r.height);
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
    };
  }, [interactive, calm]);
  return (
    <div ref={ref} aria-hidden="true" data-slot="paint-blobs" className={cn("pointer-events-none overflow-hidden", className)} style={{ opacity: intensity, ...style }} {...props}>
      <div className="absolute inset-0 blur-[48px]">
        {colors.map((c, i) => (
          <span
            key={i}
            data-fx=""
            className="yay-float absolute aspect-square w-[52%] rounded-full"
            style={{
              background: `radial-gradient(circle in oklab, ${c} 12%, transparent 70%)`,
              left: `${(jitter(i, 3) * 60 - 5).toFixed(1)}%`,
              top: `${(jitter(i, 5) * 70 - 25).toFixed(1)}%`,
              ["--dur" as string]: `${14 + i * 4}s`,
              ["--delay" as string]: `${i * 3}s`,
              ["--dx" as string]: `${i % 2 ? -90 : 110}px`,
              ["--dy" as string]: `${i % 3 ? 60 : -50}px`,
              ["--r0" as string]: "0deg",
              ["--r1" as string]: "0deg",
            }}
          />
        ))}
        {interactive ? (
          <span ref={lead} className="absolute left-[32%] top-[10%] aspect-square w-[36%] rounded-full" style={{ background: `radial-gradient(circle, ${colors[0]} 0%, transparent 68%)` }} />
        ) : null}
      </div>
    </div>
  );
}

/* ---- GradientWash ------------------------------------------------------------ */

export interface GradientWashProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** Any CSS colours; the theme's by default. */
  colors?: string[];
  /** Seconds there and back. */
  duration?: number;
  /** Direction of the colours, in degrees. */
  angle?: number;
}

/** GradientWash — one wide gradient sliding slowly back and forth. The calmest of the backgrounds. */
export function GradientWash({ colors = blobInks, duration = 18, angle = 120, className, style, ...props }: GradientWashProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="gradient-wash"
      data-fx=""
      className={cn("yay-wash pointer-events-none", className)}
      style={{ backgroundImage: `linear-gradient(${angle}deg in oklab, ${colors.join(", ")})`, ["--dur" as string]: `${duration}s`, ...style }}
      {...props}
    />
  );
}
