"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { Backdrop, type BackdropProps, type Scene, type Stage } from "./backdrops";
import { jitter } from "./hooks";

/*
 * Small scenes for the space behind your content. They run on the same engine
 * as the other backdrops: resting off screen, one still picture in calm mode.
 */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
/** The shortest way round from one heading to another. */
const veer = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/* ---- Rainfall ------------------------------------------------------------------ */

export interface RainfallProps extends BackdropProps {
  /** Drops per 10,000 square px. */
  density?: number;
  /** Sideways lean, from -1 to 1. */
  wind?: number;
  /** 1 = steady rain. */
  speed?: number;
}

/** Rainfall — rain that lands in little rings. An umbrella opens at the pointer; a click makes a puddle ring. */
export function Rainfall({ density = 7, wind = 0.18, speed = 1, className, ...props }: RainfallProps) {
  const scene = React.useCallback((): Scene => {
    type Drop = { x: number; y: number; far: number; end: number };
    let drops: Drop[] = [], n = 0, open = 0, ux = 0, uy = 0;
    const rings: { x: number; y: number; age: number; size: number }[] = [];
    const floor = (s: Stage, k: number) => s.h * (0.74 + 0.26 * k);
    const fresh = (s: Stage, y?: number): Drop => {
      const k = jitter(n, 1), end = floor(s, jitter(n, 2));
      return { x: jitter(n++, 3) * (s.w + 160) - 80, y: y ?? -20 - 80 * k, far: 0.45 + 0.55 * k, end };
    };
    const ring = (s: Stage, x: number, y: number, age: number, size: number) => {
      s.ctx.globalAlpha = 1 - age;
      s.ctx.beginPath();
      s.ctx.ellipse(x, y, size * (0.2 + age), size * (0.2 + age) * 0.34, 0, 0, Math.PI * 2);
      s.ctx.stroke();
    };
    return {
      layout: (s) => {
        n = 0;
        drops = Array.from({ length: clamp(Math.round((s.w * s.h * density) / 10000), 0, 320) }, (_, i) => fresh(s, jitter(i, 4) * s.h));
      },
      press: (_, x, y) => void rings.push({ x, y, age: 0, size: 90 }, { x, y, age: -0.18, size: 60 }),
      frame: (s, _t, dt) => {
        const { ctx } = s;
        open += ((s.at ? 1 : 0) - open) * Math.min(1, dt * 7);
        if (s.at) [ux, uy] = [s.at.x, s.at.y];
        const r = 62 * open;
        ctx.strokeStyle = s.ink;
        ctx.lineCap = "round";
        drops.forEach((d, i) => {
          const fall = 620 * d.far * speed * dt;
          d.y += fall;
          d.x += fall * wind;
          const dx = d.x - ux, roof = uy - Math.sqrt(Math.max(0, r * r - dx * dx));
          const hit = open > 0.3 && Math.abs(dx) < r && d.y > roof && d.y - fall < uy + 6;
          if (hit || d.y > d.end) {
            if (rings.length < 90) rings.push({ x: d.x, y: hit ? roof : d.end, age: 0, size: hit ? 7 : 16 * d.far });
            drops[i] = fresh(s);
            return;
          }
          const long = 20 * d.far;
          ctx.globalAlpha = 0.25 + 0.6 * d.far;
          ctx.lineWidth = 0.7 + d.far;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - long * wind, d.y - long);
          ctx.stroke();
        });
        ctx.lineWidth = 1.2;
        for (let i = rings.length - 1; i >= 0; i--) {
          const p = rings[i]!;
          p.age += dt * (p.size > 40 ? 0.9 : 2.2);
          if (p.age >= 1) rings.splice(i, 1);
          else if (p.age > 0) ring(s, p.x, p.y, p.age, p.size);
        }
        if (open > 0.02) {
          // the umbrella: a canopy with a scalloped hem, held just above the pointer
          ctx.globalAlpha = Math.min(1, open * 1.4);
          ctx.beginPath();
          ctx.arc(ux, uy, r, Math.PI, 0);
          for (let k = 0; k < 4; k++) ctx.quadraticCurveTo(ux + r - (k + 0.5) * (r / 2), uy - 13 * open, ux + r - (k + 1) * (r / 2), uy);
          ctx.fillStyle = s.tints[0]!;
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ux - r / 2, uy);
          ctx.quadraticCurveTo(ux - r * 0.42, uy - r * 0.8, ux, uy - r);
          ctx.quadraticCurveTo(ux + r * 0.42, uy - r * 0.8, ux + r / 2, uy);
          ctx.quadraticCurveTo(ux + r / 4, uy - 13 * open, ux, uy);
          ctx.quadraticCurveTo(ux - r / 4, uy - 13 * open, ux - r / 2, uy);
          ctx.fillStyle = s.tints[1]!;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
      still: (s) => {
        const { ctx } = s;
        ctx.strokeStyle = s.ink;
        for (const d of drops) {
          ctx.globalAlpha = 0.25 + 0.6 * d.far;
          ctx.lineWidth = 0.7 + d.far;
          ctx.beginPath();
          if (d.y < d.end) {
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d.x - 20 * d.far * wind, d.y - 20 * d.far);
          } else ctx.ellipse(d.x, d.end, 11 * d.far, 4 * d.far, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  }, [density, wind, speed]);
  return <Backdrop slot="rainfall" scene={scene} className={cn("text-fg/45", className)} {...props} />;
}

/* ---- Meadow -------------------------------------------------------------------- */

export interface MeadowProps extends BackdropProps {
  /** How tall the grass grows, as a share of the area. */
  height?: number;
  /** One flower for about every this many blades. 0 for none. */
  flowers?: number;
  /** 1 = a light breeze. */
  wind?: number;
}

/** Meadow — long grass and flowers in a breeze. They part around the pointer, and a click sends seeds up. */
export function Meadow({ height = 0.5, flowers = 9, wind = 1, className, ...props }: MeadowProps) {
  const scene = React.useCallback((): Scene => {
    let blades: { x: number; tall: number; lean: number; bend: number; push: number; bloom: number }[] = [];
    let seeds: { x: number; y: number; vx: number; vy: number; age: number; i: number }[] = [];
    let puff = 0;
    return {
      layout: (s) => {
        const count = Math.min(420, Math.ceil(s.w / 4.5));
        blades = Array.from({ length: count }, (_, i) => {
          const bloom = flowers > 0 && jitter(i, 5) < 1 / flowers;
          return { x: ((i + jitter(i, 1)) / count) * (s.w + 40) - 20, tall: s.h * height * (0.4 + 0.5 * jitter(i, 2) + (bloom ? 0.22 : 0)), lean: jitter(i, 3) * 2 - 1, bend: 0, push: 0, bloom: bloom ? 1 + Math.floor(jitter(i, 6) * 3) : 0 };
        });
      },
      press: (_, x, y) => {
        for (let k = 0; k < 14; k++) {
          const i = puff++;
          seeds.push({ x, y, vx: (jitter(i, 7) - 0.5) * 90, vy: -30 - 80 * jitter(i, 8), age: 0, i });
        }
        seeds = seeds.slice(-84);
      },
      frame: (s, t, dt) => {
        const { ctx } = s;
        ctx.lineCap = "round";
        for (const b of blades) {
          let want = 0;
          if (s.at && s.at.y > s.h - b.tall * 1.25) {
            const d = b.x - s.at.x;
            want = (d < 0 ? -1 : 1) * Math.exp(-(d * d) / 3600);
          }
          // a springy stem: it overshoots a little on the way back
          b.push += ((want - b.bend) * 70 - b.push * 9) * dt;
          b.bend += b.push * dt;
          const gust = Math.sin(t * 1.1 - b.x / 170) * 0.6 + Math.sin(t * 2.3 - b.x / 61 + b.lean) * 0.25;
          const side = b.tall * (b.lean * 0.16 + gust * 0.13 * wind + b.bend * 0.75);
          const tx = b.x + side, ty = s.h - Math.sqrt(Math.max(0, b.tall * b.tall - side * side));
          ctx.globalAlpha = b.bloom ? 1 : 0.55 + 0.45 * Math.abs(b.lean);
          ctx.strokeStyle = b.bloom || b.lean > 0.55 ? s.tints[0]! : s.ink;
          ctx.lineWidth = b.bloom ? 2 : 1.3 + jitter(Math.round(b.x), 4);
          ctx.beginPath();
          ctx.moveTo(b.x, s.h + 4);
          ctx.quadraticCurveTo(b.x + side * 0.15, s.h - b.tall * 0.55, tx, ty);
          ctx.stroke();
          if (!b.bloom) continue;
          ctx.fillStyle = s.tints[b.bloom === 3 ? 2 : 1]!;
          const size = 4.5 + 2.5 * Math.abs(b.lean);
          if (b.bloom === 2) {
            // a tulip
            ctx.beginPath();
            ctx.moveTo(tx - size, ty - size * 1.5);
            ctx.lineTo(tx - size * 0.4, ty - size * 0.7);
            ctx.lineTo(tx, ty - size * 1.7);
            ctx.lineTo(tx + size * 0.4, ty - size * 0.7);
            ctx.lineTo(tx + size, ty - size * 1.5);
            ctx.quadraticCurveTo(tx + size, ty + size * 0.7, tx, ty + size * 0.7);
            ctx.quadraticCurveTo(tx - size, ty + size * 0.7, tx - size, ty - size * 1.5);
            ctx.fill();
          } else {
            // a daisy
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2 + b.lean;
              ctx.beginPath();
              ctx.arc(tx + Math.cos(a) * size * 0.85, ty + Math.sin(a) * size * 0.85, size * 0.55, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = s.tints[0]!;
            ctx.beginPath();
            ctx.arc(tx, ty, size * 0.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = 1.2;
        seeds = seeds.filter((p) => (p.age += dt) < 3.4);
        for (const p of seeds) {
          p.vx += (26 * wind - p.vx) * dt * 0.8;
          p.vy += (-34 - p.vy) * dt;
          p.x += (p.vx + Math.sin(p.age * 3 + p.i) * 12) * dt;
          p.y += p.vy * dt;
          ctx.globalAlpha = Math.min(1, 3.4 - p.age);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + 8);
          ctx.lineTo(p.x, p.y);
          for (const k of [-1, -0.45, 0.45, 1]) {
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + k * 4.5, p.y - 5 + Math.abs(k) * 2.4);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  }, [height, flowers, wind]);
  return <Backdrop slot="meadow" scene={scene} className={cn("text-fg/35", className)} {...props} />;
}

/* ---- PaperPlanes ---------------------------------------------------------------- */

export interface PaperPlanesProps extends BackdropProps {
  /** Planes in the air at the start. */
  count?: number;
  /** 1 = a lazy glide. */
  speed?: number;
}

/** PaperPlanes — folded planes gliding on dashed trails. They swerve around the pointer; click to throw one. */
export function PaperPlanes({ count = 6, speed = 1, className, ...props }: PaperPlanesProps) {
  const scene = React.useCallback((): Scene => {
    type Plane = { x: number; y: number; a: number; i: number; trail: { x: number; y: number }[]; gap: number };
    const long = 46;
    let planes: Plane[] = [], thrown = 0;
    const make = (x: number, y: number, a: number, i: number, tail = 0): Plane => ({ x, y, a, i, gap: 0, trail: Array.from({ length: tail }, (_, k) => ({ x: x - Math.cos(a) * 6 * (tail - k), y: y - Math.sin(a) * 6 * (tail - k) + Math.sin(k / 6 + i) * 5 })) });
    return {
      layout: (s) => {
        if (planes.length) return;
        planes = Array.from({ length: count }, (_, i) => make(s.w * ((i + 0.2 + 0.6 * jitter(i, 1)) / count), s.h * (0.12 + 0.76 * jitter(i, 2)), (i % 2 ? Math.PI : 0) + (jitter(i, 3) - 0.5) * 0.9, i, long));
        thrown = count;
      },
      press: (_, x, y) => {
        planes.push(make(x, y, jitter(thrown, 4) * Math.PI * 2, thrown));
        thrown++;
        if (planes.length > count + 10) planes.splice(count, 1);
      },
      frame: (s, t, dt) => {
        const { ctx } = s;
        for (const p of planes) {
          let turn = Math.sin(t * 0.7 + p.i * 2.4) * 0.5 + Math.sin(t * 0.31 + p.i) * 0.35;
          if (s.at) {
            const d = Math.hypot(p.x - s.at.x, p.y - s.at.y);
            if (d < 130) turn += clamp(veer(p.a, Math.atan2(p.y - s.at.y, p.x - s.at.x)), -1, 1) * 5 * (1 - d / 130);
          }
          p.a += turn * dt * speed;
          const go = (64 + 26 * jitter(p.i, 5)) * speed * dt;
          p.x += Math.cos(p.a) * go;
          p.y += Math.sin(p.a) * go;
          p.gap += go;
          if (p.gap > 6) {
            p.gap = 0;
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > long) p.trail.shift();
          }
          // well out of sight, trail and all: come back in from the far side
          const out = long * 6 + 30;
          if (p.x < -out || p.x > s.w + out || p.y < -out || p.y > s.h + out) {
            const side = p.i % 2 ? 1 : 0;
            Object.assign(p, make(side ? s.w + 24 : -24, s.h * (0.15 + 0.7 * jitter(Math.floor(t) + p.i, 6)), side ? Math.PI : 0, p.i));
          }

          ctx.strokeStyle = s.ink;
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([6, 7]);
          ctx.beginPath();
          p.trail.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y)));
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.a);
          // banks into the turn, so one wing narrows
          const bank = clamp(turn * 0.45, -0.7, 0.7), tint = s.tints[p.i % s.tints.length]!;
          ctx.globalAlpha = 1;
          ctx.fillStyle = tint;
          for (const wing of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(18, 0);
            ctx.lineTo(-13, wing * 13 * (1 + wing * bank));
            ctx.lineTo(-7, 0);
            ctx.fill();
          }
          // the fold underneath, in its own shade
          ctx.fillStyle = "rgb(0 0 0 / 0.28)";
          ctx.beginPath();
          ctx.moveTo(18, 0);
          ctx.lineTo(-13, 5 - bank * 6);
          ctx.lineTo(-7, 0);
          ctx.fill();
          ctx.restore();
        }
      },
    };
  }, [count, speed]);
  return <Backdrop slot="paper-planes" scene={scene} className={cn("text-fg/35", className)} {...props} />;
}

/* ---- KoiPond -------------------------------------------------------------------- */

export interface KoiPondProps extends BackdropProps {
  count?: number;
  /** 1 = unhurried. */
  speed?: number;
}

const BONES = 9;
const girth = [6, 8.5, 9.5, 9.2, 8, 6.4, 4.7, 3.2, 2];

/** KoiPond — fish that come over to see the pointer. Click the water and they dart away from the ring. */
export function KoiPond({ count = 7, speed = 1, className, ...props }: KoiPondProps) {
  const scene = React.useCallback((): Scene => {
    type Fish = { a: number; i: number; big: number; fear: number; away: number; spine: { x: number; y: number }[] };
    let fish: Fish[] = [];
    let rings: { x: number; y: number; age: number }[] = [];
    let drip = 1;
    return {
      layout: (s) => {
        if (fish.length) {
          // the pond changed size: nobody gets left on the bank
          for (const f of fish) {
            const dx = clamp(f.spine[0]!.x, 0, s.w) - f.spine[0]!.x, dy = clamp(f.spine[0]!.y, 0, s.h) - f.spine[0]!.y;
            for (const b of f.spine) [b.x, b.y] = [b.x + dx, b.y + dy];
          }
          return;
        }
        fish = Array.from({ length: count }, (_, i) => {
          const big = 0.75 + 0.6 * jitter(i, 1), a = jitter(i, 2) * Math.PI * 2;
          const x = s.w * ((i + 0.5) / count), y = s.h * (0.18 + 0.64 * jitter(i, 3));
          return { a, i, big, fear: 0, away: 0, spine: Array.from({ length: BONES }, (_, k) => ({ x: x - Math.cos(a + k * 0.07) * k * 7 * big, y: y - Math.sin(a + k * 0.07) * k * 7 * big })) };
        });
      },
      press: (_, x, y) => {
        rings.push({ x, y, age: 0 }, { x, y, age: -0.25 });
        for (const f of fish) {
          const d = Math.hypot(f.spine[0]!.x - x, f.spine[0]!.y - y);
          if (d < 260) {
            f.fear = 1;
            f.away = Math.atan2(f.spine[0]!.y - y, f.spine[0]!.x - x);
          }
        }
      },
      frame: (s, t, dt) => {
        const { ctx } = s;
        // now and then something touches the surface
        drip -= dt;
        if (drip < 0) {
          const k = Math.floor(t * 10);
          drip = 1.6 + 2 * jitter(k, 9);
          rings.push({ x: jitter(k, 7) * s.w, y: jitter(k, 8) * s.h, age: 0.35 });
        }
        rings = rings.filter((r) => (r.age += dt * 0.55) < 1).slice(-24);
        ctx.strokeStyle = s.ink;
        ctx.lineWidth = 1.5;
        for (const r of rings) {
          if (r.age <= 0) continue;
          ctx.globalAlpha = 1 - r.age;
          ctx.beginPath();
          ctx.arc(r.x, r.y, 8 + r.age * 78, 0, Math.PI * 2);
          ctx.stroke();
        }

        for (const f of fish) {
          const head = f.spine[0]!;
          f.fear = Math.max(0, f.fear - dt * 0.7);
          let turn = Math.sin(t * 0.5 + f.i * 1.9) * 0.45;
          const edge = Math.min(70, s.h * 0.2);
          if (f.fear) turn += clamp(veer(f.a, f.away), -1, 1) * 4 * f.fear;
          if (head.x < edge || head.x > s.w - edge || head.y < edge || head.y > s.h - edge) turn += clamp(veer(f.a, Math.atan2(s.h / 2 - head.y, s.w / 2 - head.x)), -1, 1) * 0.95;
          else if (s.at && !f.fear) {
            const d = Math.hypot(s.at.x - head.x, s.at.y - head.y);
            if (d < 300 && d > 34) turn += clamp(veer(f.a, Math.atan2(s.at.y - head.y, s.at.x - head.x)), -1, 1) * 0.8;
          }
          f.a += turn * dt * speed;
          const pace = (30 + 14 * jitter(f.i, 4)) * speed * (1 + f.fear * 5);
          const wag = f.a + Math.sin(t * (4 + f.fear * 9) + f.i) * 0.22;
          head.x += Math.cos(wag) * pace * dt;
          head.y += Math.sin(wag) * pace * dt;
          // each bone follows the one in front, always the same distance behind
          for (let k = 1; k < BONES; k++) {
            const lead = f.spine[k - 1]!, b = f.spine[k]!, a = Math.atan2(b.y - lead.y, b.x - lead.x);
            b.x = lead.x + Math.cos(a) * 7 * f.big;
            b.y = lead.y + Math.sin(a) * 7 * f.big;
          }

          const tint = s.tints[f.i % s.tints.length]!, patch = s.tints[(f.i + 1) % s.tints.length]!;
          const at = (k: number) => f.spine[k]!;
          const fin = (k: number, side: number, len: number, spread: number) => {
            const a = Math.atan2(at(k).y - at(k - 1).y, at(k).x - at(k - 1).x);
            const flap = Math.sin(t * 3 + f.i + side) * 0.18;
            const ox = at(k).x + Math.cos(a + (side * Math.PI) / 2) * girth[k]! * 0.7 * f.big, oy = at(k).y + Math.sin(a + (side * Math.PI) / 2) * girth[k]! * 0.7 * f.big;
            const tip = a + side * (spread + flap), l = len * f.big;
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.quadraticCurveTo(ox + Math.cos(tip + side * 0.5) * l, oy + Math.sin(tip + side * 0.5) * l, ox + Math.cos(tip) * l * 1.1, oy + Math.sin(tip) * l * 1.1);
            ctx.quadraticCurveTo(ox + Math.cos(a) * l * 0.6, oy + Math.sin(a) * l * 0.6, ox, oy);
            ctx.fill();
          };
          ctx.fillStyle = tint;
          ctx.globalAlpha = 0.5;
          for (const side of [-1, 1]) {
            fin(2, side, 17, 0.75);
            fin(5, side, 10, 0.6);
            fin(BONES - 1, side, 20, 0.3);
          }
          ctx.globalAlpha = 1;
          // one smooth outline down one side of the spine and back up the other
          const shape = (from: number, to: number, slim: number) => {
            const left: [number, number][] = [], right: [number, number][] = [];
            for (let k = from; k <= to; k++) {
              const p = at(Math.max(0, k - 1)), q = at(Math.min(BONES - 1, k + 1)), a = Math.atan2(p.y - q.y, p.x - q.x), r = girth[k]! * slim * f.big;
              if (k === from) left.push([at(k).x + Math.cos(a) * r * 1.5, at(k).y + Math.sin(a) * r * 1.5]);
              left.push([at(k).x + Math.sin(a) * r, at(k).y - Math.cos(a) * r]);
              right.unshift([at(k).x - Math.sin(a) * r, at(k).y + Math.cos(a) * r]);
              if (k === to) left.push([at(k).x - Math.cos(a) * r * 1.5, at(k).y - Math.sin(a) * r * 1.5]);
            }
            const all = [...left, ...right], mid = (i: number): [number, number] => {
              const [m, n] = [all[i % all.length]!, all[(i + 1) % all.length]!];
              return [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2];
            };
            ctx.beginPath();
            ctx.moveTo(...mid(all.length - 1));
            all.forEach((p, i) => ctx.quadraticCurveTo(...p, ...mid(i)));
            ctx.fill();
          };
          ctx.fillStyle = tint;
          shape(0, BONES - 1, 1);
          ctx.fillStyle = patch;
          shape(1 + (f.i % 2), 3 + (f.i % 2), 0.72);
          shape(6, 7, 0.75);
        }
        ctx.globalAlpha = 1;
      },
    };
  }, [count, speed]);
  return <Backdrop slot="koi-pond" scene={scene} className={cn("text-fg/30", className)} {...props} />;
}

/* ---- HarpStrings ----------------------------------------------------------------- */

export interface HarpStringsProps extends BackdropProps {
  /** How many strings. */
  count?: number;
  /** 1 = a slow swell. */
  speed?: number;
}

/** HarpStrings — a sheet of fine lines in a slow swell. Drag the pointer across and you pluck them. */
export function HarpStrings({ count = 42, speed = 1, className, ...props }: HarpStringsProps) {
  const scene = React.useCallback((): Scene => {
    const plucks = new Map<number, { x: number; age: number; hard: number }>();
    let was: { x: number; y: number } | null = null;
    const sheet = (s: Stage, i: number, x: number, t: number) => {
      const u = i / Math.max(1, count - 1), k = x / Math.max(1, s.w);
      const body = Math.sin(k * 3.6 + t * 0.32 + u * 1.5) * 0.6 + Math.sin(k * 6.8 - t * 0.21 + u * 3.1) * 0.26;
      // the lines gather in the middle of the sheet and open again
      const gather = 0.46 + 0.34 * Math.sin(k * 4.4 - t * 0.17 + 0.6);
      return s.h * (0.5 + body * 0.2 + (u - 0.5) * gather * 1.15);
    };
    const pluck = (i: number, x: number, hard: number) => plucks.set(i, { x, age: 0, hard });
    return {
      press: (s, x, y) => {
        for (let i = 0; i < count; i++) pluck(i, x, 20 * Math.exp(-Math.abs(i / count - y / s.h) * 5));
      },
      frame: (s, time, dt) => {
        const { ctx } = s, t = time * speed;
        if (s.at && was) {
          for (let i = 0; i < count; i++) {
            const y = sheet(s, i, s.at.x, t);
            if (was.y > y !== s.at.y > y) pluck(i, s.at.x, Math.min(15, 5 + Math.abs(s.at.y - was.y) * 0.4));
          }
        }
        was = s.at && { ...s.at };
        for (const [i, p] of plucks) if ((p.age += dt) > 1.8) plucks.delete(i);
        for (let i = 0; i < count; i++) {
          const p = plucks.get(i), loud = p ? Math.exp(-p.age * 2.6) : 0;
          const strong = i % 7 === 3;
          ctx.strokeStyle = p || strong ? s.tints[strong ? 0 : 1]! : s.ink;
          ctx.globalAlpha = p ? Math.max(strong ? 0.9 : 0.55, loud) : strong ? 0.9 : 0.75;
          ctx.lineWidth = strong ? 1.6 : 1;
          ctx.beginPath();
          for (let x = 0; x <= s.w + 8; x += 8) {
            let y = sheet(s, i, x, t);
            if (p) y += p.hard * loud * Math.sin(p.age * 42) * (x < p.x ? x / Math.max(1, p.x) : (s.w - x) / Math.max(1, s.w - p.x));
            if (x) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  }, [count, speed]);
  return <Backdrop slot="harp-strings" scene={scene} className={cn("text-fg/30", className)} {...props} />;
}

/* ---- Skyline --------------------------------------------------------------------- */

export interface SkylineProps extends BackdropProps {
  /** Width of one bar and its gap, in px. */
  bar?: number;
  /** How tall the bars can grow, as a share of the area. */
  height?: number;
  /** 1 = a calm market. */
  speed?: number;
}

/** Skyline — a row of slim bars that rises and falls like a quiet chart. Bars grow at the pointer; a click sends a wave. */
export function Skyline({ bar = 11, height = 0.62, speed = 1, className, ...props }: SkylineProps) {
  const scene = React.useCallback((): Scene => {
    let tall = new Float32Array(0), warm = new Float32Array(0);
    const waves: { x: number; age: number }[] = [];
    return {
      layout: (s) => {
        const n = Math.ceil(s.w / bar);
        if (n === tall.length) return;
        tall = new Float32Array(n).fill(-1);
        warm = new Float32Array(n);
      },
      press: (_, x) => void waves.push({ x, age: 0 }),
      frame: (s, time, dt) => {
        const { ctx } = s, t = time * speed, w = Math.max(2, bar * 0.62), max = s.h * height;
        for (const v of waves) v.age += dt;
        while (waves[0] && waves[0].age > 2.6) waves.shift();
        for (let i = 0; i < tall.length; i++) {
          const x = i * bar + bar / 2;
          const slow = 0.5 + 0.27 * Math.sin(i * 0.071 + t * 0.35) + 0.16 * Math.sin(i * 0.19 - t * 0.27 + 2);
          let want = max * clamp(slow * (0.62 + 0.38 * jitter(i, 3)) + 0.05 * Math.sin(t * 1.3 + i * 1.7), 0.05, 1), heat = 0;
          if (s.at) heat = Math.exp(-((x - s.at.x) ** 2) / 4200);
          for (const v of waves) heat = Math.max(heat, Math.exp(-((Math.abs(x - v.x) - v.age * 420) ** 2) / 2200) * (1 - v.age / 2.6));
          want = Math.min(s.h * 0.94, want + max * 0.36 * heat);
          tall[i] = tall[i]! < 0 ? want : tall[i]! + (want - tall[i]!) * Math.min(1, dt * 9);
          warm[i] = warm[i]! + (heat - warm[i]!) * Math.min(1, dt * 9);
          const h = tall[i]!, top = s.h - h;
          ctx.fillStyle = s.ink;
          ctx.globalAlpha = 0.6;
          ctx.fillRect(x - w / 2, top, w, h);
          if (warm[i]! > 0.02) {
            ctx.fillStyle = s.tints[0]!;
            ctx.globalAlpha = warm[i]!;
            ctx.fillRect(x - w / 2, top, w, h);
          }
          // every bar has a cap, so the outline reads as one line
          ctx.globalAlpha = 1;
          ctx.fillStyle = s.tints[warm[i]! > 0.4 ? 1 : 0]!;
          ctx.fillRect(x - w / 2, top - 5, w, 2.5);
        }
      },
    };
  }, [bar, height, speed]);
  return <Backdrop slot="skyline" scene={scene} className={cn("text-fg/15", className)} {...props} />;
}

/* ---- Circuit ----------------------------------------------------------------------- */

export interface CircuitProps extends BackdropProps {
  /** Distance between neighbouring tracks, in px. */
  cell?: number;
  /** 1 = steady traffic. */
  speed?: number;
}

/** Circuit — board tracks with signals running along them. Tracks light up near the pointer; click to send a burst. */
export function Circuit({ cell = 22, speed = 1, className, ...props }: CircuitProps) {
  const scene = React.useCallback((): Scene => {
    type Track = { pts: [number, number][]; long: number };
    let tracks: Track[] = [];
    let signals: { on: number; at: number; pace: number; tint: number }[] = [];
    let next = 0, n = 0;
    const ways = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;
    const spot = (track: Track, at: number): [number, number] => {
      let left = clamp(at, 0, track.long);
      for (let k = 1; k < track.pts.length; k++) {
        const [a, b] = [track.pts[k - 1]!, track.pts[k]!], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (left <= d) return [a[0] + ((b[0] - a[0]) * left) / d, a[1] + ((b[1] - a[1]) * left) / d];
        left -= d;
      }
      return track.pts.at(-1)!;
    };
    const send = (on: number, back = false) => {
      const pace = (110 + 90 * jitter(n, 5)) * (back ? -1 : 1);
      signals.push({ on, at: back ? tracks[on]!.long + 40 : -0, pace, tint: Math.floor(jitter(n++, 6) * 3) });
    };
    return {
      layout: (s) => {
        const cols = Math.ceil(s.w / cell) + 1, rows = Math.ceil(s.h / cell) + 1, used = new Set<number>();
        const free = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && !used.has(y * cols + x);
        tracks = [];
        signals = [];
        // walk from free spot to free spot, mostly straight, never crossing another track
        for (let i = 0; i < Math.min(900, cols * rows); i++) {
          let x = Math.floor(jitter(i, 1) * cols), y = Math.floor(jitter(i, 2) * rows), way = Math.floor(jitter(i, 3) * 4) * 2;
          if (!free(x, y)) continue;
          const path: [number, number][] = [[x, y]], mine = [y * cols + x], length = 5 + Math.floor(jitter(i, 4) * 13);
          for (let k = 0; k < length; k++) {
            const bend = jitter(i * 31 + k, 7);
            const tries = bend < 0.16 ? [way + 1, way, way - 1] : bend < 0.32 ? [way - 1, way, way + 1] : [way, way + 1, way - 1];
            const go = tries.map((v) => (v + 8) % 8).find((v) => {
              const [dx, dy] = ways[v]!;
              const at = (y + dy) * cols + x + dx;
              return free(x + dx, y + dy) && !mine.includes(at) && !(dx && dy && used.has(y * cols + x + dx) && used.has((y + dy) * cols + x));
            });
            if (go === undefined) break;
            way = go;
            x += ways[go]![0];
            y += ways[go]![1];
            path.push([x, y]);
            mine.push(y * cols + x);
          }
          if (path.length < 4) continue;
          mine.forEach((m) => used.add(m));
          const pts = path.map(([a, b]) => [a * cell, b * cell] as [number, number]);
          tracks.push({ pts, long: pts.reduce((sum, p, k) => (k ? sum + Math.hypot(p[0] - pts[k - 1]![0], p[1] - pts[k - 1]![1]) : 0), 0) });
        }
        // some already on their way, so the still picture isn't empty
        for (let k = 0; k < Math.min(12, tracks.length); k++) {
          send(Math.floor(jitter(k, 8) * tracks.length));
          signals.at(-1)!.at = tracks[signals.at(-1)!.on]!.long * jitter(k, 9);
        }
      },
      press: (_, x, y) =>
        tracks
          .map((track, i) => ({ i, d: Math.min(...track.pts.map((p) => Math.hypot(p[0] - x, p[1] - y))) }))
          .sort((a, b) => a.d - b.d)
          .slice(0, 9)
          .forEach(({ i }, k) => send(i, k % 2 === 1)),
      frame: (s, t, dt) => {
        const { ctx } = s;
        ctx.lineCap = ctx.lineJoin = "round";
        const draw = (track: Track) => {
          ctx.beginPath();
          track.pts.forEach((p, k) => (k ? ctx.lineTo(...p) : ctx.moveTo(...p)));
          ctx.stroke();
          for (const p of [track.pts[0]!, track.pts.at(-1)!]) {
            ctx.beginPath();
            ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2);
            ctx.stroke();
          }
        };
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = s.ink;
        tracks.forEach(draw);
        if (s.at) {
          // the same tracks again in colour, lit from the pointer
          const glow = ctx.createRadialGradient(s.at.x, s.at.y, 0, s.at.x, s.at.y, 170);
          glow.addColorStop(0, s.tints[0]!);
          glow.addColorStop(1, "transparent");
          ctx.strokeStyle = glow;
          ctx.lineWidth = 1.8;
          for (const track of tracks) if (track.pts.some((p) => Math.hypot(p[0] - s.at!.x, p[1] - s.at!.y) < 190)) draw(track);
        }
        next -= dt * speed;
        if (next < 0 && dt && tracks.length) {
          next = 0.16;
          if (signals.length < 26) send(Math.floor(jitter(Math.floor(t * 60), 10) * tracks.length), jitter(n, 11) > 0.5);
        }
        signals = signals.filter((g) => (g.at += g.pace * dt * speed) > -40 && g.at < tracks[g.on]!.long + 40);
        for (const g of signals) {
          const track = tracks[g.on]!, tail = Math.sign(g.pace) * -1;
          ctx.strokeStyle = ctx.fillStyle = s.tints[g.tint]!;
          ctx.lineWidth = 2.4;
          for (let k = 0; k < 6; k++) {
            const a = g.at + tail * k * 6, b = a + tail * 6;
            if (Math.max(a, b) < 0 || Math.min(a, b) > track.long) continue;
            ctx.globalAlpha = 1 - k / 6;
            ctx.beginPath();
            ctx.moveTo(...spot(track, a));
            ctx.lineTo(...spot(track, b));
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          if (g.at >= 0 && g.at <= track.long) {
            ctx.beginPath();
            ctx.arc(...spot(track, g.at), 2.8, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      },
    };
  }, [cell, speed]);
  return <Backdrop slot="circuit" scene={scene} className={cn("text-fg/20", className)} {...props} />;
}

/* ---- Blueprint ---------------------------------------------------------------------- */

export interface BlueprintProps extends BackdropProps {
  /** Roughly how wide a room is, in px. */
  room?: number;
  /** What one metre measures on screen, in px. */
  metre?: number;
  /** The unit after each number. */
  unit?: string;
}

/** Blueprint — a floor plan that draws itself. Point at a room to measure it; click for a new plan. */
export function Blueprint({ room = 190, metre = 38, unit = "m", className, ...props }: BlueprintProps) {
  const scene = React.useCallback((): Scene => {
    type Room = { x: number; y: number; w: number; h: number; lit: number };
    type Wall = { x: number; y: number; long: number; down: boolean; door: number; flip: boolean; from: number };
    let rooms: Room[] = [], walls: Wall[] = [], plan = 1, born = 0, now = 0, font = "";
    const DOOR = 34;
    const draft = (s: Stage) => {
      rooms = [];
      walls = [];
      let k = 0;
      const split = (x: number, y: number, w: number, h: number, depth: number) => {
        const down = w > h * 1.05, long = down ? w : h;
        if (long < room * 1.45 || depth > 6) return void rooms.push({ x, y, w, h, lit: 0 });
        const cut = Math.round((long * (0.36 + 0.28 * jitter(k++, plan))) / 10) * 10;
        walls.push(down ? { x: x + cut, y, long: h, down, door: 0, flip: jitter(k, plan + 40) > 0.5, from: depth * 0.32 } : { x, y: y + cut, long: w, down, door: 0, flip: jitter(k, plan + 40) > 0.5, from: depth * 0.32 });
        if (down) {
          split(x, y, cut, h, depth + 1);
          split(x + cut, y, w - cut, h, depth + 1);
        } else {
          split(x, y, w, cut, depth + 1);
          split(x, y + cut, w, h - cut, depth + 1);
        }
      };
      split(-24, -24, s.w + 48, s.h + 48, 0);
      // a door goes where no other wall meets this one
      walls.forEach((a, i) => {
        const taken = walls.filter((b) => b.down !== a.down).flatMap((b) => {
          const touches = a.down ? b.x === a.x || b.x + b.long === a.x : b.y === a.y || b.y + b.long === a.y;
          return touches ? [a.down ? b.y - a.y : b.x - a.x] : [];
        });
        for (let n = 0; n < 24; n++) {
          const at = 16 + jitter(i * 24 + n, plan + 9) * Math.max(0, a.long - DOOR - 32);
          a.door = -1;
          if (a.long > DOOR + 40 && taken.every((v) => v < at - 10 || v > at + DOOR + 10)) {
            a.door = at;
            break;
          }
        }
      });
    };
    return {
      layout: (s) => {
        font = getComputedStyle(s.ctx.canvas).fontFamily;
        draft(s);
      },
      press: (s) => {
        plan++;
        born = now;
        draft(s);
      },
      frame: (s, t, dt) => {
        now = t;
        const { ctx } = s, age = t - born;
        ctx.strokeStyle = ctx.fillStyle = s.ink;
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.28;
        ctx.beginPath();
        for (let x = 0.5; x < s.w; x += metre / 2) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, s.h);
        }
        for (let y = 0.5; y < s.h; y += metre / 2) {
          ctx.moveTo(0, y);
          ctx.lineTo(s.w, y);
        }
        ctx.stroke();

        for (const r of rooms) {
          const here = !!s.at && s.at.x > r.x && s.at.x < r.x + r.w && s.at.y > r.y && s.at.y < r.y + r.h;
          r.lit += ((here ? 1 : 0) - r.lit) * Math.min(1, dt * 8);
          if (r.lit < 0.02) continue;
          ctx.fillStyle = s.tints[1]!;
          ctx.globalAlpha = r.lit * 0.2;
          ctx.fillRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
        }

        for (const a of walls) {
          const k = clamp((age - a.from) / 0.9, 0, 1), done = a.long * (1 - (1 - k) ** 3);
          if (!done) continue;
          ctx.save();
          ctx.translate(a.x, a.y);
          if (a.down) ctx.transform(0, 1, 1, 0, 0, 0);
          ctx.strokeStyle = s.ink;
          ctx.globalAlpha = 1;
          ctx.lineWidth = 1.4;
          // a wall is two lines, closed off on both sides of the door
          for (const [from, to] of a.door < 0 ? [[0, a.long]] : [[0, a.door], [a.door + DOOR, a.long]]) {
            const end = Math.min(to!, done);
            if (end > from!) ctx.strokeRect(from!, -3, end - from!, 6);
          }
          if (a.door >= 0 && done > a.door + DOOR) {
            const side = a.flip ? 1 : -1;
            ctx.strokeStyle = s.tints[0]!;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(a.door, side * 3);
            ctx.lineTo(a.door, side * (DOOR + 3));
            if (a.flip) ctx.arc(a.door, 3, DOOR, Math.PI / 2, 0, true);
            else ctx.arc(a.door, -3, DOOR, -Math.PI / 2, 0);
            ctx.stroke();
          }
          ctx.restore();
        }

        // the measuring lines of the room you point at
        for (const r of rooms) {
          if (r.lit < 0.02) continue;
          const x1 = Math.max(6, r.x + 6), x2 = Math.min(s.w - 6, r.x + r.w - 6), y1 = Math.max(6, r.y + 6), y2 = Math.min(s.h - 6, r.y + r.h - 6);
          const y = y1 + 15, x = x1 + 15;
          ctx.globalAlpha = r.lit;
          ctx.strokeStyle = ctx.fillStyle = s.tints[0]!;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (const [a, b, c, d] of [[x1, y, x2, y], [x, y1, x, y2]] as const) {
            ctx.moveTo(a, b);
            ctx.lineTo(c, d);
          }
          for (const [a, b] of [[x1, y], [x2, y], [x, y1], [x, y2]] as const) {
            ctx.moveTo(a - 4, b + 4);
            ctx.lineTo(a + 4, b - 4);
          }
          ctx.stroke();
          ctx.font = `600 12px ${font}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "bottom";
          const size = (px: number) => `${(px / metre).toFixed(1)} ${unit}`;
          ctx.fillText(size(r.w), (x1 + x2) / 2 + 12, y + 17);
          ctx.save();
          ctx.translate(x + 17, (y1 + y2) / 2 + 12);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText(size(r.h), 0, 0);
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      },
    };
  }, [room, metre, unit]);
  return <Backdrop slot="blueprint" scene={scene} className={cn("text-fg/35", className)} {...props} />;
}
