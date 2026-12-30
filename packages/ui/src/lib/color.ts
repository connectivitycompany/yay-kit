/** Small colour helpers for the colour picker (HSV ↔ hex), no dependency. */

export interface Hsv {
  h: number; // 0–360
  s: number; // 0–1
  v: number; // 0–1
}

export const normalizeHex = (input: string): string | null => {
  let h = input.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(h)) h = h.split("").map((c) => c + c).join("");
  return /^[0-9a-f]{6}$/.test(h) ? `#${h}` : null;
};

export const hexToRgb = (hex: string) => {
  const h = normalizeHex(hex) ?? "#000000";
  return { r: parseInt(h.slice(1, 3), 16), g: parseInt(h.slice(3, 5), 16), b: parseInt(h.slice(5, 7), 16) };
};

export const rgbToHex = (r: number, g: number, b: number) => `#${[r, g, b].map((n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, "0")).join("")}`;

export const hexToHsv = (hex: string): Hsv => {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), d = max - min;
  let h = 0;
  if (d) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
};

export const hsvToHex = ({ h, s, v }: Hsv) => {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
};

/** Relative luminance → whether dark or light text reads better on this colour. */
export const readableOn = (hex: string): "dark" | "light" => {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  // where black and white stand out equally well
  return L > 0.179 ? "dark" : "light";
};

/** A rough human name for screen readers ("light warm yellow"). */
export const describeColor = (hex: string) => {
  const { h, s, v } = hexToHsv(hex);
  if (v < 0.12) return "black";
  if (s < 0.1) return v > 0.92 ? "white" : v > 0.6 ? "light grey" : v > 0.3 ? "grey" : "dark grey";
  const names = ["red", "orange", "yellow", "lime", "green", "teal", "cyan", "blue", "indigo", "purple", "pink", "red"];
  const name = names[Math.round(h / 32.7) % names.length];
  const tone = v < 0.45 ? "dark " : v > 0.85 && s < 0.5 ? "light " : "";
  return `${tone}${name}`;
};
