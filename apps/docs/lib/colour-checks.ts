import type { Palette, Role } from "./looks";

const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
const lum = (h: string) => {
  const [r, g, b] = rgb(h).map(toLin) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

const M = {
  normal: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
};
const oklab = (h: string, m: number[][]) => {
  const l0 = rgb(h).map(toLin);
  const [r, g, b] = m.map((row) => Math.max(0, row[0]! * l0[0]! + row[1]! * l0[1]! + row[2]! * l0[2]!)) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s];
};
const dE = (a: string, b: string, m: number[][]) => {
  const [x, y] = [oklab(a, m), oklab(b, m)];
  return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!) * 100;
};

/** `ink` has to stand out from `ground`. */
const pairs: { label: string; ink: Role; ground: Role; min: number }[] = [
  { label: "Text on the page", ink: "fg", ground: "canvas", min: 4.5 },
  { label: "Text on cards", ink: "fg", ground: "surface", min: 4.5 },
  { label: "Quiet text on the page", ink: "fg-muted", ground: "canvas", min: 4.5 },
  { label: "Quiet text on cards", ink: "fg-muted", ground: "surface", min: 4.5 },
  { label: "Text on the main button", ink: "on-primary", ground: "primary", min: 4.5 },
  { label: "Text on accent", ink: "on-accent", ground: "accent", min: 4.5 },
  { label: "Text on success", ink: "on-success", ground: "success", min: 4.5 },
  { label: "Main button on the page", ink: "primary", ground: "canvas", min: 3 },
];

export const readability = (p: Palette) =>
  pairs.map((pair) => {
    const ratio = contrast(p[pair.ink], p[pair.ground]);
    return { ...pair, ratio, ok: ratio >= pair.min };
  });

export const colourBlindness = (p: Palette) =>
  ([["primary", "success"], ["primary", "accent"], ["accent", "success"]] as const).map(([a, b]) => {
    const [deutan, protan] = [dE(p[a], p[b], M.deutan), dE(p[a], p[b], M.protan)];
    return { a, b, normal: dE(p[a], p[b], M.normal), deutan, protan, worst: Math.min(deutan, protan) };
  });

const toward = (from: string, to: 0 | 255, part: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(from.slice(i, i + 2), 16) * (1 - part) + to * part).toString(16).padStart(2, "0")).join("")}`;

const nearestShade = (from: string, passes: (shade: string) => boolean) => {
  for (let step = 1; step <= 50; step++)
    for (const end of [0, 255] as const) {
      const shade = toward(from, end, step / 50);
      if (passes(shade)) return shade;
    }
  return null;
};

/**
 * The smallest change that makes a pair readable: a lighter or darker shade of the text that reads on everything
 * it sits on or, when no shade can (white cards on a mid-brown page), a shade of what's behind it.
 */
export const smallestFix = (p: Palette, ink: Role, ground: Role, min: number): { role: Role; hex: string } | null => {
  const rules = pairs.filter((pair) => pair.ink === ink);
  const text = nearestShade(p[ink], (shade) => rules.every((rule) => contrast(shade, p[rule.ground]) >= rule.min));
  if (text) return { role: ink, hex: text };
  const behind = nearestShade(p[ground], (shade) => contrast(p[ink], shade) >= min);
  return behind ? { role: ground, hex: behind } : null;
};

/** "#abc", "abc" or "#AABBCC" as "#aabbcc"; null for anything that isn't a hex code. */
export const sixDigits = (text: string) => {
  const hex = text.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  return /^[0-9a-f]{3}$/.test(hex) ? `#${[...hex].map((c) => c + c).join("")}` : null;
};
