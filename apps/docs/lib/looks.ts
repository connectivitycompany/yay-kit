/** The built-in looks in light mode, for the theme builder and the emails. The full ones are in @yaykit/tokens/themes.css. */
export type Role = "canvas" | "surface" | "fg" | "fg-muted" | "primary" | "on-primary" | "accent" | "on-accent" | "success" | "on-success";
export type Palette = Record<Role, string>;

export const presets: Record<string, { label: string; light: Palette }> = {
  sage: { label: "Sage", light: { canvas: "#f4f5f2", surface: "#fffffd", fg: "#121412", "fg-muted": "#5e655e", primary: "#4d6b00", "on-primary": "#ffffff", accent: "#7b2d3b", "on-accent": "#ffffff", success: "#1f6f6c", "on-success": "#ffffff" } },
  "black-white": { label: "Black & White", light: { canvas: "#fafafa", surface: "#ffffff", fg: "#0a0a0a", "fg-muted": "#595959", primary: "#0a0a0a", "on-primary": "#ffffff", accent: "#d4d4d4", "on-accent": "#0a0a0a", success: "#595959", "on-success": "#ffffff" } },
  cobalt: { label: "Cobalt", light: { canvas: "#f5f7fa", surface: "#ffffff", fg: "#0d1b2e", "fg-muted": "#4b5b73", primary: "#1746a2", "on-primary": "#ffffff", accent: "#f2b632", "on-accent": "#0d1b2e", success: "#0f7a56", "on-success": "#ffffff" } },
  midnight: { label: "Midnight", light: { canvas: "#f2f4f8", surface: "#ffffff", fg: "#0b0e1c", "fg-muted": "#50566f", primary: "#0b665d", "on-primary": "#ffffff", accent: "#ff8b6a", "on-accent": "#0b0e1c", success: "#3a7416", "on-success": "#ffffff" } },
  clinic: { label: "Clinic", light: { canvas: "#f4f8f9", surface: "#ffffff", fg: "#132b33", "fg-muted": "#4c656e", primary: "#24687f", "on-primary": "#ffffff", accent: "#f7c5ab", "on-accent": "#132b33", success: "#2c7a52", "on-success": "#ffffff" } },
  "high-contrast": { label: "High Contrast", light: { canvas: "#ffffff", surface: "#ffffff", fg: "#000000", "fg-muted": "#333333", primary: "#00349e", "on-primary": "#ffffff", accent: "#ffdd00", "on-accent": "#000000", success: "#004d26", "on-success": "#ffffff" } },
  rosewood: { label: "Rosewood", light: { canvas: "#faf6f6", surface: "#ffffff", fg: "#1f1012", "fg-muted": "#6e4b50", primary: "#935058", "on-primary": "#ffffff", accent: "#e0a41f", "on-accent": "#1f1012", success: "#1f6f6c", "on-success": "#ffffff" } },
  mono: { label: "Mono", light: { canvas: "#f4f4f2", surface: "#ffffff", fg: "#111111", "fg-muted": "#5b5b5b", primary: "#111111", "on-primary": "#ffffff", accent: "#ffd84d", "on-accent": "#111111", success: "#16743f", "on-success": "#ffffff" } },
};

export const seasons: Record<string, { label: string; blurb: string; light: Palette }> = {
  winter: { label: "Winter", blurb: "Frost blue and berry red, light snow.", light: { canvas: "#f1f5f9", surface: "#ffffff", fg: "#12202e", "fg-muted": "#4d6072", primary: "#1d4f7c", "on-primary": "#ffffff", accent: "#b3202f", "on-accent": "#ffffff", success: "#2f6b3f", "on-success": "#ffffff" } },
  spring: { label: "Spring", blurb: "Blossom pink and yellow, a few petals.", light: { canvas: "#f6f7ee", surface: "#ffffff", fg: "#1d2a17", "fg-muted": "#56634b", primary: "#a8325e", "on-primary": "#ffffff", accent: "#f5d65b", "on-accent": "#1d2a17", success: "#2f7a3d", "on-success": "#ffffff" } },
  summer: { label: "Summer", blurb: "Sea teal and lemon, glints of light.", light: { canvas: "#f2fafa", surface: "#ffffff", fg: "#08292e", "fg-muted": "#456268", primary: "#00707c", "on-primary": "#ffffff", accent: "#ffcf33", "on-accent": "#08292e", success: "#3c7a1e", "on-success": "#ffffff" } },
  autumn: { label: "Autumn", blurb: "Burnt orange and moss, a few leaves.", light: { canvas: "#f7f0e6", surface: "#fffdf9", fg: "#2c1a10", "fg-muted": "#6d5443", primary: "#a63f0a", "on-primary": "#ffffff", accent: "#e5ab2b", "on-accent": "#2c1a10", success: "#55681a", "on-success": "#ffffff" } },
  launch: { label: "Launch", blurb: "Electric blue and orange, confetti.", light: { canvas: "#f3f4fb", surface: "#ffffff", fg: "#10142e", "fg-muted": "#525878", primary: "#1f35d6", "on-primary": "#ffffff", accent: "#ff8a3d", "on-accent": "#10142e", success: "#0e7a5f", "on-success": "#ffffff" } },
};

/** The four shapes. Sticker Pop is what you get without `data-style`. */
export const shapes = [
  { id: "calm", label: "Calm", about: "flat and straight", radius: 12, fonts: ["outfit", "ibm-plex-sans"] },
  { id: "sticker", label: "Sticker Pop", about: "tilted stickers", radius: 14, fonts: ["bricolage-grotesque", "figtree"] },
  { id: "block", label: "Print Block", about: "square and bold", radius: 0, fonts: ["bricolage-grotesque", "ibm-plex-sans"] },
  { id: "pebble", label: "Pebble", about: "round and soft", radius: 999, fonts: ["outfit", "figtree"] },
] as const;

export type Shape = (typeof shapes)[number]["id"];
