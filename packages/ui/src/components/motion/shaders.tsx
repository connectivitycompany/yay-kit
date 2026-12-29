"use client";

import { useCallback } from "react";
import { cn } from "../../lib/cn";
import { Backdrop, type BackdropProps, type Scene, type Stage } from "./backdrops";

/*
 * Shader backdrops: materials from a sticker workshop, painted by the graphics
 * card. Browsers only allow a handful of WebGL contexts per page, so every
 * shader here shares one hidden canvas and copies its picture out. Pausing, the
 * still picture in calm mode and theme changes come from Backdrop.
 */

const HEAD = `#version 300 es
precision highp float;
uniform vec2 u_size;   // the area, in CSS px
uniform float u_scale; // canvas px per CSS px
uniform float u_time;  // seconds
uniform vec2 u_at;     // the lamp: the pointer, or a slow wander without one
uniform float u_on;    // 0 to 1, is the pointer here
uniform vec3 u_c[5];   // colours; u_c[0] is the ground
out vec4 outColour;

float rnd(vec2 p) { return fract(sin(mod(dot(p, vec2(12.9898, 78.233)), 3.14159)) * 43758.5453); }
vec2 rnd2(vec2 p) { return vec2(rnd(p), rnd(p + 41.7)); }
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(rnd(i), rnd(i + vec2(1, 0)), f.x), mix(rnd(i + vec2(0, 1)), rnd(i + vec2(1, 1)), f.x), f.y);
}
float clouds(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = turn(0.6) * p * 2.03 + 7.1; a *= 0.5; }
  return v;
}
float light(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
// how strongly the lamp reaches this point
float lamp(vec2 px, float reach) { vec2 d = px - u_at; return exp(-dot(d, d) / (reach * reach)); }
`;

const TAIL = `
void main() { outColour = vec4(clamp(paint(gl_FragCoord.xy / u_scale), 0.0, 1.0), 1.0); }`;

interface Program {
  id: WebGLProgram;
  at: (name: string) => WebGLUniformLocation | null;
}

interface Bench {
  gl: WebGL2RenderingContext;
  canvas: HTMLCanvasElement;
  programs: Map<string, Program | null>;
}

let bench: Bench | null | undefined;

const getBench = (): Bench | null => {
  if (bench !== undefined) return bench;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false });
  if (!gl) return (bench = null);
  const made: Bench = { gl, canvas, programs: new Map() };
  // the graphics card was reset: start again on a new canvas at the next frame
  canvas.addEventListener("webglcontextlost", () => {
    if (bench === made) bench = undefined;
  });
  return (bench = made);
};

const getProgram = (b: Bench, paint: string): Program | null => {
  const known = b.programs.get(paint);
  if (known !== undefined) return known;
  const { gl } = b;
  const id = gl.createProgram();
  const parts = ([[gl.VERTEX_SHADER, "#version 300 es\nvoid main() { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0); }"], [gl.FRAGMENT_SHADER, HEAD + paint + TAIL]] as const).map(([kind, code]) => {
    const part = gl.createShader(kind)!;
    gl.shaderSource(part, code);
    gl.compileShader(part);
    gl.attachShader(id, part);
    return part;
  });
  gl.linkProgram(id);
  let made: Program | null = null;
  if (gl.getProgramParameter(id, gl.LINK_STATUS)) {
    const spots = new Map<string, WebGLUniformLocation | null>();
    made = {
      id,
      at: (name) => {
        if (!spots.has(name)) spots.set(name, gl.getUniformLocation(id, name));
        return spots.get(name)!;
      },
    };
  } else if (!gl.isContextLost()) {
    console.error(`YaYKit Shader: the GLSL did not compile.\n${gl.getShaderInfoLog(parts[1]!) || gl.getProgramInfoLog(id) || ""}`);
  }
  parts.forEach((p) => gl.deleteShader(p));
  b.programs.set(paint, made);
  return made;
};

/** Any CSS colour, var() included, as three numbers from 0 to 1. */
const readColours = (near: Element, colours: string[]) => {
  const probe = document.createElement("span");
  const dot = document.createElement("canvas");
  dot.width = dot.height = 1;
  const ctx = dot.getContext("2d", { willReadFrequently: true });
  near.appendChild(probe);
  const out = new Float32Array(15);
  for (let i = 0; i < 5 && ctx; i++) {
    probe.style.color = "";
    probe.style.color = colours[i % colours.length]!;
    ctx.fillStyle = getComputedStyle(probe).color;
    ctx.fillRect(0, 0, 1, 1);
    const px = ctx.getImageData(0, 0, 1, 1).data;
    for (let k = 0; k < 3; k++) out[i * 3 + k] = px[k]! / 255;
  }
  probe.remove();
  return out;
};

/** The most pixels one shader paints per frame; bigger areas are painted smaller and stretched. */
const MAX_PIXELS = 1_400_000;

const themeInks = ["var(--yay-color-surface)", "var(--yay-color-primary)", "var(--yay-color-accent)", "var(--yay-color-success)", "var(--color-sky)"];

export interface ShaderLook extends BackdropProps {
  /** Up to five CSS colours, the ground first. Theme colours by default. */
  colors?: string[];
  /** 1 = the designed pace, 0 = still until the pointer moves. */
  speed?: number;
}

export interface ShaderProps extends ShaderLook {
  /** GLSL with a `vec3 paint(vec2 px)` function. `u_size`, `u_time`, `u_at`, `u_on` and `u_c[5]` are ready to use. */
  paint: string;
}

/** Shader — paints a background with your own few lines of GLSL. Theme colours, pausing and calm mode are handled. */
export const Shader = ({ paint, colors = themeInks, speed = 1, style, ...props }: ShaderProps) => {
  const inks = colors.length ? colors : themeInks;
  const key = inks.join("|");
  const scene = useCallback((): Scene => {
    let rgb = new Float32Array(15), look = -1, on = 0, x = -1, y = -1;
    const plain = (s: Stage) => {
      // no WebGL here: a soft wash of the same colours
      const g = s.ctx.createLinearGradient(0, 0, s.w, s.h);
      for (let i = 0; i < 5; i++) g.addColorStop(i / 4, `rgb(${[0, 1, 2].map((k) => Math.round(rgb[i * 3 + k]! * 255)).join(" ")})`);
      s.ctx.fillStyle = g;
      s.ctx.fillRect(0, 0, s.w, s.h);
    };
    return {
      frame: (s, t, dt) => {
        if (!s.w || !s.h) return;
        if (look !== s.look) {
          look = s.look;
          rgb = readColours(s.ctx.canvas.parentElement!, key.split("|"));
        }
        const time = t * speed;
        const ease = Math.min(1, dt * 6);
        const wx = s.w * (0.5 + 0.38 * Math.sin(time * 0.31 + 1)), wy = s.h * (0.5 + 0.34 * Math.cos(time * 0.23));
        if (x < 0) [x, y] = [wx, wy];
        x += ((s.at ? s.at.x : wx) - x) * ease;
        y += ((s.at ? s.at.y : wy) - y) * ease;
        on += ((s.at ? 1 : 0) - on) * ease;

        const b = getBench();
        const p = b && getProgram(b, paint);
        if (!b || !p) return plain(s), false;
        const { gl, canvas } = b;
        const scale = Math.min(s.ctx.canvas.width / s.w, Math.sqrt(MAX_PIXELS / (s.w * s.h)));
        const w = Math.max(1, Math.round(s.w * scale)), h = Math.max(1, Math.round(s.h * scale));
        // only ever grows, so shaders of different sizes don't fight over it
        if (canvas.width < w) canvas.width = w;
        if (canvas.height < h) canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.useProgram(p.id);
        gl.uniform2f(p.at("u_size"), s.w, s.h);
        gl.uniform1f(p.at("u_scale"), scale);
        gl.uniform1f(p.at("u_time"), time);
        gl.uniform2f(p.at("u_at"), x, s.h - y);
        gl.uniform1f(p.at("u_on"), on);
        gl.uniform3fv(p.at("u_c"), rgb);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        s.ctx.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, s.w, s.h);
        // at speed 0 it rests once the light has settled
        if (!speed && !s.at && on < 0.01 && Math.hypot(wx - x, wy - y) < 0.5) return false;
      },
    };
  }, [paint, key, speed]);
  return <Backdrop slot="shader" scene={scene} style={{ backgroundColor: inks[0], ...style }} {...props} />;
};

const make = (name: string, slot: string, paint: string) => {
  const Look = ({ className, ...props }: ShaderLook) => <Shader data-look={slot} paint={paint} className={cn(className)} {...props} />;
  Look.displayName = name;
  return Look;
};

/** Marbling — inks floating on water, combed into veins the way marbled paper is made. The pointer pushes the ink aside. */
export const Marbling = /* @__PURE__ */ make("Marbling", "marbling", `
vec3 paint(vec2 px) {
  vec2 d = px - u_at;
  px -= d * lamp(px, 150.0) * 0.55 * u_on;
  float t = u_time * 0.09;
  vec2 p = px / 260.0;
  p.x += 0.34 * sin(p.y * 2.3 + t * 1.7) + 0.09 * sin(p.y * 9.0 - t);
  p.y += 0.30 * sin(p.x * 1.9 - t * 1.3) + 0.06 * sin(p.x * 11.0 + t);
  vec2 q = vec2(clouds(p * 1.3 + t), clouds(p * 1.3 - t + 9.0));
  float v = (clouds(p * 1.1 + q * 1.9) + 0.22 * q.x) * 15.0;
  float n = floor(v), f = v - n, soft = max(fwidth(v), 0.0001);
  vec3 a = u_c[int(mod(n * 3.0, 5.0))], b = u_c[int(mod((n - 1.0) * 3.0, 5.0))];
  vec3 col = mix(b, a, smoothstep(0.0, min(1.0, soft * 1.5), f));
  // a pale vein where two inks meet
  float vein = 1.0 - smoothstep(0.05, 0.05 + soft * 1.5, min(f, 1.0 - f));
  col = mix(col, mix(u_c[0], col, 0.25), vein * 0.85);
  return col + (noise(px * 0.9) - 0.5) * 0.025;
}`);

/** Misprint — three inks printed as dots, never quite lined up. Moving the pointer slips the sheet further. */
export const Misprint = /* @__PURE__ */ make("Misprint", "misprint", `
float plate(vec2 px, float angle, float n) {
  vec2 p = px / 330.0 + n * 5.3;
  float tone = smoothstep(0.4, 0.66, clouds(p + u_time * 0.05 * vec2(n - 1.5, 0.7)));
  vec2 q = turn(angle) * px / 10.0;
  float r = sqrt(tone) * 0.68, d = length(fract(q) - 0.5), w = fwidth(q.x) + 0.02;
  return (1.0 - smoothstep(r - w, r + w, d)) * step(0.03, tone);
}
vec3 paint(vec2 px) {
  vec2 slip = mix(vec2(4.0, -3.0), (u_at / u_size - 0.5) * 44.0, u_on);
  vec3 paper = u_c[0] + (noise(px * 0.7) - 0.5) * 0.03, col = paper;
  bool bright = light(u_c[0]) > 0.5;
  for (int i = 1; i < 4; i++) {
    float n = float(i), ink = plate(px + slip * (n - 2.0), 0.26 + n * 0.52, n) * (0.93 - 0.12 * noise(px * 0.35 + n * 30.0));
    vec3 over = bright ? col * u_c[i] : 1.0 - (1.0 - col) * (1.0 - u_c[i]);
    col = mix(col, mix(over, u_c[i], 0.45), ink);
  }
  return col;
}`);

/** CrumpledFoil — a sheet of creased foil. The light sits under the pointer, so the creases flash as you move. */
export const CrumpledFoil = /* @__PURE__ */ make("CrumpledFoil", "crumpled-foil", `
// a flat facet per cell: its tilt, and how close the nearest crease is
vec3 facet(vec2 p) {
  vec2 i = floor(p), f = fract(p), id = i;
  float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y);
    float d = length(g + rnd2(i + g) - f);
    if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d;
  }
  return vec3(rnd2(id + 3.0) * 2.0 - 1.0, b - a);
}
vec3 paint(vec2 px) {
  vec2 p = px / 150.0;
  vec3 big = facet(p), small = facet(turn(0.7) * p * 2.3 + big.xy * 3.0);
  vec2 bend = vec2(noise(p * 1.4), noise(p * 1.4 + 5.0)) * 2.0 - 1.0;
  vec3 n = normalize(vec3(big.xy * 0.42 + small.xy * 0.3 + bend * 0.35, 1.0));
  vec3 l = normalize(vec3((u_at - px) / 420.0, 0.75));
  float shine = max(0.0, dot(reflect(-l, n), vec3(0, 0, 1)));
  float hue = dot(n.xy, vec2(1.4, 1.1)) + dot(l.xy, vec2(0.9, -0.7)) + u_time * 0.05;
  float k = fract(hue * 0.5) * 4.0;
  int i = int(k);
  vec3 tint = mix(u_c[1 + i % 4], u_c[1 + (i + 1) % 4], smoothstep(0.15, 0.85, fract(k)));
  vec3 metal = mix(tint, vec3(0.86, 0.87, 0.9), 0.28);
  vec3 col = metal * (0.5 + 0.62 * shine);
  col += vec3(1.0, 0.98, 0.94) * pow(shine, 18.0) * 0.6;
  float crease = (1.0 - smoothstep(0.0, 0.03, big.z)) * 0.7 + (1.0 - smoothstep(0.0, 0.035, small.z)) * 0.35;
  return col + crease * (shine - 0.35) * 0.7;
}`);

/** SatinStitch — an embroidered patch. Every field of thread catches the light at its own angle. */
export const SatinStitch = /* @__PURE__ */ make("SatinStitch", "satin-stitch", `
vec3 paint(vec2 px) {
  vec2 p = px / 190.0;
  p += (vec2(noise(p * 1.6), noise(p * 1.6 + 6.0)) - 0.5) * 0.6;
  vec2 i = floor(p), f = fract(p), id = i;
  float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y);
    float d = length(g + 0.15 + 0.7 * rnd2(i + g) - f);
    if (d < a) { b = a; a = d; id = i + g; } else if (d < b) b = d;
  }
  float r = rnd(id + 0.5), way = floor(rnd(id + 7.7) * 6.0) * 0.5236;
  vec3 ink = u_c[int(floor(r * 4.99))];
  vec2 q = turn(way) * px;
  float row = floor(q.y / 4.0), across = fract(q.y / 4.0);
  // stitches of slightly different length, staggered row by row
  float run = q.x / 46.0 + rnd(vec2(row, r * 90.0)), end = fract(run);
  float tilt = (rnd(vec2(row, floor(run))) - 0.5) * 0.35;
  vec2 l = normalize(vec3((u_at - px) / 380.0, 0.8)).xy;
  float along = dot(l, vec2(cos(way + tilt), -sin(way + tilt)));
  float sheen = pow(max(0.0, 1.0 - abs(along + 0.12 * sin(end * 6.28))), 5.0);
  float round_ = sqrt(max(0.0, 1.0 - pow(across * 2.0 - 1.0, 2.0)));
  vec3 col = ink * (0.5 + 0.42 * round_);
  col += (ink * 0.5 + 0.22) * sheen * round_ * 0.62;
  col *= 0.72 + 0.28 * smoothstep(0.0, 0.06, min(end, 1.0 - end));
  // each field sinks a little where it meets the next
  return col * (0.55 + 0.45 * smoothstep(0.0, 0.07, b - a));
}`);

/** Terrazzo — chips of colour set in stone, drifting apart where the pointer goes. */
export const Terrazzo = /* @__PURE__ */ make("Terrazzo", "terrazzo", `
vec2 chip(vec2 id) { return 0.5 + 0.36 * sin(u_time * 0.22 + 6.283 * rnd2(id)); }
vec3 layer(vec3 col, vec2 px, float size, float seed) {
  vec2 p = turn(seed) * px / size + seed * 13.0, i = floor(p), f = fract(p), mg = vec2(0), mr = vec2(0);
  float best = 9.0, edge = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), r = g + chip(i + g) - f;
    float d = dot(r, r);
    if (d < best) { best = d; mr = r; mg = g; }
  }
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = mg + vec2(x, y), r = g + chip(i + g) - f;
    if (dot(mr - r, mr - r) > 0.0001) edge = min(edge, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  vec2 id = i + mg;
  float gap = 0.05 + 0.24 * rnd(id + 2.0) + 0.16 * lamp(px, 130.0) * u_on, w = 1.4 / size;
  float on = smoothstep(gap, gap + w, edge) * step(0.22, rnd(id + 5.0));
  vec3 ink = u_c[1 + int(rnd(id + 9.0) * 3.99)];
  ink *= 0.94 + 0.12 * noise(px * 0.12 + id * 7.0);
  return mix(col, ink, on);
}
vec3 paint(vec2 px) {
  vec3 col = u_c[0] + (noise(px * 0.8) - 0.5) * 0.05;
  col = mix(col, u_c[1 + int(rnd(floor(px / 7.0)) * 3.99)], step(0.965, rnd(floor(px / 7.0) + 3.0)) * step(length(fract(px / 7.0) - 0.5), 0.24));
  col = layer(col, px, 46.0, 1.1);
  return layer(col, px, 118.0, 0.4);
}`);

/** Glitter — thousands of flakes, each tilted its own way. The ones facing the light flash. */
export const Glitter = /* @__PURE__ */ make("Glitter", "glitter", `
vec3 flakes(vec2 px, float size, float seed, vec3 base) {
  vec2 q = turn(seed) * px / size + seed * 31.0, id = floor(q), f = fract(q) - 0.5;
  vec2 tilt = rnd2(id) * 2.0 - 1.0;
  float shape = max(abs(f.x + f.y * tilt.x * 0.4), abs(f.y - f.x * tilt.y * 0.4));
  vec2 l = (u_at - px) / 300.0 + 0.5 * vec2(sin(u_time * 0.5 + id.x), cos(u_time * 0.4 + id.y));
  float face = max(0.0, 1.0 - length(tilt * 1.5 - l) * 0.8);
  vec3 ink = mix(base, u_c[1 + int(rnd(id + 4.0) * 3.99)], 0.3);
  vec3 col = ink * (0.42 + 0.5 * rnd(id + 8.0)) + pow(face, 3.0) * (ink * 0.5 + 0.5);
  return mix(base * 0.38, col, smoothstep(0.5, 0.38, shape));
}
vec3 paint(vec2 px) {
  float k = clouds(px / 420.0 + u_time * 0.02) * 1.5 + px.x / u_size.x * 2.2 + px.y / u_size.y * 0.8;
  float s = mod(k, 4.0);
  int i = int(s);
  vec3 base = mix(u_c[1 + i], u_c[1 + (i + 1) % 4], smoothstep(0.25, 0.75, fract(s)));
  return max(flakes(px, 5.0, 0.3, base), flakes(px, 9.0, 1.2, base) * 0.96);
}`);

/** Lenticular — the ribbed plastic card that shows two pictures. Move across it and the sun flips to dots. */
export const Lenticular = /* @__PURE__ */ make("Lenticular", "lenticular", `
vec3 sun(vec2 px) {
  vec2 d = px - u_size * vec2(0.5, 0.42);
  float a = atan(d.y, d.x) / 6.2832 * 18.0 + u_time * 0.12, r = length(d), big = min(u_size.x, u_size.y) * 0.27;
  float ray = smoothstep(-0.06, 0.06, abs(fract(a) - 0.5) - 0.25);
  return mix(u_c[1], mix(u_c[2], u_c[0], ray), smoothstep(big, big + 1.5, r));
}
vec3 dots(vec2 px) {
  vec2 q = turn(0.785) * px / 58.0 + u_time * 0.04, id = floor(q);
  float r = length(fract(q) - 0.5);
  return mix(mod(id.x + id.y, 2.0) < 0.5 ? u_c[0] : u_c[2], u_c[3], smoothstep(0.3, 0.33, r));
}
vec3 paint(vec2 px) {
  float rib = px.x / 13.0, f = fract(rib);
  float seen = (u_at.x - px.x) / 520.0 + 0.5 + 0.12 * sin(px.y / 170.0);
  float flip = smoothstep(-0.12, 0.12, f - 1.0 + clamp(seen, -0.3, 1.3));
  // each rib bends what is under it
  vec2 q = vec2((floor(rib) + 0.5 + (f - 0.5) * 0.55) * 13.0, px.y);
  vec3 col = mix(dots(q), sun(q), flip);
  float round_ = sin(f * 3.14159);
  col *= 0.8 + 0.24 * round_;
  float glint = pow(max(0.0, 1.0 - abs(f - 0.5 - (u_at.x - px.x) / 1400.0) * 3.2), 6.0);
  return col + glint * (0.1 + 0.2 * lamp(px, 320.0));
}`);

/** InkPull — a screen-printing squeegee dragging fresh ink across in bands, thinning as it goes. */
export const InkPull = /* @__PURE__ */ make("InkPull", "ink-pull", `
vec3 ink(float n) { return u_c[int(mod(n * 2.0, 5.0))]; }
// one pull: full at the start, streaky towards the end
float cover(vec2 px, float n, float row) {
  float far = px.x / u_size.x;
  float hair = noise(vec2(px.x / 150.0 + n * 7.0, px.y / 2.6 + row * 50.0)) * 0.6 + noise(vec2(px.x / 340.0, px.y / 9.0 + n * 11.0)) * 0.4;
  return smoothstep(0.0, 0.05, hair - (far * far * 0.62 - 0.06));
}
vec3 paint(vec2 px) {
  px.y += 7.0 * sin(px.x / 260.0 + 1.0) + (px.y - u_at.y) * lamp(px, 120.0) * 0.35 * u_on;
  float tall = max(64.0, u_size.y / 5.0), row = floor(px.y / tall), lane = fract(px.y / tall);
  float t = u_time * (0.05 + 0.03 * rnd(vec2(row, 3.0))) + rnd(vec2(row, 9.0)), n = floor(t) + row * 2.0 + 20.0;
  float go = min(1.0, fract(t) * 1.25);
  go = go * go * (3.0 - 2.0 * go);
  float wide = u_size.x + 80.0, front = go * wide - 40.0 + 12.0 * noise(vec2(px.y / 5.0, row)) - 30.0 * pow(abs(lane - 0.5) * 2.0, 3.0);
  bool fresh = px.x < front;
  float k = fresh ? n + 1.0 : n;
  vec3 col = mix(ink(k - 1.0), ink(k), cover(px, k, row));
  // the wet ridge the squeegee pushes along
  float ridge = exp(-pow((px.x - front + 5.0) / 7.0, 2.0)) * smoothstep(0.0, 0.03, go) * (1.0 - smoothstep(0.97, 1.0, go));
  col = mix(col, ink(n + 1.0) * 0.8, ridge * 0.8);
  float gloss = lamp(px, 260.0) * 0.1;
  return col * (0.9 + 0.1 * smoothstep(0.0, 0.05, min(lane, 1.0 - lane))) + gloss * noise(vec2(px.x / 60.0, px.y / 3.0));
}`);

/** StainedGlass — leaded panes with the sun behind them. The sun is your pointer. */
export const StainedGlass = /* @__PURE__ */ make("StainedGlass", "stained-glass", `
vec2 pane(vec2 id) { return 0.5 + 0.34 * sin(6.283 * rnd2(id)); }
vec3 paint(vec2 px) {
  vec2 p = px / 92.0, i = floor(p), f = fract(p), mg = vec2(0), mr = vec2(0);
  float best = 9.0, edge = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), r = g + pane(i + g) - f;
    float d = dot(r, r);
    if (d < best) { best = d; mr = r; mg = g; }
  }
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = mg + vec2(x, y), r = g + pane(i + g) - f;
    if (dot(mr - r, mr - r) > 0.0001) edge = min(edge, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  vec2 id = i + mg;
  float way = rnd(id + 4.0) * 6.283;
  // old glass is never flat: long ripples, and a bubble here and there
  float wave = noise(turn(way) * px / vec2(70.0, 15.0) + id * 9.0);
  vec3 glass = u_c[1 + int(rnd(id + 1.0) * 3.99)];
  glass = mix(glass, vec3(1.0, 0.95, 0.84), step(0.86, rnd(id + 6.0)) * 0.75);
  float sun = lamp(px, 250.0 + 40.0 * wave), sky = 0.62 + 0.14 * sin(u_time * 0.5 + way);
  vec3 col = glass * (sky + 0.3 * wave + 0.5 * sun) + mix(glass, vec3(1.0, 0.97, 0.9), 0.6) * pow(sun, 3.0) * 0.42;
  vec2 bq = turn(way) * px / 23.0, bi = floor(bq);
  float bubble = length(fract(bq) - 0.5) - 0.1;
  col += step(0.93, rnd(bi + id)) * smoothstep(0.05, 0.0, abs(bubble)) * 0.18;
  col *= 0.72 + 0.28 * smoothstep(0.0, 0.16, edge);
  // the lead between the panes, rounded so it catches a little light
  float lead = 1.0 - smoothstep(0.036, 0.036 + 1.4 / 92.0, edge);
  vec3 metal = vec3(0.1, 0.1, 0.115) + 0.2 * pow(1.0 - clamp(edge / 0.036, 0.0, 1.0), 2.0) * (0.4 + sun);
  return mix(col, metal, lead);
}`);

/** Sequins — two-sided sequins. Stroke them with the pointer and they flip to the other colour. */
export const Sequins = /* @__PURE__ */ make("Sequins", "sequins", `
vec3 paint(vec2 px) {
  const float size = 22.0;
  float high = size * 0.52;
  vec3 col = u_c[1] * 0.25;
  float top = floor(px.y / high);
  // rows overlap like roof tiles, so look from the back row to the front
  for (int k = 2; k >= -2; k--) {
    float row = top + float(k), shift = mod(row, 2.0) * 0.5;
    float cx = floor(px.x / size - shift + 0.5) + shift;
    vec2 id = vec2(cx, row), mid = vec2(cx * size, row * high);
    vec2 d = px - mid;
    float wave = clouds(mid / 330.0 + vec2(u_time * 0.05, -u_time * 0.03));
    float turned = smoothstep(0.5, 0.56, wave + (rnd(id) - 0.5) * 0.05);
    float brush = smoothstep(0.32, 0.6, lamp(mid, 120.0)) * u_on;
    float spin = mix(turned, 1.0 - turned, brush) * 3.14159;
    float lie = cos(spin), tall = max(abs(lie), 0.12);
    d.y /= tall;
    float r = length(d) / (size * 0.6), w = 1.3 / (size * 0.6 * tall);
    float in_ = 1.0 - smoothstep(1.0 - w, 1.0, r);
    vec3 ink = lie > 0.0 ? u_c[1] : u_c[2];
    vec2 tilt = (rnd2(id + 3.0) - 0.5) * 0.7 + d / size * 0.5;
    vec2 l = (u_at - mid) / 380.0;
    float shine = max(0.0, 1.0 - length(tilt - l) * 0.95);
    vec3 face = ink * (0.74 + 0.5 * shine) + (0.05 + 0.13 * rnd(id + 8.0)) + vec3(1.0, 0.98, 0.94) * pow(shine, 7.0) * 0.55;
    face *= 0.8 + 0.2 * smoothstep(1.0, 0.72, r);
    // the thread hole
    face = mix(face, ink * 0.25, 1.0 - smoothstep(0.08, 0.14, length(d - vec2(0.0, size * 0.36)) / size));
    col = mix(col * mix(1.0, 0.72, (1.0 - smoothstep(1.0, 1.25, r))), face, in_);
  }
  return col;
}`);

/** Linocut — hills carved in lino and printed in two inks. The gouge marks open up around the pointer. */
export const Linocut = /* @__PURE__ */ make("Linocut", "linocut", `
vec3 paint(vec2 px) {
  vec2 p = px / 300.0;
  float land = clouds(p * 0.9 + vec2(u_time * 0.025, 3.0)), bend = clouds(p * 1.5 + 11.0 - u_time * 0.02);
  // carved lines run along the slope of the land
  float lie = px.y / 11.0 + land * 21.0 + bend * 7.0;
  float tone = 0.5 + 0.95 * (land - 0.47) + 0.3 * (noise(p * 4.0 + 2.0) - 0.5) + 0.42 * lamp(px, 150.0) * u_on;
  // each cut starts and stops: a gouge only goes so far
  float row = floor(lie), run = px.x / 88.0 + rnd(vec2(row, 1.0)) * 7.0 + 0.35 * noise(px / 40.0);
  float taper = sin(fract(run) * 3.14159);
  float cut = clamp(tone, 0.08, 0.92) * (0.55 + 0.5 * pow(taper, 0.45));
  float f = abs(fract(lie) - 0.5) * 2.0, soft = fwidth(lie) * 2.0;
  float ink = smoothstep(cut - soft, cut + soft, f + 0.09 * (noise(px / 3.5) - 0.5));
  // the second ink, printed from another block
  float zone = smoothstep(0.0, 0.012, clouds(p * 0.7 - vec2(4.0, u_time * 0.02)) - 0.5);
  vec3 paper = u_c[0] + (noise(px * 0.8) - 0.5) * 0.03;
  vec3 under = mix(paper, mix(paper, u_c[3], 0.42), smoothstep(0.0, 0.01, clouds(p * 0.8 + vec2(9.0, -u_time * 0.015)) - 0.52));
  vec3 press = mix(u_c[1], u_c[2], zone);
  // ink sits a little thin where the paper is rough
  press = mix(press, under, 0.3 * smoothstep(0.66, 0.92, noise(px / 1.7)));
  return mix(under, press, ink);
}`);

/** Watercolor — wet washes spreading on rough paper, darker where each one dried. The pointer is a drop of clean water. */
export const Watercolor = /* @__PURE__ */ make("Watercolor", "watercolor", `
vec3 paint(vec2 px) {
  float tooth = noise(px / 2.2) * 0.6 + noise(px / 5.0) * 0.4;
  vec3 paper = u_c[0] * (0.975 + 0.05 * tooth), col = paper;
  bool bright = light(u_c[0]) > 0.5;
  float drop = lamp(px, 95.0) * u_on;
  for (int i = 1; i < 5; i++) {
    float n = float(i);
    vec2 p = px / 340.0 + vec2(n * 4.7, n * 2.3) + 0.12 * vec2(sin(u_time * 0.11 + n), cos(u_time * 0.09 + n * 2.0));
    p += 0.22 * (vec2(clouds(p * 2.1), clouds(p * 2.1 + 5.0)) - 0.5);
    float v = clouds(p * 1.25) + 0.035 * (noise(px / 9.0 + n * 8.0) - 0.5) - 0.2 * drop;
    float in_ = smoothstep(0.525, 0.532, v);
    // pigment gathers at the rim, then thins towards the middle
    float rim = exp(-max(0.0, v - 0.528) * 85.0), pool = smoothstep(0.53, 0.74, v);
    float much = in_ * (0.42 + 0.34 * pool + 0.4 * rim) * (0.86 + 0.28 * (0.5 - tooth) + 0.35 * (clouds(px / 55.0 + n * 3.0) - 0.45));
    vec3 over = bright ? col * mix(vec3(1.0), u_c[i], 0.92) : 1.0 - (1.0 - col) * (1.0 - u_c[i] * 0.85);
    col = mix(col, mix(over, u_c[i], 0.42), clamp(much, 0.0, 1.0));
  }
  return col;
}`);

/** Silk — a length of silk in slow folds. The light on the cloth follows the pointer. */
export const Silk = /* @__PURE__ */ make("Silk", "silk", `
float fold(vec2 p) {
  float t = u_time * 0.12;
  p = turn(0.42) * p;
  p.x += 0.42 * sin(p.y * 1.1 + t) + 0.13 * sin(p.y * 2.7 - t * 1.3);
  float big = 0.5 + 0.5 * sin(p.x * 3.4 + 1.1 * sin(p.y * 0.8 - t));
  float small = 0.5 + 0.5 * sin(p.x * 8.3 - p.y * 1.4 + t * 1.6);
  return big * big * 0.62 + small * 0.13 * big + 0.1 * sin(p.y * 1.7 + p.x);
}
vec3 paint(vec2 px) {
  vec2 p = px / 290.0, e = vec2(0.008, 0.0);
  float h = fold(p);
  vec3 n = normalize(vec3(h - fold(p + e.xy), h - fold(p + e.yx), 0.0085));
  vec3 l = normalize(vec3((u_at - px) / 520.0 + vec2(-0.25, 0.45), 0.85));
  float lit = max(0.0, dot(n, l)), shine = max(0.0, dot(reflect(-l, n), vec3(0, 0, 1)));
  vec3 cloth = mix(u_c[1], u_c[2], smoothstep(0.35, 0.7, clouds(p * 0.55 + 3.0)) * 0.55);
  vec3 col = cloth * (0.4 + 0.6 * lit) * (0.78 + 0.3 * h);
  col += mix(cloth, vec3(1.0), 0.55) * (0.03 + pow(shine, 4.0) * 0.32 + pow(shine, 26.0) * 0.3);
  // the weave, only just visible
  return col * (0.985 + 0.03 * noise(turn(0.42) * px * vec2(1.5, 0.35)));
}`);

/** BrushedMetal — a brushed plate with your colours reflected in it. The highlight stays under the pointer. */
export const BrushedMetal = /* @__PURE__ */ make("BrushedMetal", "brushed-metal", `
vec3 paint(vec2 px) {
  float hair = noise(vec2(px.x / 210.0, px.y * 1.3)) * 0.5 + noise(vec2(px.x / 70.0 + 9.0, px.y * 0.6)) * 0.3 + noise(vec2(px.x / 420.0 + 3.0, px.y / 5.0)) * 0.2;
  float x = px.x + (hair - 0.5) * 130.0 + 26.0 * sin(px.y / u_size.y * 3.0);
  bool bright = light(u_c[0]) > 0.5;
  vec3 plate = bright ? vec3(0.7, 0.71, 0.735) : vec3(0.23, 0.235, 0.25);
  // the room, mirrored in long soft bars
  float a = noise(vec2(x / 260.0 + u_time * 0.05, 1.0)), b = noise(vec2(x / 190.0 - u_time * 0.04, 7.0));
  vec3 col = plate * (0.8 + 0.36 * a);
  col = mix(col, u_c[1] * (bright ? 1.15 : 0.8), 0.34 * smoothstep(0.5, 0.9, b));
  col = mix(col, u_c[2] * (bright ? 1.15 : 0.8), 0.28 * smoothstep(0.55, 0.95, noise(vec2(x / 230.0 + 20.0, 3.0 + u_time * 0.04))));
  float bar = (x - u_at.x) / 190.0, fall = 0.55 + 0.45 * exp(-pow((px.y - u_at.y) / 330.0, 2.0));
  col += (bright ? 0.2 : 0.36) * exp(-bar * bar) * fall;
  return col + (hair - 0.5) * (bright ? 0.13 : 0.1);
}`);

/** Letterpress — a pattern pressed deep into cotton paper, with ink on part of the sheet. The lamp is your pointer. */
export const Letterpress = /* @__PURE__ */ make("Letterpress", "letterpress", `
// 0 on the sheet, 1 at the bottom of the groove
float groove(vec2 px) {
  vec2 q = px / 74.0, id = floor(q), f = fract(q);
  if (rnd(id) > 0.5) f.x = 1.0 - f.x;
  float a = length(f), b = length(f - 1.0), d = 9.0;
  for (int k = 0; k < 3; k++) {
    float r = 0.28 + 0.22 * float(k);
    d = min(d, min(abs(a - r), abs(b - r)));
  }
  return 1.0 - smoothstep(0.036, 0.075, d);
}
vec3 paint(vec2 px) {
  float cotton = clouds(px / 7.0) * 0.6 + noise(px / 1.6) * 0.4;
  vec2 rough = px + (vec2(noise(px / 3.0), noise(px / 3.0 + 9.0)) - 0.5) * 0.9;
  float h = groove(rough), e = 1.3;
  vec2 slope = vec2(groove(rough + vec2(e, 0)) - groove(rough - vec2(e, 0)), groove(rough + vec2(0, e)) - groove(rough - vec2(0, e)));
  vec2 l = normalize(vec3((u_at - px) / 300.0, 0.6)).xy;
  float lit = dot(slope, l);
  float zone = smoothstep(0.0, 0.01, clouds(px / 520.0 + vec2(2.0, u_time * 0.012)) - 0.5);
  vec3 ink = mix(u_c[1], u_c[2], smoothstep(0.3, 0.7, px.x / u_size.x + 0.2 * sin(px.y / 200.0)));
  bool bright = light(u_c[0]) > 0.5;
  vec3 paper = u_c[0] * (bright ? 0.965 : 1.15) + (cotton - 0.5) * 0.05;
  vec3 col = mix(paper * (1.0 - 0.055 * h), ink * (0.95 + 0.1 * cotton), h * zone * (0.88 + 0.12 * noise(px / 2.0)));
  col += lit * (bright ? 0.24 : 0.16);
  return col + (bright ? 0.025 : 0.05) * lamp(px, 300.0);
}`);

/** CarbonWeave — carbon fibre in a two-by-two twill under clear lacquer. The weave turns bright as the light passes. */
export const CarbonWeave = /* @__PURE__ */ make("CarbonWeave", "carbon-weave", `
vec3 paint(vec2 px) {
  vec2 q = turn(0.785) * px / 17.0, id = floor(q), f = fract(q);
  float step_ = mod(id.x + id.y, 4.0);
  bool up = step_ < 2.0;
  // each bundle runs over two neighbours, then dives under two
  float across = up ? f.x : f.y, along = up ? (mod(id.y + id.x, 2.0) + f.y) / 2.0 : (mod(id.x + id.y, 2.0) + f.x) / 2.0;
  float curve = sqrt(max(0.0, 1.0 - pow(across * 2.0 - 1.0, 2.0))), arch = sin(along * 3.14159);
  float thread = noise(up ? vec2(q.x * 13.0, q.y * 0.7) : vec2(q.x * 0.7, q.y * 13.0));
  vec2 l = turn(0.785) * normalize(vec3((u_at - px) / 420.0 + 0.12 * vec2(sin(u_time * 0.3), cos(u_time * 0.24)), 0.7)).xy;
  float face = up ? l.y + (along - 0.5) * 0.5 : l.x + (along - 0.5) * 0.5;
  float sheen = pow(max(0.0, 1.0 - abs(face)), 4.0);
  vec3 tint = mix(u_c[1], u_c[2], smoothstep(0.2, 0.8, px.x / u_size.x + 0.15 * sin(px.y / 180.0 + u_time * 0.1)));
  vec3 fibre = mix(vec3(0.09, 0.093, 0.1), tint, 0.24);
  vec3 col = fibre * (0.32 + 0.5 * curve * (0.5 + 0.5 * arch)) * (0.8 + 0.4 * thread);
  col += mix(vec3(0.72), tint, 0.42) * sheen * curve * (0.35 + 0.65 * arch) * (0.55 + 0.6 * thread) * 0.52;
  // the lacquer on top
  return col + 0.13 * lamp(px, 170.0) + 0.05 * lamp(px, 420.0);
}`);

/** CrackleGlaze — a pale ceramic glaze with fine cracks, the way old porcelain ages. It gleams where you point. */
export const CrackleGlaze = /* @__PURE__ */ make("CrackleGlaze", "crackle-glaze", `
// how far to the nearest crack, and which piece this is
vec2 shard(vec2 p) {
  vec2 i = floor(p), f = fract(p), mr = vec2(0), mg = vec2(0);
  float best = 9.0, edge = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y), r = g + 0.1 + 0.8 * rnd2(i + g) - f;
    float d = dot(r, r);
    if (d < best) { best = d; mr = r; mg = g; }
  }
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = mg + vec2(x, y), r = g + 0.1 + 0.8 * rnd2(i + g) - f;
    if (dot(mr - r, mr - r) > 0.0001) edge = min(edge, dot(0.5 * (mr + r), normalize(r - mr)));
  }
  return vec2(edge, rnd(i + mg + 2.0));
}
vec3 paint(vec2 px) {
  vec2 bend = (vec2(noise(px / 60.0), noise(px / 60.0 + 8.0)) - 0.5) * 26.0;
  vec2 big = shard((px + bend) / 128.0), small = shard(turn(0.8) * (px + bend * 0.7) / 47.0);
  float pool = clouds(px / 300.0 + vec2(u_time * 0.015, 0.0));
  bool bright = light(u_c[0]) > 0.5;
  vec3 deep = mix(u_c[3], u_c[4], smoothstep(0.42, 0.62, clouds(px / 420.0 + 6.0)) * 0.55);
  vec3 col = mix(u_c[0], deep, (bright ? 0.2 : 0.3) + 0.62 * smoothstep(0.3, 0.72, pool));
  col *= 0.975 + 0.05 * big.y + 0.025 * small.y;
  vec3 stain = bright ? deep * 0.32 : mix(deep, vec3(1.0), 0.5);
  float w = 1.1;
  float c1 = 1.0 - smoothstep(0.5, 0.5 + w, big.x * 128.0), c2 = 1.0 - smoothstep(0.1, 0.1 + w, small.x * 47.0);
  // young cracks come and go; the old ones took up the tea
  c2 *= smoothstep(0.38, 0.6, noise(px / 75.0 + 4.0)) * 0.55;
  col = mix(col, stain, max(c1 * 0.72, c2));
  col += 0.035 * (smoothstep(4.0, 1.5, big.x * 128.0) - c1);
  vec2 d = (px - u_at) / vec2(150.0, 90.0) + (noise(px / 95.0) - 0.5) * 0.7 + (big.y - 0.5) * 0.3;
  return col + vec3(1.0, 0.99, 0.97) * (0.34 * exp(-dot(d, d) * 1.5) + 0.08 * lamp(px, 380.0));
}`);

/** Airbrush — big round stencils sprayed from behind: a crisp edge, then a grainy fade. They drift after the pointer. */
export const Airbrush = /* @__PURE__ */ make("Airbrush", "airbrush", `
vec3 paint(vec2 px) {
  float grain = rnd(floor(px * 1.6) + 0.5), size = max(u_size.x, u_size.y * 1.3);
  vec2 lean = (u_at / u_size - 0.5) * size;
  vec3 col = mix(u_c[0], u_c[4], 0.34 * smoothstep(1.1, 0.1, length(px - u_size * vec2(0.85, 1.05)) / size + (grain - 0.5) * 0.2));
  for (int k = 0; k < 4; k++) {
    float n = float(k), t = u_time * (0.06 + 0.012 * n) + n * 1.9;
    vec2 mid = u_size * 0.5 + size * vec2(0.42 * sin(t + n), 0.27 * cos(t * 0.8 + n * 2.3)) + lean * (0.05 + 0.035 * n);
    float r = size * (0.36 - 0.045 * n), d = r - length(px - mid);
    // one side of the rim holds more paint, as if sprayed at an angle
    vec2 way = normalize(px - mid + 0.001);
    float side = 0.5 + 0.5 * dot(way, vec2(cos(n * 2.1 + 0.6), sin(n * 2.1 + 0.6)));
    float spray = exp(-max(d, 0.0) / (r * (0.16 + 0.46 * side))) * (0.25 + 0.75 * side);
    spray *= 0.74 + 0.52 * grain;
    vec3 ink = k == 0 ? u_c[1] : k == 1 ? u_c[2] : k == 2 ? u_c[4] : u_c[3];
    float soft = 0.75;
    col = mix(col, ink, clamp(spray, 0.0, 1.0) * smoothstep(-soft, soft, d));
  }
  return col + (grain - 0.5) * 0.045;
}`);

/** Guilloche — the fine woven lines of banknotes and certificates. They bend around the pointer, like under a lens. */
export const Guilloche = /* @__PURE__ */ make("Guilloche", "guilloche", `
float line(float v, float thick) {
  float w = max(fwidth(v), 0.0001), d = abs(fract(v) - 0.5) / w;
  // where lines crowd together, fade to an even tint instead of shimmering
  return mix(1.0 - smoothstep(thick - 0.5, thick + 0.5, d), thick * 0.8, smoothstep(0.35, 0.8, w));
}
vec3 paint(vec2 px) {
  vec2 pull = px - u_at;
  px -= pull * lamp(px, 120.0) * 0.32 * u_on;
  float t = u_time * 0.12;
  vec2 mid = u_size * 0.5, d = px - mid;
  float r = length(d), a = atan(d.y, d.x), big = min(u_size.x * 0.46, max(u_size.y * 0.62, 210.0));
  // the ground: two sets of waves, crossing
  float swell = 14.0 * sin(px.x / 97.0 + t) + 8.0 * sin(px.x / 41.0 - t * 1.4);
  float back = max(line((px.y + swell) / 10.0, 0.42), line((px.y - swell * 1.1) / 10.0 + 0.5, 0.42));
  // the rosette: rings pushed in and out by petals, laid over each other out of step
  float rose = 0.0;
  for (int k = 0; k < 3; k++) {
    float n = float(k), petals = 8.0 + 4.0 * n, turn_ = t * (k == 1 ? -0.5 : 0.4) + n * 0.7;
    float wave = sin(a * petals + turn_) * (0.35 + 0.65 * sin(r / big * 3.14159));
    rose = max(rose, line(r / 11.5 + wave * (2.7 - 0.5 * n) + n * 0.33, 0.5));
  }
  float rim = big * (1.0 + 0.045 * sin(a * 24.0 + t)), in_ = 1.0 - smoothstep(rim - 1.0, rim + 1.0, r);
  float edge = 1.0 - smoothstep(0.7, 1.7, min(abs(r - rim), abs(r - rim + 6.0)));
  float hollow = smoothstep(big * 0.13 - 1.0, big * 0.13 + 1.0, r);
  float sweep = px.x / u_size.x + 0.12 * sin(px.y / 150.0 + t);
  vec3 ink = mix(u_c[1], u_c[2], smoothstep(0.2, 0.55, sweep));
  ink = mix(ink, u_c[3], smoothstep(0.6, 0.95, sweep));
  vec3 paper = mix(u_c[0], ink, 0.07);
  vec3 col = mix(paper, ink, back * (1.0 - in_) * 0.5);
  col = mix(col, ink, max(rose * in_ * hollow * 0.92, edge));
  return col;
}`);

/** PoolLight — sunlight wandering over the tiles of a swimming pool. The pointer stirs the water. */
export const PoolLight = /* @__PURE__ */ make("PoolLight", "pool-light", `
float net(vec2 p, float t) {
  p += 0.24 * vec2(sin(p.y * 2.1 + t), cos(p.x * 1.8 - t * 0.9));
  vec2 i = floor(p), f = fract(p);
  float a = 9.0, b = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(x, y);
    float d = length(g + 0.5 + 0.4 * sin(t + 6.283 * rnd2(i + g)) - f);
    if (d < a) { b = a; a = d; } else if (d < b) b = d;
  }
  float gap = b - a;
  return exp(-gap * 15.0) + 0.3 * exp(-gap * 4.0);
}
vec3 paint(vec2 px) {
  float t = u_time * 0.55;
  vec2 d = px - u_at;
  float r = length(d);
  px += d / max(r, 1.0) * sin(r / 15.0 - u_time * 5.0) * 8.0 * exp(-r / 110.0) * u_on;
  // tiles, seen through moving water
  vec2 sway = 5.5 * vec2(sin(px.y / 46.0 + t * 1.3) + sin(px.y / 23.0 - t), cos(px.x / 52.0 - t * 1.1) + cos(px.x / 27.0 + t));
  vec2 q = (px + sway) / 44.0, id = floor(q), f = abs(fract(q) - 0.5);
  float grout = smoothstep(0.445, 0.475, max(f.x, f.y));
  float deep = px.y / u_size.y;
  vec3 water = mix(u_c[4], u_c[3], 0.25 + 0.5 * smoothstep(0.1, 1.0, deep + 0.3 * (clouds(px / 420.0) - 0.5)));
  vec3 col = water * (0.8 + 0.1 * rnd(id));
  col = mix(col, mix(water, vec3(1.0), 0.32), grout * 0.55);
  vec2 p = (px + sway * 0.6) / 118.0;
  float sun = net(p, t) * 0.62 + net(turn(0.9) * p * 1.55 + 4.0, t * 1.2) * 0.36;
  col += mix(vec3(1.0, 0.99, 0.92), water, 0.18) * pow(sun, 1.25) * 0.72;
  return col;
}`);
