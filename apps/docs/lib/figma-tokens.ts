/**
 * YaYKit's theme as a design tokens file (designtokens.org), which Figma imports as variables: one file is one mode.
 * It reads the values the browser works out, so every style, palette and mode comes out right.
 */
const colors = ["canvas", "surface", "sunken", "fg", "fg-muted", "line", "edge", "cutline", "primary", "primary-hover", "on-primary", "accent", "accent-hover", "on-accent", "success", "success-hover", "on-success", "danger", "on-danger", "focus"];
const sizes = { xs: 0.75, sm: 0.875, base: 1, lg: 1.125, xl: 1.25, "2xl": 1.5, "3xl": 1.875, "4xl": 2.25, "5xl": 3, "6xl": 3.75, "7xl": 4.5 };

export interface FigmaTheme {
  look?: string;
  palette?: string;
  mode: "light" | "dark";
}

const round = (n: number) => Math.round(n * 10000) / 10000;

export const figmaTokens = ({ look, palette, mode }: FigmaTheme) => {
  // on their own, so the style the visitor picked for the site doesn't leak in
  const frame = document.createElement("iframe");
  frame.hidden = false;
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden";
  document.body.append(frame);
  const doc = frame.contentDocument!;
  document.querySelectorAll('link[rel="stylesheet"], style').forEach((sheet) => {
    const text = sheet instanceof HTMLStyleElement ? sheet.sheet : (sheet as HTMLLinkElement).sheet;
    const copy = doc.createElement("style");
    copy.textContent = [...(text?.cssRules ?? [])].map((rule) => rule.cssText).join("\n");
    if (sheet.id !== "yay-custom-palette") doc.head.append(copy);
  });
  const root = doc.documentElement;
  root.dataset.theme = mode;
  if (look) root.dataset.look = look;
  if (palette) root.dataset.palette = palette;
  // this site sets its text a little larger than the kit does
  root.style.setProperty("--yay-type-scale", "1");
  root.className = document.documentElement.className;
  const probe = doc.createElement("span");
  doc.body.append(probe);
  const style = frame.contentWindow!.getComputedStyle(probe);

  const color = (name: string) => {
    // mixing a colour with itself makes the browser answer in plain sRGB numbers
    probe.style.color = `color-mix(in srgb, var(${name}), var(${name}))`;
    const [r = 0, g = 0, b = 0, alpha = 1] = style.color.match(/-?[\d.]+(?:e-?\d+)?/g)!.map(Number).map((n) => Math.min(1, Math.max(0, n)));
    const hex = `#${[r, g, b].map((n) => Math.round(n * 255).toString(16).padStart(2, "0")).join("")}`;
    return { $type: "color", $value: { colorSpace: "srgb", components: [round(r), round(g), round(b)], alpha: round(alpha), hex } };
  };
  const px = (value: string) => {
    probe.style.width = value;
    probe.style.display = "block";
    return { $type: "dimension", $value: { value: round(parseFloat(style.width)), unit: "px" } };
  };
  const font = (name: string) => {
    probe.style.fontFamily = `var(${name})`;
    return { $type: "fontFamily", $value: style.fontFamily.split(",")[0]!.trim().replace(/^["']|["']$/g, "") };
  };
  const group = <T,>(names: string[], make: (name: string) => T) => Object.fromEntries(names.map((name) => [name, make(name)]));

  const tokens = {
    color: { ...group(colors, (name) => color(`--yay-color-${name}`)), chart: group(["1", "2", "3", "4", "5"], (n) => color(`--yay-chart-${n}`)) },
    radius: group(["sticker", "card", "pill"], (name) => px(`var(--yay-radius-${name})`)),
    outline: { width: px("var(--yay-edge-width)") },
    font: group(["display", "body"], (name) => font(`--yay-font-${name}-stack`)),
    text: Object.fromEntries(Object.entries(sizes).map(([name, rem]) => [name, px(`calc(${rem * 16}px * var(--yay-type-scale, 1))`)])),
  };
  frame.remove();
  return tokens;
};
