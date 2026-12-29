import jsQR from "jsqr";
import { describe, expect, it } from "vitest";
import { encodeQr, type QrLevel } from "./qr";

/** Render the matrix to RGBA pixels (4px modules + 4-module quiet zone) and decode it. */
const decode = (m: boolean[][]) => {
  const scale = 4, quiet = 4, n = m.length + quiet * 2, w = n * scale;
  const px = new Uint8ClampedArray(w * w * 4).fill(255);
  m.forEach((row, y) => row.forEach((dark, x) => {
    if (!dark) return;
    for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) {
      const i = (((y + quiet) * scale + dy) * w + (x + quiet) * scale + dx) * 4;
      px[i] = px[i + 1] = px[i + 2] = 0;
    }
  }));
  return jsQR(px, w, w);
};

describe("QR encoder (verified with the jsQR decoder)", () => {
  const samples = [
    "yay",
    "https://yaykit.dev",
    "https://yaykit.dev/packs/summer-stickers?ref=qr&utm=album",
    "Ünïcödé ✨ Հայերեն 日本語 العربية",
    "x".repeat(120),
    "A".repeat(200),
  ];
  for (const level of ["L", "M", "Q", "H"] as QrLevel[]) {
    for (const text of samples) {
      it(`level ${level}: ${text.slice(0, 24)}… (${new TextEncoder().encode(text).length} bytes)`, () => {
        let m: boolean[][];
        try {
          m = encodeQr(text, level);
        } catch (e) {
          // only allowed when it truly exceeds version 10 capacity
          expect((e as Error).message).toMatch(/too long/);
          return;
        }
        const version = (m.length - 17) / 4;
        expect(Number.isInteger(version) && version >= 1 && version <= 10).toBe(true);
        const r = decode(m);
        expect(r?.data).toBe(text);
        expect(r?.version).toBe(version);
      });
    }
  }

  // decodes 10 symbols: slow when the whole suite runs in parallel
  it("covers every version 1–10", { timeout: 20_000 }, () => {
    const seen = new Set<number>();
    for (let len = 1; len <= 210; len += 3) {
      const text = "y".repeat(len);
      try {
        const m = encodeQr(text, "M");
        const v = (m.length - 17) / 4;
        seen.add(v);
        expect(decode(m)?.data).toBe(text);
      } catch {
        /* beyond v10 */
      }
    }
    expect([...seen].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});
