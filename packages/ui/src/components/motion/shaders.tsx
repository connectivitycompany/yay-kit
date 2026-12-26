"use client";

import * as React from "react";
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

function getBench(): Bench | null {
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
}

function getProgram(b: Bench, paint: string): Program | null {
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
}

/** Any CSS colour, var() included, as three numbers from 0 to 1. */
function readColours(near: Element, colours: string[]) {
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
}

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
export function Shader({ paint, colors = themeInks, speed = 1, style, ...props }: ShaderProps) {
  const inks = colors.length ? colors : themeInks;
  const key = inks.join("|");
  const scene = React.useCallback((): Scene => {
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
}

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
