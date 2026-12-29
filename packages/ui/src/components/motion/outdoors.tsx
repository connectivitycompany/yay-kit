"use client";

import { useCallback } from "react";
import { cn } from "../../lib/cn";
import { Backdrop, type BackdropProps, type Scene, type Stage } from "./backdrops";
import { jitter } from "./hooks";

/*
 * Weather, toys and washing. Same engine as the other backdrops: resting off
 * screen, one still picture in calm mode.
 */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const TAU = Math.PI * 2;

/* ---- Kaleidoscope -------------------------------------------------------------- */

export interface KaleidoscopeProps extends BackdropProps {
  /** Mirrored slices. */
  slices?: number;
}

/** Kaleidoscope — coloured glass between mirrors. The pointer turns the tube; click to shake it. */
export const Kaleidoscope = ({ slices = 12, className, ...props }: KaleidoscopeProps) => {
  const scene = useCallback((): Scene => {
    let seed = 1, turn = 0, jolt = 0;
    const n = Math.max(4, Math.round(slices / 2) * 2), a = TAU / n;
    const paint = (s: Stage) => {
      const { ctx } = s, r = Math.hypot(s.w, s.h) / 2, count = 16;
      for (let k = 0; k < n; k++) {
        ctx.save();
        ctx.translate(s.w / 2, s.h / 2);
        ctx.rotate(k * a);
        if (k % 2) { ctx.rotate(a); ctx.scale(1, -1); }
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, r, -0.004, a + 0.004);
        ctx.clip();
        for (let i = 0; i < count; i++) {
          const j = (q: number) => jitter(i + seed * 31, q), far = r * (0.05 + 0.92 * ((i + j(1)) / count)), spin = turn * (0.3 + 0.5 * j(2)) * (i % 2 ? 1 : -1);
          const t = a / 2 + Math.sin(spin + j(3) * 6) * a * 0.75, size = r * (0.05 + 0.1 * j(4));
          ctx.save();
          ctx.translate(Math.cos(t) * far, Math.sin(t) * far);
          ctx.rotate(spin * 1.4 + j(5) * 6);
          ctx.globalAlpha = i % 4 === 3 ? 0.3 : 0.62;
          ctx.fillStyle = i % 4 === 3 ? s.ink : s.tints[i % 3]!;
          ctx.beginPath();
          const sides = 3 + Math.floor(j(6) * 4);
          for (let p = 0; p < sides; p++) { const q = (p / sides) * TAU, w = size * (p % 2 && sides > 4 ? 0.55 : 1); ctx.lineTo(Math.cos(q) * w, Math.sin(q) * w); }
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    };
    return {
      still: (s) => { turn = 1; paint(s); },
      press: () => { seed++; jolt = 5; },
      frame: (s, _t, dt) => {
        jolt *= Math.exp(-dt * 2.4);
        turn += dt * (0.16 + jolt + (s.at ? ((s.at.x / s.w) * 2 - 1) * 0.7 : 0));
        paint(s);
      },
    };
  }, [slices]);
  return <Backdrop slot="kaleidoscope" scene={scene} className={cn("text-fg", className)} {...props} />;
};

/* ---- Spirograph ---------------------------------------------------------------- */

export interface SpirographProps extends BackdropProps {
  /** Seconds one drawing takes. */
  pace?: number;
}

/** Spirograph — a wheel in a ring draws a flower, waits, and starts another. Click for the next one, there. */
export const Spirograph = ({ pace = 9, className, ...props }: SpirographProps) => {
  const scene = useCallback((): Scene => {
    let seed = 1, t = 0, at: { x: number; y: number } | null = null;
    const gears = () => { const teeth = [[7, 3], [9, 4], [5, 2], [11, 4], [8, 3], [12, 5]][seed % 6]!; return { r: teeth[1]! / teeth[0]!, laps: teeth[1]!, pen: 0.55 + 0.4 * jitter(seed, 2) }; };
    const paint = (s: Stage, part: number, fade: number) => {
      const { ctx } = s, g = gears(), big = Math.min(s.w, s.h) * 0.43, small = big * g.r, all = TAU * g.laps, end = all * part, c = at ?? { x: s.w / 2, y: s.h / 2 };
      const pt = (q: number, pen: number): [number, number] => [c.x + (big - small) * Math.cos(q) + small * pen * Math.cos(((big - small) / small) * q), c.y + (big - small) * Math.sin(q) - small * pen * Math.sin(((big - small) / small) * q)];
      ctx.lineWidth = 2;
      ctx.lineJoin = "round";
      for (let k = 0; k < 3; k++) {
        ctx.globalAlpha = fade * 0.85;
        ctx.strokeStyle = s.tints[(seed + k) % 3]!;
        ctx.beginPath();
        for (let q = 0; q <= end; q += 0.035) ctx.lineTo(...pt(q, g.pen - k * 0.2));
        ctx.stroke();
      }
      if (part >= 1) return;
      // the plastic
      ctx.globalAlpha = fade * 0.4;
      ctx.strokeStyle = ctx.fillStyle = s.ink;
      ctx.beginPath(); ctx.arc(c.x, c.y, big, 0, TAU); ctx.stroke();
      const x = c.x + (big - small) * Math.cos(end), y = c.y + (big - small) * Math.sin(end);
      ctx.beginPath(); ctx.arc(x, y, small, 0, TAU); ctx.stroke();
      const spin = -((big - small) / small) * end;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + Math.cos(spin + i * 1.047) * small * 0.5, y + Math.sin(spin + i * 1.047) * small * 0.5, small * 0.08, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = fade;
      ctx.beginPath(); ctx.arc(...pt(end, g.pen), 4, 0, TAU); ctx.fill();
    };
    return {
      still: (s) => paint(s, 1, 1),
      press: (_s, x, y) => { seed++; t = 0; at = { x, y }; },
      frame: (s, _t, dt) => {
        t += dt;
        const over = t - pace - 2.4;
        if (over > 0.7) { seed++; t = 0; at = null; }
        paint(s, clamp(t / pace, 0, 1), 1 - clamp(over / 0.7, 0, 1));
      },
    };
  }, [pace]);
  return <Backdrop slot="spirograph" scene={scene} className={cn("text-fg", className)} {...props} />;
};

/* ---- Jellyfish ----------------------------------------------------------------- */

export interface JellyfishProps extends BackdropProps { count?: number }

/** Jellyfish — they pulse their way up, trailing ribbons, and swim off when you come close. */
export const Jellyfish = ({ count = 7, className, ...props }: JellyfishProps) => {
  const scene = useCallback((): Scene => {
    type Jelly = { x: number; y: number; vx: number; vy: number; r: number; beat: number; tilt: number; i: number };
    let all: Jelly[] = [];
    const paint = (s: Stage, t: number) => {
      const { ctx } = s;
      for (const j of all) {
        const c = s.tints[j.i % 3]!, squeeze = 0.5 + 0.5 * Math.sin(j.beat), w = j.r * (1.08 - squeeze * 0.26), h = j.r * (0.78 + squeeze * 0.2);
        ctx.save();
        ctx.translate(j.x, j.y);
        ctx.rotate(j.tilt);
        ctx.strokeStyle = c;
        ctx.lineCap = "round";
        for (let k = 0; k < 7; k++) {
          const off = (k - 3) / 3, thick = k % 2 === 0;
          ctx.globalAlpha = thick ? 0.5 : 0.35;
          ctx.lineWidth = thick ? j.r * 0.085 : 1.4;
          ctx.beginPath();
          for (let q = 0; q <= 14; q++) { const d = q / 14; ctx.lineTo(off * w * (0.8 - d * 0.25) + Math.sin(j.beat - d * 5 + k) * j.r * 0.16 * d, d * j.r * (thick ? 1.6 : 2.4) + Math.sin(t + k) * 2); }
          ctx.stroke();
        }
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(-w, 0);
        ctx.bezierCurveTo(-w, -h * 1.35, w, -h * 1.35, w, 0);
        for (let k = 0; k < 5; k++) ctx.quadraticCurveTo(w - (k + 0.5) * w * 0.4, j.r * 0.2, w - (k + 1) * w * 0.4, 0);
        ctx.fill();
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.ellipse(-w * 0.36, -h * 0.58, w * 0.2, h * 0.13, -0.6, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    };
    return {
      layout: (s) => { all = Array.from({ length: count }, (_, i) => ({ x: s.w * ((i + 0.2 + 0.6 * jitter(i, 1)) / count), y: s.h * (0.15 + 0.8 * jitter(i, 2)), vx: 0, vy: 0, r: Math.min(s.h * 0.13, 20 + 26 * jitter(i, 3)), beat: jitter(i, 4) * 6, tilt: 0, i })); },
      still: (s) => paint(s, 1),
      press: (_s, x, y) => { for (const j of all) { const dx = j.x - x, dy = j.y - y, d = Math.hypot(dx, dy) || 1; if (d < 240) { j.vx += (dx / d) * 190; j.vy += (dy / d) * 190; } } },
      frame: (s, t, dt) => {
        for (const j of all) {
          const speed = Math.hypot(j.vx, j.vy);
          j.beat += dt * (1.9 + speed / 55);
          const push = Math.max(0, Math.sin(j.beat)) * 42;
          j.vy -= push * dt;
          j.vx += Math.sin(t * 0.3 + j.i) * 5 * dt;
          if (s.at) { const dx = j.x - s.at.x, dy = j.y - s.at.y, d = Math.hypot(dx, dy) || 1, near = Math.max(0, 1 - d / 150); j.vx += (dx / d) * near * 320 * dt; j.vy += (dy / d) * near * 320 * dt; }
          j.vx *= Math.exp(-dt * 0.9); j.vy *= Math.exp(-dt * 0.9);
          j.x += j.vx * dt; j.y += j.vy * dt;
          j.tilt += (clamp(j.vx / 90, -0.7, 0.7) - j.tilt) * Math.min(1, dt * 3);
          const m = j.r * 2.6;
          if (j.y < -m) { j.y = s.h + j.r; j.x = s.w * jitter(j.i + Math.floor(t), 5); }
          if (j.y > s.h + m) j.y = s.h + j.r;
          if (j.x < -m) j.x = s.w + j.r; else if (j.x > s.w + m) j.x = -j.r;
        }
        paint(s, t);
      },
    };
  }, [count]);
  return <Backdrop slot="jellyfish" scene={scene} className={cn("text-fg", className)} {...props} />;
};

/* ---- WashingLine --------------------------------------------------------------- */

export interface WashingLineProps extends BackdropProps {
  /** Lines across the area. */
  lines?: number;
}

/** WashingLine — shirts, socks and towels on a line. Sweep past and they swing; click for a gust. */
export const WashingLine = ({ lines = 2, className, ...props }: WashingLineProps) => {
  const scene = useCallback((): Scene => {
    type Item = { x: number; row: number; kind: number; a: number; v: number; i: number };
    let all: Item[] = [], was: Stage["at"] = null, gust = 0;
    const lineY = (s: Stage, row: number, x: number) => s.h * ((row + 0.28) / lines) + Math.sin((x / s.w) * Math.PI) * 26;
    const shapes: ((c: CanvasRenderingContext2D, bend: number) => void)[] = [
      (c, b) => { c.moveTo(-22, 0); c.lineTo(-9, 0); c.quadraticCurveTo(0, 9, 9, 0); c.lineTo(22, 0); c.lineTo(40, 20); c.lineTo(27, 30); c.lineTo(23, 24); c.quadraticCurveTo(24 + b * 0.5, 48, 23 + b, 74); c.lineTo(-23 + b, 74); c.quadraticCurveTo(-23 + b * 0.5, 48, -23, 24); c.lineTo(-27, 30); c.lineTo(-40, 20); },
      (c, b) => { c.moveTo(-9, 0); c.lineTo(9, 0); c.lineTo(9 + b * 0.5, 34); c.quadraticCurveTo(28 + b, 38, 26 + b, 47); c.quadraticCurveTo(24 + b, 53, 12 + b, 52); c.lineTo(-3 + b, 50); c.quadraticCurveTo(-9 + b * 0.6, 48, -9 + b * 0.5, 40); },
      (c, b) => { c.moveTo(-27, 0); c.lineTo(27, 0); c.quadraticCurveTo(28 + b * 0.4, 45, 27 + b, 88); c.lineTo(-27 + b, 88); c.quadraticCurveTo(-27 + b * 0.4, 45, -27, 0); },
      (c, b) => { c.moveTo(-20, 0); c.lineTo(20, 0); c.lineTo(23 + b, 84); c.lineTo(5 + b, 84); c.lineTo(0, 28); c.lineTo(-5 + b, 84); c.lineTo(-23 + b, 84); },
    ];
    const paint = (s: Stage) => {
      const { ctx } = s;
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55;
      for (let r = 0; r < lines; r++) { ctx.beginPath(); for (let x = -10; x <= s.w + 20; x += 20) ctx.lineTo(x, lineY(s, r, x)); ctx.stroke(); }
      for (const o of all) {
        ctx.save();
        ctx.translate(o.x, lineY(s, o.row, o.x));
        ctx.rotate(o.a);
        const c = o.i % 4 === 3 ? s.ink : s.tints[o.i % 3]!;
        ctx.globalAlpha = o.i % 4 === 3 ? 0.4 : 0.85;
        ctx.fillStyle = c;
        ctx.beginPath();
        shapes[o.kind]!(ctx, -o.v * 5);
        ctx.closePath();
        ctx.fill();
        if (o.kind === 2 || o.i % 5 === 0) { ctx.clip(); ctx.globalAlpha = 0.4; ctx.fillStyle = "#fff"; for (let k = 0; k < 4; k++) ctx.fillRect(-60, 12 + k * 20, 120, 6); }
        ctx.restore();
        ctx.save();
        ctx.translate(o.x, lineY(s, o.row, o.x));
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#c99a5b";
        for (const p of o.kind === 1 ? [0] : [-15, 15]) ctx.fillRect(p - 2.5, -7 + Math.sin(o.a) * p, 5, 15);
        ctx.restore();
      }
    };
    return {
      layout: (s) => {
        all = [];
        for (let r = 0; r < lines; r++) for (let x = 46 + 30 * jitter(r, 1), i = 0; x < s.w - 20; i++) { const id = r * 40 + i; all.push({ x, row: r, kind: Math.floor(jitter(id, 2) * 4), a: 0, v: 0, i: id }); x += 78 + 34 * jitter(id, 3); }
      },
      still: (s) => { for (const o of all) o.a = 0.05 * Math.sin(o.i); paint(s); },
      press: (_, x) => { gust = 1; for (const o of all) o.v += (o.x > x ? -1 : 1) * 2.4 * Math.exp(-Math.abs(o.x - x) / 260); },
      frame: (s, t, dt) => {
        gust *= Math.exp(-dt);
        const fast = s.at && was && dt ? clamp((s.at.x - was.x) / dt / 260, -5, 5) : 0;
        for (const o of all) {
          const y = lineY(s, o.row, o.x), near = s.at ? Math.max(0, 1 - Math.hypot(s.at.x - o.x, s.at.y - y - 40) / 90) : 0;
          o.v += (-14 * Math.sin(o.a) - 1.5 * o.v + Math.sin(t * 1.3 - o.x / 170 + o.row) * (0.8 + gust * 5) - near * fast * 6) * dt;
          o.a = clamp(o.a + o.v * dt, -1.1, 1.1);
        }
        was = s.at ? { ...s.at } : null;
        paint(s);
      },
    };
  }, [lines]);
  return <Backdrop slot="washing-line" scene={scene} className={cn("text-fg", className)} {...props} />;
};

/* ---- Dandelions ---------------------------------------------------------------- */

export interface DandelionsProps extends BackdropProps { count?: number }

/** Dandelions — brush the clocks and their seeds float off. A new one grows back. Click to blow. */
export const Dandelions = ({ count = 11, className, ...props }: DandelionsProps) => {
  const scene = useCallback((): Scene => {
    type Seed = { a: number; r: number; on: boolean; x: number; y: number; vx: number; vy: number; life: number };
    type Clock = { x: number; tall: number; r: number; sway: number; grown: number; seeds: Seed[]; i: number };
    let all: Clock[] = [], wind = 0;
    const head = (s: Stage, c: Clock) => ({ x: c.x + Math.sin(c.sway) * c.tall * 0.24, y: s.h - c.tall + Math.abs(Math.sin(c.sway)) * 8 });
    const tuft = (ctx: CanvasRenderingContext2D, x: number, y: number, a: number, r: number) => {
      const cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
      ctx.moveTo(x + Math.cos(a) * r * 0.16, y + Math.sin(a) * r * 0.16);
      ctx.lineTo(cx, cy);
      for (let k = -2; k <= 2; k++) { ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a + k * 0.5) * r * 0.24, cy + Math.sin(a + k * 0.5) * r * 0.24); }
    };
    const paint = (s: Stage) => {
      const { ctx } = s;
      ctx.lineCap = "round";
      for (const c of all) {
        const h = head(s, c);
        ctx.globalAlpha = 0.75;
        ctx.strokeStyle = s.tints[2]!;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(c.x, s.h + 4); ctx.quadraticCurveTo(c.x, s.h - c.tall * 0.55, h.x, h.y); ctx.stroke();
        ctx.fillStyle = s.tints[2]!;
        ctx.beginPath(); ctx.ellipse(c.x + 15, s.h - 5, 20, 6, -0.6, 0, TAU); ctx.ellipse(c.x - 13, s.h - 4, 17, 5, 0.7, 0, TAU); ctx.fill();
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = 1.1;
        ctx.globalAlpha = 0.62;
        ctx.beginPath();
        for (const d of c.seeds) if (d.on) tuft(ctx, h.x, h.y, d.a, d.r * c.r * c.grown);
        ctx.stroke();
        for (const d of c.seeds) if (!d.on && d.life > 0) { ctx.globalAlpha = 0.7 * Math.min(1, d.life); ctx.beginPath(); tuft(ctx, d.x, d.y, -Math.PI / 2 + d.vx / 130, c.r * 0.72); ctx.stroke(); }
        ctx.globalAlpha = 1;
        ctx.fillStyle = s.tints[1]!;
        ctx.beginPath(); ctx.arc(h.x, h.y, c.r * 0.15, 0, TAU); ctx.fill();
      }
    };
    const loose = (s: Stage, c: Clock, d: Seed, push: number) => { const h = head(s, c); Object.assign(d, { on: false, x: h.x + Math.cos(d.a) * c.r * 0.6, y: h.y + Math.sin(d.a) * c.r * 0.6, vx: push + Math.cos(d.a) * 26, vy: Math.sin(d.a) * 26 - 16, life: 5 + 3 * jitter(d.a * 99, 2) }); };
    return {
      layout: (s) => {
        const n = Math.min(count, Math.ceil(s.w / 72)); all = Array.from({ length: n }, (_, i) => ({ x: s.w * ((i + 0.15 + 0.7 * jitter(i, 1)) / n), tall: s.h * (0.3 + 0.42 * jitter(i, 2)), r: 24 + 16 * jitter(i, 3), sway: 0, grown: 1, i, seeds: Array.from({ length: 34 }, (_, k) => ({ a: k * 2.39996, r: 0.45 + 0.55 * Math.sqrt((k + 1) / 34), on: true, x: 0, y: 0, vx: 0, vy: 0, life: 0 })) }));
      },
      still: (s) => { const c = all[Math.floor(all.length / 2)]; if (c) c.seeds.forEach((d, k) => { if (k % 4 === 0) { loose(s, c, d, 0); d.x += 30 + 90 * jitter(k, 4); d.y -= 20 + 80 * jitter(k, 5); } }); paint(s); },
      press: (s, x, y) => { wind = x < s.w / 2 ? 1 : -1; for (const c of all) { const h = head(s, c), d = Math.hypot(h.x - x, h.y - y); if (d < 230) c.seeds.forEach((q, k) => { if (q.on && jitter(k + c.i, 6) > d / 260) loose(s, c, q, (h.x > x ? 1 : -1) * (150 - d / 2)); }); } },
      frame: (s, t, dt) => {
        wind *= Math.exp(-dt * 0.8);
        for (const c of all) {
          c.sway += (Math.sin(t * 0.8 + c.i) * 0.22 + wind * 0.8 - c.sway) * Math.min(1, dt * 2);
          c.grown = Math.min(1, c.grown + dt * 0.7);
          const h = head(s, c);
          if (s.at && Math.hypot(s.at.x - h.x, s.at.y - h.y) < c.r * 1.3) for (const d of c.seeds) if (d.on && Math.hypot(h.x + Math.cos(d.a) * c.r * d.r - s.at.x, h.y + Math.sin(d.a) * c.r * d.r - s.at.y) < 15) loose(s, c, d, (h.x - s.at.x) * 1.2 + 14);
          let busy = false;
          for (const d of c.seeds) {
            if (d.on || d.life <= 0) { busy ||= d.on; continue; }
            busy = true;
            d.life -= dt;
            d.vx += (24 + wind * 90 + Math.sin(t * 1.4 + d.a) * 26 - d.vx * 0.5) * dt;
            d.vy += (-13 + Math.sin(t * 2 + d.a * 3) * 22 - d.vy * 0.8) * dt;
            d.x += d.vx * dt; d.y += d.vy * dt;
          }
          if (!busy) { c.grown = 0; for (const d of c.seeds) d.on = true; }
        }
        paint(s);
      },
    };
  }, [count]);
  return <Backdrop slot="dandelions" scene={scene} className={cn("text-fg", className)} {...props} />;
};

/* ---- HotAirBalloons ------------------------------------------------------------ */

export interface HotAirBalloonsProps extends BackdropProps { count?: number }

/** HotAirBalloons — a slow morning launch. Point at one and its burner lights, and up it goes. */
export const HotAirBalloons = ({ count = 7, className, ...props }: HotAirBalloonsProps) => {
  const scene = useCallback((): Scene => {
    type Balloon = { x: number; y: number; v: number; r: number; fire: number; i: number };
    let all: Balloon[] = [];
    const paint = (s: Stage, t: number) => {
      const { ctx } = s;
      for (const b of all) {
        const r = b.r, swing = Math.sin(t * 0.9 + b.i * 2) * 0.05;
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(swing);
        ctx.globalAlpha = 0.45 + 0.55 * clamp(r / 52, 0, 1);
        const skin = () => { ctx.beginPath(); ctx.moveTo(-r * 0.24, r * 1.22); ctx.bezierCurveTo(-r * 0.4, r * 0.82, -r, r * 0.55, -r, -r * 0.05); ctx.bezierCurveTo(-r, -r * 1.35, r, -r * 1.35, r, -r * 0.05); ctx.bezierCurveTo(r, r * 0.55, r * 0.4, r * 0.82, r * 0.24, r * 1.22); ctx.closePath(); };
        ctx.fillStyle = s.tints[b.i % 3]!;
        skin(); ctx.fill();
        ctx.save(); skin(); ctx.clip();
        ctx.fillStyle = b.i % 2 ? "#fff" : s.tints[(b.i + 1) % 3]!;
        ctx.globalAlpha *= 0.8;
        if (b.i % 3 === 1) { ctx.fillRect(-r, -r * 0.32, r * 2, r * 0.34); ctx.fillRect(-r, r * 0.18, r * 2, r * 0.12); }
        else for (const w of [0.62, 0.2]) { ctx.beginPath(); ctx.ellipse(0, -r * 0.02, r * w, r * 1.28, 0, 0, TAU); if (w > 0.5) ctx.ellipse(0, -r * 0.02, r * 0.42, r * 1.28, 0, 0, TAU); ctx.fill("evenodd"); }
        if (b.fire > 0.02) { ctx.globalAlpha = b.fire * 0.4; ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.ellipse(0, r * 0.75, r * 0.7, r * 0.85, 0, 0, TAU); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = s.ink; ctx.lineWidth = Math.max(1, r * 0.025);
        ctx.beginPath(); for (const q of [-1, 1]) { ctx.moveTo(q * r * 0.22, r * 1.22); ctx.lineTo(q * r * 0.15, r * 1.6); } ctx.stroke();
        if (b.fire > 0.05) { ctx.fillStyle = "#ff9f1c"; ctx.beginPath(); ctx.moveTo(-r * 0.07, r * 1.52); ctx.quadraticCurveTo(0, r * (1.4 - b.fire * 0.5 - Math.sin(t * 40) * 0.05), r * 0.07, r * 1.52); ctx.fill(); }
        ctx.fillStyle = "#a9743f";
        ctx.beginPath(); ctx.roundRect(-r * 0.19, r * 1.58, r * 0.38, r * 0.3, r * 0.05); ctx.fill();
        ctx.restore();
      }
    };
    return {
      layout: (s) => { all = Array.from({ length: count }, (_, i) => { const r = Math.min(s.h * 0.15, 20 + 44 * jitter(i, 3)); return { x: s.w * ((i + 0.2 + 0.6 * jitter(i, 1)) / count), y: s.h * (0.12 + 0.72 * jitter(i, 2)), v: 0, r, fire: 0, i }; }).sort((a, b) => a.r - b.r); },
      still: (s) => paint(s, 1),
      press: (_s, x, y) => { for (const b of all) if (Math.hypot(b.x - x, b.y - y) < b.r * 1.7) { b.fire = 1; b.v -= 46; } },
      frame: (s, t, dt) => {
        for (const b of all) {
          const near = s.at && Math.hypot(b.x - s.at.x, b.y + b.r * 0.4 - s.at.y) < b.r * 1.3;
          b.fire += ((near ? 1 : 0) - b.fire) * Math.min(1, dt * (near ? 9 : 2.2));
          b.v += (-5 - b.r * 0.06 - b.fire * 66 - b.v) * dt * 0.9;
          b.y += b.v * dt;
          b.x += (5 + b.r * 0.12 + Math.sin(t * 0.4 + b.i) * 5) * dt;
          if (b.y < -b.r * 2.2) { b.y = s.h + b.r * 1.4; b.x = s.w * jitter(b.i + Math.floor(t), 6); b.v = 0; }
          if (b.x > s.w + b.r * 1.2) b.x = -b.r * 1.2;
        }
        paint(s, t);
      },
    };
  }, [count]);
  return <Backdrop slot="hot-air-balloons" scene={scene} className={cn("text-fg", className)} {...props} />;
};

/* ---- ToyTrain ------------------------------------------------------------------ */

export interface ToyTrainProps extends BackdropProps { cars?: number }

/** ToyTrain — a wooden train on a winding track. It slows down to look at your pointer; click for a whistle of steam. */
export const ToyTrain = ({ cars = 4, className, ...props }: ToyTrainProps) => {
  const scene = useCallback((): Scene => {
    let at = 0, speed = 80, puffs: { x: number; y: number; r: number; life: number }[] = [], due = 0, path: [number, number][] = [], long = 1;
    const pose = (d: number): [number, number, number] => {
      const n = path.length, q = (((d / long) % 1) + 1) % 1 * n, i = Math.floor(q) % n, a = path[i]!, b = path[(i + 1) % n]!, f = q - Math.floor(q);
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
    };
    const paint = (s: Stage) => {
      const { ctx } = s;
      ctx.strokeStyle = s.ink;
      ctx.lineCap = "butt";
      ctx.globalAlpha = 0.26;
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let d = 0; d < long; d += 19) { const [x, y, a] = pose(d); ctx.moveTo(x - Math.sin(a) * 13, y + Math.cos(a) * 13); ctx.lineTo(x + Math.sin(a) * 13, y - Math.cos(a) * 13); }
      ctx.stroke();
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 2;
      for (const o of [-7.5, 7.5]) { ctx.beginPath(); for (let d = 0; d <= long; d += 6) { const [x, y, a] = pose(d); ctx.lineTo(x - Math.sin(a) * o, y + Math.cos(a) * o); } ctx.stroke(); }
      for (let c = cars; c >= 0; c--) {
        const [x, y, a] = pose(at - c * 49);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.globalAlpha = 1;
        ctx.fillStyle = s.ink;
        if (c) ctx.fillRect(14, -1.5, 16, 3);
        ctx.fillStyle = c ? s.tints[c % 3]! : s.tints[0]!;
        ctx.beginPath(); ctx.roundRect(-21, -12, 42, 24, c ? 5 : [5, 12, 12, 5]); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.globalAlpha = 0.85;
        if (!c) { ctx.beginPath(); ctx.roundRect(-17, -8, 13, 16, 3); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = "#23201d"; ctx.beginPath(); ctx.arc(8, 0, 5, 0, TAU); ctx.fill(); }
        else if (c % 2) for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(-11 + k * 11, 0, 4.5, 0, TAU); ctx.fill(); }
        else { ctx.beginPath(); ctx.roundRect(-15, -7, 30, 14, 3); ctx.fill(); }
        ctx.restore();
      }
      ctx.fillStyle = s.ink;
      for (const p of puffs) { ctx.globalAlpha = p.life * 0.28; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill(); }
    };
    return {
      layout: (s) => {
        const rx = s.w * 0.42, ry = s.h * 0.34, raw: [number, number][] = Array.from({ length: 720 }, (_, i) => { const t = (i / 720) * TAU; return [s.w / 2 + Math.cos(t) * rx * (1 + 0.07 * Math.cos(t * 3)), s.h / 2 + Math.sin(t) * ry * (1 + 0.2 * Math.cos(t * 4 + 1))]; });
        // even steps, so the train keeps its speed in the bends
        const sum = [0];
        for (let i = 1; i <= raw.length; i++) { const a = raw[i - 1]!, b = raw[i % raw.length]!; sum.push(sum[i - 1]! + Math.hypot(b[0] - a[0], b[1] - a[1])); }
        long = sum[raw.length]!;
        const n = Math.max(40, Math.round(long / 4));
        let k = 0;
        path = Array.from({ length: n }, (_, i) => { const d = (i / n) * long; while (sum[k + 1]! < d) k++; const a = raw[k]!, b = raw[(k + 1) % raw.length]!, f = (d - sum[k]!) / (sum[k + 1]! - sum[k]! || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; });
        if (!at) at = long * 0.3;
      },
      still: (s) => { const [x, y] = pose(at); puffs = [0, 1, 2].map((k) => ({ x: x - 8 - k * 15, y: y - 16 - k * 13, r: 6 + k * 4, life: 1 - k * 0.25 })); paint(s); },
      press: () => { const [x, y] = pose(at); for (let k = 0; k < 9; k++) puffs.push({ x: x + 14 * (jitter(k, 1) - 0.5), y: y - 8 - k * 3, r: 7 + 6 * jitter(k, 2), life: 1.3 }); speed = 190; },
      frame: (s, _t, dt) => {
        const [x, y] = pose(at), near = s.at ? Math.max(0, 1 - Math.hypot(s.at.x - x, s.at.y - y) / 130) : 0;
        speed += (82 * (1 - near * 0.8) - speed) * Math.min(1, dt * 1.4);
        at = (at + speed * dt) % (long * 1000);
        due -= dt;
        if (due < 0) { due = 0.42; puffs.push({ x, y: y - 4, r: 5, life: 1 }); }
        for (const p of puffs) { p.y -= 24 * dt; p.x += 6 * dt; p.r += 8 * dt; p.life -= 0.55 * dt; }
        puffs = puffs.filter((p) => p.life > 0);
        paint(s);
      },
    };
  }, [cars]);
  return <Backdrop slot="toy-train" scene={scene} className={cn("text-fg", className)} {...props} />;
};

/* ---- PaperSea ------------------------------------------------------------------ */

export interface PaperSeaProps extends BackdropProps {
  /** Sheets of water. */
  layers?: number;
  /** Where the water starts, from 0 at the top to 1. */
  horizon?: number;
}

/** PaperSea — cut-paper waves with a folded boat. The boat comes to your pointer, and a click makes a swell. */
export const PaperSea = ({ layers = 5, horizon = 0.46, className, ...props }: PaperSeaProps) => {
  const scene = useCallback((): Scene => {
    let x = -1, v = 0, swell = { x: 0, t: 9 }, clock = 0;
    const top = (s: Stage, k: number, px: number, t: number) => { const d = px - swell.x, w = swell.t * 210; return s.h * (horizon + ((0.96 - horizon) * k) / layers) + Math.sin(px / (74 + k * 16) + t * (k % 2 ? -0.7 : 0.6) + k * 1.7) * (8 + k * 1.6) - Math.exp(-((Math.abs(d) - w) ** 2) / 2600) * 26 * Math.exp(-swell.t * 1.1); };
    const paint = (s: Stage, t: number) => {
      const { ctx } = s, ride = Math.min(1, layers - 1);
      ctx.globalAlpha = 1;
      ctx.fillStyle = s.tints[1]!;
      ctx.beginPath(); ctx.arc(s.w * 0.78, s.h * horizon - Math.min(s.w, s.h) * 0.05, Math.min(s.w, s.h) * 0.12, 0, TAU); ctx.fill();
      for (let k = 0; k < layers; k++) {
        if (k === ride) {
          const y = top(s, k, x, t), a = Math.atan2(top(s, k, x + 14, t) - top(s, k, x - 14, t), 28) + clamp(v / 700, -0.16, 0.16);
          ctx.save(); ctx.translate(x, y + 5); ctx.rotate(a);
          ctx.globalAlpha = 1;
          ctx.fillStyle = "#fffdf6"; ctx.beginPath(); ctx.moveTo(-20, -15); ctx.lineTo(0, -50); ctx.lineTo(20, -15); ctx.fill();
          ctx.fillStyle = "#e4ddcc"; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(20, -15); ctx.lineTo(0, -15); ctx.fill();
          ctx.fillStyle = "#fffdf6"; ctx.beginPath(); ctx.moveTo(-46, -22); ctx.lineTo(0, -15); ctx.lineTo(46, -22); ctx.lineTo(25, 12); ctx.lineTo(-25, 12); ctx.fill();
          ctx.fillStyle = "#d8cfba"; ctx.beginPath(); ctx.moveTo(0, -15); ctx.lineTo(46, -22); ctx.lineTo(25, 12); ctx.lineTo(0, 12); ctx.fill();
          ctx.restore();
        }
        const water = () => { ctx.beginPath(); ctx.moveTo(-10, s.h + 10); for (let px = -10; px <= s.w + 14; px += 7) ctx.lineTo(px, top(s, k, px, t)); ctx.lineTo(s.w + 20, s.h + 10); ctx.closePath(); };
        // every sheet throws a little shade on the one behind it
        ctx.globalAlpha = 0.16; ctx.fillStyle = "#000"; ctx.save(); ctx.translate(0, -5); water(); ctx.fill(); ctx.restore();
        ctx.globalAlpha = 1; ctx.fillStyle = s.tints[0]!; water(); ctx.fill();
        ctx.globalAlpha = 0.52 * (1 - k / layers); ctx.fillStyle = "#fff"; ctx.fill();
      }
    };
    return {
      layout: (s) => { if (x < 0 || x > s.w) x = s.w * 0.34; },
      still: (s) => paint(s, 2),
      press: (_s, px) => { swell = { x: px, t: 0 }; },
      frame: (s, t, dt) => {
        clock = t;
        swell.t += dt;
        const goal = s.at ? s.at.x : s.w * (0.5 + 0.3 * Math.sin(clock * 0.13));
        v += (clamp((goal - x) * 0.9, -130, 130) - v) * Math.min(1, dt * 1.6);
        x += v * dt;
        paint(s, t);
      },
    };
  }, [layers, horizon]);
  return <Backdrop slot="paper-sea" scene={scene} className={cn("text-fg", className)} {...props} />;
};
