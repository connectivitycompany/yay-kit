"use client";

import { useCallback } from "react";
import { cn } from "../../lib/cn";
import { Backdrop, type BackdropProps, type Scene, type Stage } from "./backdrops";
import { jitter } from "./hooks";

/*
 * Things you'd want to touch, laid out behind your content. Same engine as the
 * other backdrops: resting off screen, one still picture in calm mode.
 */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/* ---- Dominoes ------------------------------------------------------------------ */

export interface DominoesProps extends BackdropProps {
  /** Space between rows in px. */
  row?: number;
}

/** Dominoes — rows of tiles. Brush one with the pointer and the rest go down; then they stand up again. */
export const Dominoes = ({ row = 62, className, ...props }: DominoesProps) => {
  const scene = useCallback((): Scene => {
    type Tile = { a: number; v: number; dir: number; down: number };
    const gap = 17, tall = 36, wide = 7;
    let rows: Tile[][] = [], next = 0.8, k = 0, was: Stage["at"] = null;
    const push = (r: Tile[] | undefined, i: number, dir: number, v = 1.4) => {
      const d = r?.[i];
      if (d && !d.dir && Math.abs(d.a) < 0.02) Object.assign(d, { dir, v, down: 0 });
    };
    const base = (s: Stage, r: number) => s.h - 14 - (rows.length - 1 - r) * row;
    const paint = (s: Stage) => {
      const { ctx } = s;
      rows.forEach((r, y) => {
        const b = base(s, y);
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = s.ink;
        ctx.fillRect(0, b, s.w, 2);
        r.forEach((d, i) => {
          ctx.save();
          ctx.translate(gap / 2 + i * gap + (d.a > 0 ? wide / 2 : -wide / 2), b);
          ctx.rotate(d.a);
          const special = (i + y * 5) % 9 === 0;
          ctx.globalAlpha = special ? 1 : 0.55;
          ctx.fillStyle = special ? s.tints[(i + y) % 3]! : s.ink;
          ctx.beginPath();
          ctx.roundRect(d.a > 0 ? -wide : 0, -tall, wide, tall, 2);
          ctx.fill();
          ctx.restore();
        });
      });
    };
    return {
      layout: (s) => {
        const n = Math.max(1, Math.ceil((s.h - 14) / row)), across = Math.ceil(s.w / gap);
        rows = Array.from({ length: n }, () => Array.from({ length: across }, () => ({ a: 0, v: 0, dir: 0, down: 0 })));
      },
      still: (s) => {
        rows.forEach((r, y) => r.forEach((d, i) => { const from = Math.floor(r.length * (0.3 + 0.5 * jitter(y, 2))); d.a = i > from && i < from + 14 ? 1.12 : 0; }));
        paint(s);
      },
      press: (s, x, y) => {
        const r = rows.findIndex((_, i) => y <= base(s, i) + 4 && y > base(s, i) - row), i = Math.floor(x / gap);
        push(rows[r], i, 1, 2.4);
        push(rows[r], i - 1, -1, 2.4);
      },
      frame: (s, _t, dt) => {
        next -= dt;
        if (next < 0 && rows.length) {
          k++;
          const right = jitter(k, 3) > 0.5, r = rows[Math.floor(jitter(k, 4) * rows.length)]!;
          push(r, right ? 0 : r.length - 1, right ? 1 : -1);
          next = 2.6 + 2 * jitter(k, 5);
        }
        if (s.at && was && Math.abs(s.at.x - was.x) > 0.5) {
          const r = rows.findIndex((_, i) => s.at!.y <= base(s, i) && s.at!.y > base(s, i) - tall - 6);
          if (r >= 0) push(rows[r], Math.floor(s.at.x / gap), Math.sign(s.at.x - was.x));
        }
        was = s.at && { ...s.at };
        for (const r of rows)
          r.forEach((d, i) => {
            if (!d.dir) {
              d.a = Math.abs(d.a) < 0.004 ? 0 : d.a * Math.exp(-dt * 7);
              return;
            }
            const ahead = r[i + d.dir], rest = ahead ? 1.12 : Math.PI / 2;
            d.v += (3 + 16 * Math.abs(Math.sin(d.a))) * dt;
            d.a = clamp(d.a + d.dir * d.v * dt, -rest, rest);
            if (Math.abs(d.a) > 0.3) push(r, i + d.dir, d.dir, d.v * 0.7);
            if (Math.abs(d.a) >= rest && (d.down += dt) > 1.8) d.dir = d.v = 0;
          });
        paint(s);
      },
    };
  }, [row]);
  return <Backdrop slot="dominoes" scene={scene} className={cn("text-fg/50", className)} {...props} />;
};

/* ---- PinArt -------------------------------------------------------------------- */

export interface PinArtProps extends BackdropProps {
  /** Space between pins in px. */
  gap?: number;
}

/** PinArt — a board of pins, like the desk toy. The pointer leaves a print that sinks back slowly. */
export const PinArt = ({ gap = 17, className, ...props }: PinArtProps) => {
  const scene = useCallback((): Scene => {
    let cols = 0, rows = 0, z = new Float32Array(0), waves: { x: number; y: number; age: number }[] = [], quiet = 9;
    const dome = (d: number, r: number) => (d < r ? Math.cos((d / r) * (Math.PI / 2)) : 0);
    const paint = (s: Stage, lift: (x: number, y: number, was: number) => number) => {
      const { ctx } = s;
      for (let j = 0, i = 0; j < rows; j++)
        for (let c = 0; c < cols; c++, i++) {
          const x = (c + (j % 2) / 2) * gap, y = j * gap, h = (z[i] = lift(x, y, z[i]!));
          ctx.globalAlpha = 0.1 + 0.12 * h;
          ctx.fillStyle = s.ink;
          ctx.beginPath();
          ctx.arc(x + h * 7, y + h * 9, 2.6 + h * 3, 0, 7);
          ctx.fill();
          ctx.globalAlpha = 0.28 + 0.72 * h;
          ctx.fillStyle = h > 0.06 ? s.tints[0]! : s.ink;
          ctx.beginPath();
          ctx.arc(x - h * 2, y - h * 5, 2.6 + h * 4, 0, 7);
          ctx.fill();
          if (h > 0.25) {
            ctx.globalAlpha = h * 0.6;
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x - h * 3.6, y - h * 7, 1.6 * h, 0, 7);
            ctx.fill();
          }
        }
    };
    return {
      layout: (s) => {
        cols = Math.ceil(s.w / gap) + 2;
        rows = Math.ceil(s.h / gap) + 2;
        z = new Float32Array(cols * rows);
      },
      still: (s) => paint(s, (x, y) => dome(Math.hypot(x - s.w * 0.22, y - s.h * 0.4), 80)),
      press: (_, x, y) => { waves = [...waves.slice(-3), { x, y, age: 0 }]; },
      frame: (s, t, dt) => {
        quiet = s.at ? 0 : quiet + dt;
        waves = waves.filter((w) => (w.age += dt) < 1.6);
        // left alone, something moves about under the pins
        const g = s.at ?? { x: s.w * (0.5 + 0.42 * Math.sin(t * 0.5)), y: s.h * (0.5 + 0.36 * Math.sin(t * 0.83 + 1)) };
        const strong = s.at ? 1 : clamp(quiet - 1.5, 0, 0.8), up = 1 - Math.exp(-dt * 16), sink = 1 - Math.exp(-dt * 1.3);
        paint(s, (x, y, h) => {
          let to = strong * dome(Math.hypot(x - g.x, y - g.y), 74);
          for (const w of waves) to = Math.max(to, dome(Math.abs(Math.hypot(x - w.x, y - w.y) - w.age * 260), 40) * (1 - w.age / 1.6));
          return h + (to - h) * (to > h ? up : sink);
        });
      },
    };
  }, [gap]);
  return <Backdrop slot="pin-art" scene={scene} className={cn("text-fg/60", className)} {...props} />;
};

/* ---- Pinwheels ----------------------------------------------------------------- */

export interface PinwheelsProps extends BackdropProps {
  /** Space between pinwheels in px. */
  gap?: number;
  /** The breeze when nobody's there. 0 = still air. */
  wind?: number;
}

/** Pinwheels — paper windmills on sticks. Sweep past and they whirr, then slow down in their own time. */
export const Pinwheels = ({ gap = 92, wind = 1, className, ...props }: PinwheelsProps) => {
  const scene = useCallback((): Scene => {
    let wheels: { x: number; y: number; r: number; a: number; v: number; i: number }[] = [], was: Stage["at"] = null;
    return {
      layout: (s) => {
        wheels = [];
        for (let y = gap * 0.45, j = 0; y < s.h + gap * 0.5; y += gap * 0.86, j++)
          for (let x = (j % 2 ? 0.5 : 0) * gap, c = 0; x < s.w + gap * 0.5; x += gap, c++) {
            const i = j * 31 + c;
            wheels.push({ x: x + (jitter(i, 1) - 0.5) * gap * 0.2, y: y + (jitter(i, 2) - 0.5) * gap * 0.2, r: gap * (0.25 + 0.08 * jitter(i, 3)), a: jitter(i, 4) * 6, v: 0, i });
          }
      },
      press: (_, x, y) => { for (const w of wheels) w.v += 26 * Math.max(0, 1 - Math.hypot(w.x - x, w.y - y) / 330); },
      frame: (s, t, dt) => {
        const { ctx } = s;
        const rush = s.at && was && dt ? Math.min(1600, Math.hypot(s.at.x - was.x, s.at.y - was.y) / dt) : 0;
        const side = s.at && was ? Math.sign(s.at.x - was.x) || 1 : 1;
        for (const w of wheels) {
          if (rush) w.v += side * (rush / 1600) * 90 * dt * Math.max(0, 1 - Math.hypot(w.x - s.at!.x, w.y - s.at!.y) / 150);
          const breeze = wind * (0.5 + 1.1 * Math.max(0, Math.sin(t * 0.7 - w.x * 0.006 + w.y * 0.002)));
          w.v = clamp(w.v + (breeze - w.v) * (1 - Math.exp(-dt * 0.8)), -24, 24);
          w.a += w.v * dt;
          ctx.globalAlpha = 0.5;
          ctx.strokeStyle = s.ink;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(w.x, w.y);
          ctx.lineTo(w.x, w.y + w.r * 2);
          ctx.stroke();
          ctx.save();
          ctx.translate(w.x, w.y);
          ctx.rotate(w.a);
          const r = w.r, tint = s.tints[w.i % 3]!;
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = tint;
            ctx.globalAlpha = 0.5;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -r);
            ctx.lineTo(r * 0.72, -r * 0.72);
            ctx.fill();
            ctx.globalAlpha = 1;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(r * 0.72, -r * 0.72);
            ctx.lineTo(r * 0.52, -r * 0.1);
            ctx.fill();
            ctx.rotate(Math.PI / 2);
          }
          ctx.fillStyle = s.ink;
          ctx.beginPath();
          ctx.arc(0, 0, 3, 0, 7);
          ctx.fill();
          ctx.restore();
        }
        was = s.at && { ...s.at };
      },
    };
  }, [gap, wind]);
  return <Backdrop slot="pinwheels" scene={scene} className={cn("text-fg/60", className)} {...props} />;
};

/* ---- IronFilings --------------------------------------------------------------- */

export interface IronFilingsProps extends BackdropProps {
  /** Space between filings in px. */
  gap?: number;
}

/** IronFilings — a magnet under the paper. The filings line up along its field; click to turn it round. */
export const IronFilings = ({ gap = 15, className, ...props }: IronFilingsProps) => {
  const scene = useCallback((): Scene => {
    let bits: { x: number; y: number; a: number; l: number }[] = [];
    let m = { x: 0, y: 0, a: 0.4, extra: 0 }, first = true;
    const paint = (s: Stage, ease: number) => {
      const { ctx } = s, ux = Math.cos(m.a), uy = Math.sin(m.a), arm = 30;
      const n = { x: m.x + ux * arm, y: m.y + uy * arm }, p = { x: m.x - ux * arm, y: m.y - uy * arm };
      ctx.strokeStyle = s.ink;
      ctx.lineWidth = 1.7;
      ctx.lineCap = "round";
      for (const b of bits) {
        // two poles: one pushes, one pulls
        const ax = b.x - n.x, ay = b.y - n.y, bx = b.x - p.x, by = b.y - p.y, da = Math.max(120, ax * ax + ay * ay), db = Math.max(120, bx * bx + by * by);
        const fx = ax / da ** 1.5 - bx / db ** 1.5, fy = ay / da ** 1.5 - by / db ** 1.5;
        const pull = clamp(Math.hypot(fx, fy) * 9000, 0.16, 1), to = Math.atan2(fy, fx);
        b.a += (Math.atan(Math.tan(to - b.a)) || 0) * ease;
        const l = (3 + 6.5 * pull) * b.l;
        ctx.globalAlpha = 0.25 + 0.75 * pull;
        ctx.beginPath();
        ctx.moveTo(b.x - Math.cos(b.a) * l, b.y - Math.sin(b.a) * l);
        ctx.lineTo(b.x + Math.cos(b.a) * l, b.y + Math.sin(b.a) * l);
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.a);
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#c93a2b";
      ctx.beginPath();
      ctx.roundRect(0, -10, 38, 20, [0, 4, 4, 0]);
      ctx.fill();
      ctx.fillStyle = "#2c5fae";
      ctx.beginPath();
      ctx.roundRect(-38, -10, 38, 20, [4, 0, 0, 4]);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "800 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("N", 22, 1);
      ctx.fillText("S", -22, 1);
      ctx.restore();
    };
    return {
      layout: (s) => {
        bits = [];
        for (let y = gap / 2, j = 0; y < s.h + gap; y += gap, j++)
          for (let x = gap / 2, c = 0; x < s.w + gap; x += gap, c++) {
            const i = j * 211 + c;
            bits.push({ x: x + (jitter(i, 1) - 0.5) * gap * 0.7, y: y + (jitter(i, 2) - 0.5) * gap * 0.7, a: jitter(i, 3) * 3, l: 0.7 + 0.6 * jitter(i, 4) });
          }
        if (first) m = { ...m, x: s.w * 0.2, y: s.h * 0.35 };
        first = false;
      },
      still: (s) => paint(s, 1),
      press: () => { m.extra += Math.PI; },
      frame: (s, t, dt) => {
        const to = s.at ?? { x: s.w * (0.5 + 0.36 * Math.sin(t * 0.31 - 1)), y: s.h * (0.5 + 0.32 * Math.sin(t * 0.47)) };
        const e = 1 - Math.exp(-dt * (s.at ? 7 : 1.4)), turn = m.extra * (1 - Math.exp(-dt * 6));
        m.x += (to.x - m.x) * e;
        m.y += (to.y - m.y) * e;
        m.extra -= turn;
        m.a += turn + dt * 0.22;
        paint(s, 1 - Math.exp(-dt * 11));
      },
    };
  }, [gap]);
  return <Backdrop slot="iron-filings" scene={scene} className={cn("text-fg/60", className)} {...props} />;
};

/* ---- Marbles ------------------------------------------------------------------- */

export interface MarblesProps extends BackdropProps {
  count?: number;
}

/** Marbles — glass marbles on a tray that somebody keeps tilting. Shove them about; click to scatter them. */
export const Marbles = ({ count = 18, className, ...props }: MarblesProps) => {
  const scene = useCallback((): Scene => {
    let all: { x: number; y: number; vx: number; vy: number; r: number; a: number; i: number }[] = [];
    const paint = (s: Stage) => {
      const { ctx } = s;
      for (const b of all) {
        const { r } = b, tint = s.tints[b.i % 3]!;
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = s.ink;
        ctx.beginPath();
        ctx.ellipse(b.x + r * 0.22, b.y + r * 0.36, r, r * 0.92, 0, 0, 7);
        ctx.fill();
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, 7);
        ctx.clip();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#f3f1ea";
        ctx.fillRect(-r, -r, r * 2, r * 2);
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = tint;
        ctx.fillRect(-r, -r, r * 2, r * 2);
        // the twist of colour inside
        ctx.rotate(b.a);
        for (let k = 0; k < 2; k++) {
          ctx.globalAlpha = 1;
          ctx.fillStyle = k ? s.tints[(b.i + 1) % 3]! : tint;
          ctx.beginPath();
          ctx.moveTo(-r, 0);
          ctx.bezierCurveTo(-r * 0.4, -r * 1.1, r * 0.3, r * 0.5, r, -r * 0.1);
          ctx.bezierCurveTo(r * 0.3, r * 1.1, -r * 0.4, -r * 0.3, -r, 0);
          ctx.fill();
          ctx.rotate(Math.PI / 2);
          ctx.scale(0.72, 0.72);
        }
        ctx.restore();
        const shade = ctx.createRadialGradient(b.x - r * 0.35, b.y - r * 0.4, r * 0.1, b.x, b.y, r);
        shade.addColorStop(0, "rgb(255 255 255 / 0.55)");
        shade.addColorStop(0.45, "rgb(255 255 255 / 0)");
        shade.addColorStop(1, "rgb(0 0 0 / 0.42)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.arc(b.x, b.y, r, 0, 7);
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.ellipse(b.x - r * 0.36, b.y - r * 0.44, r * 0.2, r * 0.12, -0.7, 0, 7);
        ctx.fill();
      }
    };
    return {
      layout: (s) => {
        if (!all.length)
          all = Array.from({ length: count }, (_, i) => ({ x: jitter(i, 1) * s.w, y: jitter(i, 2) * s.h, vx: 0, vy: 0, r: 13 + 15 * jitter(i, 3) ** 1.5, a: jitter(i, 4) * 6, i }));
        for (let n = 0; n < 40; n++) settle(all, s);
      },
      still: paint,
      press: (_, x, y) => {
        for (const b of all) {
          const d = Math.hypot(b.x - x, b.y - y) || 1, k = 620 * Math.max(0, 1 - d / 320);
          b.vx += ((b.x - x) / d) * k;
          b.vy += ((b.y - y) / d) * k;
        }
      },
      frame: (s, t, dt) => {
        const slow = Math.exp(-dt * 0.75);
        for (const b of all) {
          b.vx = (b.vx + Math.cos(t * 0.33) * 34 * dt) * slow;
          b.vy = (b.vy + Math.sin(t * 0.47) * 34 * dt) * slow;
          if (s.at) {
            const dx = b.x - s.at.x, dy = b.y - s.at.y, d = Math.hypot(dx, dy) || 1, in_ = b.r + 26 - d;
            if (in_ > 0) { b.x += (dx / d) * in_; b.y += (dy / d) * in_; b.vx += (dx / d) * in_ * 9; b.vy += (dy / d) * in_ * 9; }
          }
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.a += (b.vx / b.r) * dt * 0.8;
        }
        settle(all, s);
        paint(s);
      },
    };
  }, [count]);
  return <Backdrop slot="marbles" scene={scene} className={cn("text-fg/50", className)} {...props} />;
};

/** Keeps round things on the tray and out of each other. */
const settle = (all: { x: number; y: number; vx: number; vy: number; r: number }[], s: Stage) => {
  all.forEach((a, i) => {
    for (const b of all.slice(i + 1)) {
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, over = a.r + b.r - d;
      if (over <= 0) continue;
      const nx = dx / d, ny = dy / d, ma = a.r ** 2, mb = b.r ** 2, sum = ma + mb;
      a.x -= (nx * over * mb) / sum; a.y -= (ny * over * mb) / sum;
      b.x += (nx * over * ma) / sum; b.y += (ny * over * ma) / sum;
      const hit = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (hit <= 0) continue;
      const k = (1.86 * hit) / sum;
      a.vx -= k * mb * nx; a.vy -= k * mb * ny;
      b.vx += k * ma * nx; b.vy += k * ma * ny;
    }
    if (a.x < a.r || a.x > s.w - a.r) { a.vx = Math.abs(a.vx) * (a.x < a.r ? 0.8 : -0.8); a.x = clamp(a.x, a.r, Math.max(a.r, s.w - a.r)); }
    if (a.y < a.r || a.y > s.h - a.r) { a.vy = Math.abs(a.vy) * (a.y < a.r ? 0.8 : -0.8); a.y = clamp(a.y, a.r, Math.max(a.r, s.h - a.r)); }
  });
};

/* ---- SandGarden ---------------------------------------------------------------- */

export interface SandGardenProps extends BackdropProps {
  /** How many stones. */
  stones?: number;
}

/** SandGarden — raked sand and a few stones. Your pointer is the rake; the wind smooths it over. */
export const SandGarden = ({ stones = 3, className, ...props }: SandGardenProps) => {
  const scene = useCallback((): Scene => {
    const line = 8, teeth = [-20, -12, -4, 4, 12, 20];
    let bed: HTMLCanvasElement | null = null, sand: CanvasRenderingContext2D | null = null, look = -1, dpr = 1, quiet = 9, blow = 0;
    let rake: { x: number; y: number; a: number } | null = null, own = 0;
    const rocks = (s: Stage) => Array.from({ length: stones }, (_, i) => ({ x: s.w * ((i + 0.3 + 0.4 * jitter(i, 5)) / stones), y: s.h * (0.22 + 0.56 * jitter(i, 6)), r: 15 + 13 * jitter(i, 7), i }));
    const comb = (s: Stage, alpha: number) => {
      if (!sand) return;
      sand.globalAlpha = alpha;
      sand.strokeStyle = s.ink;
      sand.lineWidth = 1.5;
      sand.beginPath();
      for (let y = line / 2; y < s.h; y += line) { sand.moveTo(0, y); sand.lineTo(s.w, y); }
      sand.stroke();
    };
    const circles = (s: Stage) => {
      if (!sand) return;
      sand.globalAlpha = 1;
      for (const r of rocks(s)) {
        sand.globalCompositeOperation = "destination-out";
        sand.beginPath();
        sand.arc(r.x, r.y, r.r + 30, 0, 7);
        sand.fill();
        sand.globalCompositeOperation = "source-over";
        sand.strokeStyle = s.ink;
        for (let k = 1; k < 5; k++) { sand.beginPath(); sand.ellipse(r.x, r.y, r.r + k * line - 2, r.r * 0.82 + k * line - 2, 0, 0, 7); sand.stroke(); }
      }
    };
    const fresh = (s: Stage) => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      bed = document.createElement("canvas");
      bed.width = Math.max(1, s.w * dpr);
      bed.height = Math.max(1, s.h * dpr);
      sand = bed.getContext("2d");
      sand?.scale(dpr, dpr);
      comb(s, 1);
      circles(s);
      look = s.look;
      rake = null;
    };
    const pull = (s: Stage, to: { x: number; y: number }) => {
      if (!sand) return;
      if (!rake) { rake = { ...to, a: NaN }; return; }
      const dx = to.x - rake.x, dy = to.y - rake.y, far = Math.hypot(dx, dy);
      if (far < 3) return;
      const steps = Math.ceil(far / 6), head = Math.atan2(dy, dx);
      let from = rake;
      if (Number.isNaN(from.a) || far > 160) { rake = { ...to, a: head }; return; }
      sand.globalAlpha = 1;
      for (let i = 0; i < steps; i++) {
        // the rake turns gently, so the grooves bend instead of breaking
        const a = from.a + Math.atan2(Math.sin(head - from.a), Math.cos(head - from.a)) * 0.3, x = from.x + dx / steps, y = from.y + dy / steps;
        const at = (r: { x: number; y: number; a: number }, o: number) => [r.x - Math.sin(r.a) * o, r.y + Math.cos(r.a) * o] as const;
        const now = { x, y, a };
        sand.globalCompositeOperation = "destination-out";
        sand.lineWidth = 1.5;
        sand.beginPath();
        sand.moveTo(...at(from, -24)); sand.lineTo(...at(from, 24)); sand.lineTo(...at(now, 24)); sand.lineTo(...at(now, -24));
        sand.closePath();
        sand.fill();
        sand.stroke();
        sand.globalCompositeOperation = "source-over";
        sand.strokeStyle = s.ink;
        sand.lineWidth = 1.7;
        sand.beginPath();
        const back = { ...from, x: from.x - Math.cos(from.a) * 1.5, y: from.y - Math.sin(from.a) * 1.5 };
        for (const o of teeth) { sand.moveTo(...at(back, o)); sand.lineTo(...at(now, o)); }
        sand.stroke();
        rake = from = now;
      }
    };
    const paint = (s: Stage) => {
      const { ctx } = s;
      if (look !== s.look) fresh(s);
      if (bed) ctx.drawImage(bed, 0, 0, s.w, s.h);
      for (const r of rocks(s)) {
        ctx.fillStyle = s.ink;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.ellipse(r.x + 4, r.y + 6, r.r, r.r * 0.8, 0, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 1;
        const g = ctx.createRadialGradient(r.x - r.r * 0.3, r.y - r.r * 0.4, 2, r.x, r.y, r.r);
        g.addColorStop(0, "#a9a59c");
        g.addColorStop(1, "#5d5a55");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.8, jitter(r.i, 8) - 0.5, 0, 7);
        ctx.fill();
        ctx.fillStyle = s.tints[2]!;
        ctx.beginPath();
        ctx.ellipse(r.x + r.r * 0.3, r.y + r.r * 0.24, r.r * 0.42, r.r * 0.26, 0.5, 0, 7);
        ctx.fill();
      }
    };
    return {
      layout: fresh,
      still: paint,
      frame: (s, _t, dt) => {
        if (look !== s.look) fresh(s);
        if (s.at && quiet) rake = null;
        quiet = s.at ? 0 : quiet + dt;
        if (s.at) pull(s, s.at);
        else if (quiet > 2) {
          // nobody's here, so the gardener takes over
          if (quiet - dt <= 2) rake = null;
          own += dt * 0.3;
          pull(s, { x: s.w * (0.5 + 0.47 * Math.sin(own)), y: s.h * (0.5 + 0.38 * Math.sin(own * 2.3 + 0.6)) });
        }
        if ((blow += dt) > 2.4 && sand) {
          blow = 0;
          sand.globalCompositeOperation = "destination-out";
          sand.globalAlpha = 0.09;
          sand.fillRect(0, 0, s.w, s.h);
          sand.globalCompositeOperation = "source-over";
          comb(s, 0.09);
        }
        paint(s);
      },
    };
  }, [stones]);
  return <Backdrop slot="sand-garden" scene={scene} className={cn("text-[color-mix(in_oklab,var(--yay-color-fg)_38%,var(--yay-color-surface))]", className)} {...props} />;
};

/* ---- Fireflies ----------------------------------------------------------------- */

export interface FirefliesProps extends BackdropProps {
  count?: number;
}

/** Fireflies — each blinks when it likes, until they gather round the pointer and fall into step. */
export const Fireflies = ({ count = 48, className, ...props }: FirefliesProps) => {
  const scene = useCallback((): Scene => {
    let all: { x: number; y: number; a: number; p: number; w: number; i: number }[] = [];
    const paint = (s: Stage) => {
      const { ctx } = s;
      for (const f of all) {
        const lit = Math.max(0, Math.cos(f.p)) ** 5;
        const glow = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 38);
        glow.addColorStop(0, "#ffc42e");
        glow.addColorStop(0.25, "rgb(255 196 46 / 0.4)");
        glow.addColorStop(1, "rgb(255 196 46 / 0)");
        ctx.globalAlpha = 0.16 + 0.84 * lit;
        ctx.fillStyle = glow;
        ctx.fillRect(f.x - 38, f.y - 38, 76, 76);
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.a);
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = s.ink;
        ctx.beginPath();
        ctx.ellipse(5, 0, 5.4, 2.7, 0, 0, 7);
        ctx.fill();
        ctx.globalAlpha = 0.55 + 0.45 * lit;
        ctx.fillStyle = "#ffb300";
        ctx.beginPath();
        ctx.arc(-1, 0, 3 + lit * 1.8, 0, 7);
        ctx.fill();
        ctx.restore();
      }
    };
    return {
      layout: (s) => {
        if (all.length) for (const f of all) { f.x = clamp(f.x, 0, s.w); f.y = clamp(f.y, 0, s.h); }
        else all = Array.from({ length: count }, (_, i) => ({ x: jitter(i, 1) * s.w, y: jitter(i, 2) * s.h, a: jitter(i, 3) * 6.3, p: jitter(i, 4) * 6.3, w: 2 + 0.7 * jitter(i, 5), i }));
      },
      still: paint,
      press: () => { for (const f of all) f.p = 0; },
      frame: (s, t, dt) => {
        const near = s.at ? all.filter((f) => Math.hypot(f.x - s.at!.x, f.y - s.at!.y) < 190) : [];
        let cx = 0, cy = 0;
        for (const f of near) { cx += Math.cos(f.p); cy += Math.sin(f.p); }
        const beat = Math.atan2(cy, cx);
        for (const f of all) {
          let turn = Math.sin(t * 0.8 + f.i * 2.4) * 1.6;
          const d = s.at ? Math.hypot(f.x - s.at.x, f.y - s.at.y) : 1e9;
          const to = d < 340 && d > 46 ? Math.atan2(s.at!.y - f.y, s.at!.x - f.x) : f.x < 20 || f.x > s.w - 20 || f.y < 20 || f.y > s.h - 20 ? Math.atan2(s.h / 2 - f.y, s.w / 2 - f.x) : null;
          if (to !== null) turn += Math.sin(to - f.a) * 2.6;
          f.a += turn * dt;
          const pace = 22 + 16 * jitter(f.i, 6);
          f.x += Math.cos(f.a) * pace * dt;
          f.y += Math.sin(f.a) * pace * dt;
          f.p = (f.p + (f.w + (d < 190 ? Math.sin(beat - f.p) * 2.4 : 0)) * dt) % (Math.PI * 2);
        }
        paint(s);
      },
    };
  }, [count]);
  return <Backdrop slot="fireflies" scene={scene} className={cn("text-fg/60", className)} {...props} />;
};

/* ---- NightWindows -------------------------------------------------------------- */

export interface NightWindowsProps extends BackdropProps {
  /** How much of the area the houses fill, from 0 to 1. */
  height?: number;
}

/** NightWindows — a street of flats. Lights come on as you pass; click a building to wake everybody up. */
export const NightWindows = ({ height = 0.8, className, ...props }: NightWindowsProps) => {
  const scene = useCallback((): Scene => {
    type Pane = { x: number; y: number; lit: number; on: number; wait: number; i: number };
    let houses: { x: number; w: number; top: number; roof: number; panes: Pane[] }[] = [], idle = 0, k = 0;
    const pw = 9, ph = 13;
    const paint = (s: Stage) => {
      const { ctx } = s;
      for (const h of houses) {
        ctx.globalAlpha = 0.24;
        ctx.fillStyle = s.ink;
        ctx.beginPath();
        ctx.rect(h.x, h.top, h.w, s.h - h.top);
        if (h.roof === 0) { ctx.moveTo(h.x, h.top); ctx.lineTo(h.x + h.w / 2, h.top - 20); ctx.lineTo(h.x + h.w, h.top); }
        else if (h.roof === 1) ctx.rect(h.x + h.w * 0.62, h.top - 14, 11, 14);
        else { ctx.rect(h.x + h.w * 0.3, h.top - 22, 2, 22); ctx.rect(h.x + h.w * 0.3 - 6, h.top - 18, 14, 2); }
        ctx.fill();
        for (const p of h.panes) {
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = s.ink;
          ctx.fillRect(p.x, p.y, pw, ph);
          if (p.lit < 0.01) continue;
          ctx.globalAlpha = p.lit * 0.22;
          ctx.fillStyle = "#ffb92e";
          ctx.fillRect(p.x - 3, p.y - 3, pw + 6, ph + 6);
          ctx.globalAlpha = p.lit;
          ctx.fillStyle = p.i % 7 ? "#ffc545" : s.tints[p.i % 3]!;
          ctx.fillRect(p.x, p.y, pw, ph);
          if (p.i % 5 === 0) {
            // somebody's home
            ctx.globalAlpha = p.lit * 0.65;
            ctx.fillStyle = "#4b3208";
            ctx.beginPath();
            ctx.arc(p.x + 5, p.y + 6, 2, 0, 7);
            ctx.rect(p.x + 2, p.y + 8.5, 6, 4.5);
            ctx.fill();
          }
        }
      }
    };
    return {
      layout: (s) => {
        houses = [];
        for (let x = -12, i = 0; x < s.w; i++) {
          const n = 2 + Math.floor(jitter(i, 1) * 4), w = n * 19 + 11, floors = Math.max(1, Math.round((s.h * height * (0.42 + 0.58 * jitter(i, 2))) / 25)), top = s.h - floors * 25 - 8;
          houses.push({ x, w, top, roof: Math.floor(jitter(i, 3) * 3), panes: Array.from({ length: n * floors }, (_, p) => { const id = i * 97 + p, on = jitter(id, 4) < 0.16 ? 1 : 0; return { x: x + 11 + (p % n) * 19, y: top + 10 + Math.floor(p / n) * 25, lit: on, on: on * (4 + 9 * jitter(id, 5)), wait: 0, i: id }; }) });
          x += w + 5;
        }
      },
      still: paint,
      press: (_, x, y) => {
        const h = houses.find((b) => x >= b.x && x <= b.x + b.w && y > b.top);
        h?.panes.forEach((p) => { p.wait = Math.hypot(p.x - x, p.y - y) / 420 + jitter(p.i, 6) * 0.2; });
      },
      frame: (s, _t, dt) => {
        if ((idle -= dt) < 0 && houses.length) {
          const h = houses[Math.floor(jitter(++k, 7) * houses.length)]!, p = h.panes[Math.floor(jitter(k, 8) * h.panes.length)]!;
          p.on = p.on > 0 ? 0 : 5 + 8 * jitter(k, 9);
          idle = 0.35;
        }
        for (const h of houses)
          for (const p of h.panes) {
            if (p.wait > 0 && (p.wait -= dt) <= 0) p.on = 4 + 5 * jitter(p.i, 9);
            if (s.at && Math.hypot(p.x + 4 - s.at.x, p.y + 6 - s.at.y) < 34 + 26 * jitter(p.i, 10)) p.on = Math.max(p.on, 1.5 + 4 * jitter(p.i, 11));
            p.on = Math.max(0, p.on - dt);
            p.lit += ((p.on > 0 ? 1 : 0) - p.lit) * (1 - Math.exp(-dt * (p.on > 0 ? 16 : 5)));
          }
        paint(s);
      },
    };
  }, [height]);
  return <Backdrop slot="night-windows" scene={scene} className={cn("text-fg/70", className)} {...props} />;
};
