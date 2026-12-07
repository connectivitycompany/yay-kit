import { describe, expect, it } from "vitest";
import { SYSTEM_STEPS, colorSystemCss, contrastRatio, createColorSystem, hexToOklch, oklchToHex } from "./color-system";

const hues = Array.from({ length: 24 }, (_, i) => i * 15);
const samples = [
  "#006fff", "#935058", "#ffd84d", "#ffff00", "#00ff00", "#ffffff", "#000000", "#808080", "#e5683a", "#00627b", "#f2a2de", "#1f1012",
  // a sweep of 24 hues at three lightness levels
  ...hues.flatMap((h) => [0.45, 0.65, 0.85].map((L) => oklchToHex(L, 0.15, h))),
];

describe("createColorSystem", () => {
  it("makes 9 ramps × 13 shades, with the brand colour on its own step", () => {
    const sys = createColorSystem("#006FFF");
    expect(Object.keys(sys.ramps)).toHaveLength(9);
    for (const r of Object.values(sys.ramps)) expect(Object.keys(r)).toHaveLength(13);
    expect(Object.values(sys.ramps.brand)).toContain("#006fff");
    // lighter to darker
    const L = SYSTEM_STEPS.map((s) => hexToOklch(sys.ramps.brand[s])[0]);
    for (let i = 1; i < L.length; i++) expect(L[i]!).toBeLessThan(L[i - 1]!);
  });

  it.each(samples)("every text/background pair passes WCAG for %s", (hex) => {
    const sys = createColorSystem(hex);
    const failing = sys.checks.filter((c) => c.ratio < c.min);
    expect(failing).toEqual([]);
    // checks are honest
    for (const c of sys.checks) expect(c.ratio).toBeCloseTo(contrastRatio(sys[c.mode][c.text], sys[c.mode][c.on]), 1);
  });

  it("keeps the brand colour as primary when it already reads well", () => {
    expect(createColorSystem("#935058").light.primary).toBe("#935058");
    // a pale yellow can't carry white text, so a darker shade of it is used
    const y = createColorSystem("#ffd84d");
    expect(y.light.primary).not.toBe("#ffd84d");
    expect(contrastRatio(y.light.primary, "#ffffff")).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps the accents clear of warning and error hues", () => {
    const sys = createColorSystem("#006fff"); // its straight complement would be warning-yellow
    const h = hexToOklch(sys.ramps.complementary[500])[2];
    for (const u of [25, 78, 150, 258]) expect(Math.abs(((h - u + 540) % 360) - 180)).toBeGreaterThanOrEqual(29);
  });

  it("writes CSS for light and dark", () => {
    const css = colorSystemCss(createColorSystem("#006fff"), "rhapsody");
    expect(css).toContain('[data-palette="rhapsody"] {');
    expect(css).toContain('[data-theme="dark"][data-palette="rhapsody"]');
    expect(css).toMatch(/--yay-brand-500: #[0-9a-f]{6};/);
    expect(css).toContain("--yay-color-primary:");
    expect(() => createColorSystem("not a colour")).toThrow();
  });
});
