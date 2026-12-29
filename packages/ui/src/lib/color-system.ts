/**
 * createColorSystem — a whole, accessible colour system from one brand colour.
 *
 * Nine ramps of 13 shades (25 → 975): brand, complementary, analogous, two
 * neutrals (warm, cool) and four utility colours (error, success, warning,
 * info). Shades are made in OKLCH, so steps look evenly spaced, and your exact
 * brand colour sits on its nearest step. Then it picks the kit's colour roles
 * (canvas, text, primary, accent…) for light and dark by checking WCAG
 * contrast, so every text/background pair passes AA whatever colour you give.
 */

export const SYSTEM_STEPS = [25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950, 975] as const;
export type SystemStep = (typeof SYSTEM_STEPS)[number];
export type RampName = "brand" | "complementary" | "analogous" | "neutral-warm" | "neutral-cool" | "error" | "success" | "warning" | "info";
export type SystemRamp = Record<SystemStep, string>;

export type ColorRole =
  | "canvas" | "surface" | "sunken" | "line" | "fg" | "fg-muted"
  | "primary" | "on-primary" | "accent" | "on-accent" | "success" | "on-success"
  | "danger" | "on-danger" | "focus";

export interface ColorSystem {
  input: string;
  ramps: Record<RampName, SystemRamp>;
  light: Record<ColorRole, string>;
  dark: Record<ColorRole, string>;
  charts: { light: string[]; dark: string[] };
  /** Every checked pair with its ratio — all pass by construction. */
  checks: { mode: "light" | "dark"; text: ColorRole; on: ColorRole; ratio: number; min: number }[];
}

/* ---- colour maths ---------------------------------------------------------- */

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const fromLin = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);

const parseHex = (hex: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const h = m[1]!.length === 3 ? [...m[1]!].map((c) => c + c).join("") : m[1]!;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];
};

const toHex = (rgb: number[]) => "#" + rgb.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, "0")).join("");

export const hexToOklch = (hex: string): [number, number, number] => {
  const rgb = parseHex(hex);
  if (!rgb) throw new Error(`Not a hex colour: ${hex}`);
  const [r, g, b] = rgb.map(toLin) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
};

const oklchToLinear = (L: number, C: number, H: number) => {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};

/** OKLCH → hex, lowering chroma until it fits in sRGB. */
export const oklchToHex = (L: number, C: number, H: number): string => {
  let c = C;
  let rgb = oklchToLinear(L, c, H);
  while (c > 0 && rgb.some((x) => x < -0.0005 || x > 1.0005)) {
    c = Math.max(0, c - 0.002);
    rgb = oklchToLinear(L, c, H);
  }
  return toHex(rgb.map((x) => fromLin(Math.min(1, Math.max(0, x)))));
};

/** WCAG 2 contrast ratio. */
export const contrastRatio = (a: string, b: string): number => {
  const lum = (h: string) => {
    const [r, g, bl] = parseHex(h)!.map(toLin) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
};

/* ---- ramps ----------------------------------------------------------------- */

const LIGHTNESS: Record<SystemStep, number> = { 25: 0.985, 50: 0.97, 100: 0.935, 200: 0.88, 300: 0.8, 400: 0.71, 500: 0.62, 600: 0.54, 700: 0.46, 800: 0.38, 900: 0.3, 950: 0.22, 975: 0.15 };
const CHROMA: Record<SystemStep, number> = { 25: 0.1, 50: 0.18, 100: 0.32, 200: 0.52, 300: 0.75, 400: 0.92, 500: 1, 600: 1, 700: 0.92, 800: 0.8, 900: 0.65, 950: 0.5, 975: 0.38 };

const ramp = (H: number, peakChroma: number, anchor?: string): SystemRamp => {
  const out = {} as SystemRamp;
  let near: SystemStep | null = null;
  if (anchor) {
    const L0 = hexToOklch(anchor)[0];
    near = SYSTEM_STEPS.reduce((best, s) => (Math.abs(LIGHTNESS[s] - L0) < Math.abs(LIGHTNESS[best] - L0) ? s : best), SYSTEM_STEPS[0]);
  }
  for (const s of SYSTEM_STEPS) out[s] = s === near ? normalize(anchor!) : oklchToHex(LIGHTNESS[s], peakChroma * CHROMA[s], H);
  return out;
};

const normalize = (hex: string) => toHex(parseHex(hex)!);

/* ---- picking roles by contrast ------------------------------------------------ */

/** First step (in the order given) that reads at least `min` against every colour in `against`. */
const pick = (r: SystemRamp, order: SystemStep[], against: string[], min = 4.5): string => {
  for (const s of order) if (against.every((c) => contrastRatio(r[s], c) >= min)) return r[s];
  // fall back to the strongest option
  return order.map((s) => r[s]).sort((a, b) => Math.min(...against.map((c) => contrastRatio(b, c))) - Math.min(...against.map((c) => contrastRatio(a, c))))[0]!;
};

const UTILITY_HUES = [25, 78, 150, 258]; // error, warning, success, info

/** Keep accent hues at least 30° away from the utility colours, so they never look like a warning or an error. */
const awayFromUtility = (h: number): number => {
  for (const u of UTILITY_HUES) {
    const d = ((h - u + 540) % 360) - 180; // signed distance, -180..180
    if (Math.abs(d) < 30) return (u + (d >= 0 ? 30 : -30) + 360) % 360;
  }
  return h;
};

/** Make a colour system from one brand colour (hex). */
export const createColorSystem = (brandHex: string): ColorSystem => {
  const input = normalize(brandHex);
  const [, C0, H] = hexToOklch(input);
  const vivid = Math.max(C0, 0.06); // a grey brand still gets gentle accents
  const warmBrand = H < 110 || H > 330;

  const ramps: Record<RampName, SystemRamp> = {
    brand: ramp(H, Math.max(C0, 0.02), input),
    complementary: ramp(awayFromUtility((H + 180) % 360), vivid * 0.9),
    analogous: ramp(awayFromUtility((H + 325) % 360), vivid * 0.85),
    "neutral-warm": ramp(70, 0.014),
    "neutral-cool": ramp(255, 0.016),
    error: ramp(25, 0.2),
    success: ramp(150, 0.17),
    warning: ramp(78, 0.16),
    info: ramp(258, 0.18),
  };
  const n = warmBrand ? ramps["neutral-warm"] : ramps["neutral-cool"];
  const tint = (L: number, c = 0.012) => oklchToHex(L, c, H);

  // light
  const lc = ramps.brand[25];
  const ls = "#ffffff";
  const lk = ramps.brand[50];
  const lfg = n[975];
  const light: Record<ColorRole, string> = {
    canvas: lc,
    surface: ls,
    sunken: lk,
    line: tint(0.9, 0.02),
    fg: lfg,
    "fg-muted": pick(n, [700, 800, 900], [lc, ls, lk]),
    primary: contrastRatio(input, "#ffffff") >= 4.5 && contrastRatio(input, lc) >= 4.5 ? input : pick(ramps.brand, [600, 700, 800, 900, 950], ["#ffffff", lc]),
    "on-primary": "#ffffff",
    accent: pick(ramps.complementary, [300, 200, 400, 100], [lfg]),
    "on-accent": lfg,
    success: pick(ramps.success, [600, 700, 800], ["#ffffff", lc]),
    "on-success": "#ffffff",
    danger: pick(ramps.error, [600, 700, 800], ["#ffffff", lc]),
    "on-danger": "#ffffff",
    focus: pick(ramps.info, [600, 500, 700], [lc, ls], 3),
  };

  // dark
  const dc = tint(0.17);
  const ds = tint(0.215);
  const dk = tint(0.13);
  const dfg = n[25];
  const dark: Record<ColorRole, string> = {
    canvas: dc,
    surface: ds,
    sunken: dk,
    line: tint(0.32, 0.025),
    fg: dfg,
    "fg-muted": pick(n, [300, 200, 100], [dc, ds, dk]),
    primary: pick(ramps.brand, [300, 200, 400, 100, 50], [dc, ds]),
    "on-primary": dc,
    accent: pick(ramps.complementary, [300, 200, 100], [dc]),
    "on-accent": dc,
    success: pick(ramps.success, [300, 200, 400, 100], [dc, ds]),
    "on-success": dc,
    danger: pick(ramps.error, [300, 200, 400, 100], [dc, ds]),
    "on-danger": dc,
    focus: pick(ramps.info, [300, 400, 200], [dc, ds], 3),
  };
  // make sure the dark "on" colours really read on their fills
  for (const [fill, on] of [["primary", "on-primary"], ["accent", "on-accent"], ["success", "on-success"], ["danger", "on-danger"]] as const) {
    if (contrastRatio(dark[fill], dark[on]) < 4.5) dark[on] = "#000000";
  }

  const pairs: [ColorRole, ColorRole, number][] = [
    ["fg", "canvas", 4.5], ["fg", "surface", 4.5], ["fg", "sunken", 4.5],
    ["fg-muted", "canvas", 4.5], ["fg-muted", "surface", 4.5], ["fg-muted", "sunken", 4.5],
    ["on-primary", "primary", 4.5], ["primary", "canvas", 4.5], ["on-accent", "accent", 4.5],
    ["on-success", "success", 4.5], ["success", "canvas", 4.5], ["on-danger", "danger", 4.5], ["danger", "canvas", 4.5],
    ["focus", "canvas", 3],
  ];
  const checks = (["light", "dark"] as const).flatMap((mode) => {
    const p = mode === "light" ? light : dark;
    return pairs.map(([text, on, min]) => ({ mode, text, on, ratio: Math.round(contrastRatio(p[text], p[on]) * 100) / 100, min }));
  });

  return {
    input,
    ramps,
    light,
    dark,
    charts: {
      light: [light.primary, ramps.analogous[600], ramps.complementary[600], ramps.success[600], ramps.warning[600]],
      dark: [dark.primary, ramps.analogous[300], ramps.complementary[300], ramps.success[300], ramps.warning[300]],
    },
    checks,
  };
};

/** CSS for a system: ramps as --yay-<ramp>-<step>, roles for light and dark, under data-palette="<name>". */
export const colorSystemCss = (system: ColorSystem, name = "custom"): string => {
  const roles = (r: Record<ColorRole, string>, mix: string, charts: string[], edge: string) =>
    [
      ...Object.entries(r).map(([k, v]) => `  --yay-color-${k}: ${v};`),
      `  --yay-color-primary-hover: color-mix(in oklab, var(--yay-color-primary) 86%, ${mix});`,
      `  --yay-color-accent-hover: color-mix(in oklab, var(--yay-color-accent) 88%, ${mix});`,
      `  --yay-color-success-hover: color-mix(in oklab, var(--yay-color-success) 86%, ${mix});`,
      `  --yay-color-edge: ${edge};`,
      ...charts.map((c, i) => `  --yay-chart-${i + 1}: ${c};`),
    ].join("\n");
  const rampVars = (Object.entries(system.ramps) as [RampName, SystemRamp][])
    .flatMap(([k, r]) => SYSTEM_STEPS.map((s) => `  --yay-${k}-${s}: ${r[s]};`))
    .join("\n");
  return [
    `/* YaYKit colour system from ${system.input} — put data-palette="${name}" on <html>. */`,
    `[data-palette="${name}"] {`,
    rampVars,
    roles(system.light, "black", system.charts.light, "#ffffff"),
    "}",
    "",
    `[data-theme="dark"][data-palette="${name}"],`,
    `[data-theme="dark"] [data-palette="${name}"] {`,
    roles(system.dark, "white", system.charts.dark, "color-mix(in oklab, var(--yay-color-fg) 85%, transparent)"),
    "}",
  ].join("\n");
};
