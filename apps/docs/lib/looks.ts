/** The built-in looks in light mode, for the theme builder and the emails. The full ones are in @yaykit/tokens/themes.css. */
export type Role = "canvas" | "surface" | "fg" | "fg-muted" | "primary" | "on-primary" | "accent" | "on-accent" | "success" | "on-success";
export type Palette = Record<Role, string>;

export const presets: Record<string, { label: string; light: Palette }> = {
  sage: { label: "Sage", light: { canvas: "#f4f5f2", surface: "#fffffd", fg: "#121412", "fg-muted": "#5e655e", primary: "#4d6b00", "on-primary": "#ffffff", accent: "#7b2d3b", "on-accent": "#ffffff", success: "#1f6f6c", "on-success": "#ffffff" } },
  "black-white": { label: "Black & White", light: { canvas: "#fafafa", surface: "#ffffff", fg: "#0a0a0a", "fg-muted": "#595959", primary: "#0a0a0a", "on-primary": "#ffffff", accent: "#d4d4d4", "on-accent": "#0a0a0a", success: "#595959", "on-success": "#ffffff" } },
  rosewood: { label: "Rosewood", light: { canvas: "#faf6f6", surface: "#ffffff", fg: "#1f1012", "fg-muted": "#6e4b50", primary: "#935058", "on-primary": "#ffffff", accent: "#e0a41f", "on-accent": "#1f1012", success: "#1f6f6c", "on-success": "#ffffff" } },
  spring: { label: "Spring 26", light: { canvas: "#f0eee9", surface: "#ffffff", fg: "#242b3e", "fg-muted": "#4f5a78", primary: "#423e71", "on-primary": "#ffffff", accent: "#fae48e", "on-accent": "#242b3e", success: "#1f6f6c", "on-success": "#ffffff" } },
  vivid: { label: "Vivid 26", light: { canvas: "#f2efea", surface: "#ffffff", fg: "#062738", "fg-muted": "#3f5866", primary: "#9c4089", "on-primary": "#ffffff", accent: "#e0a41f", "on-accent": "#062738", success: "#516402", "on-success": "#ffffff" } },
  earth: { label: "Earth 26", light: { canvas: "#f3eee8", surface: "#fbfaf9", fg: "#2b211e", "fg-muted": "#6a5f58", primary: "#543b36", "on-primary": "#ffffff", accent: "#e0c37f", "on-accent": "#2b211e", success: "#00627b", "on-success": "#ffffff" } },
  sticker: { label: "Sticker Pop", light: { canvas: "#fff6e9", surface: "#fffbf4", fg: "#1d1a2b", "fg-muted": "#5e5870", primary: "#d7381b", "on-primary": "#ffffff", accent: "#ffc531", "on-accent": "#1d1a2b", success: "#3fc1a0", "on-success": "#1d1a2b" } },
  riso: { label: "Riso", light: { canvas: "#f6f1e7", surface: "#fffdf8", fg: "#1b1f3b", "fg-muted": "#5a5f7d", primary: "#c42d63", "on-primary": "#ffffff", accent: "#ffd23f", "on-accent": "#1b1f3b", success: "#2a9d8f", "on-success": "#1b1f3b" } },
  pastel: { label: "Pastel", light: { canvas: "#fbf7ff", surface: "#ffffff", fg: "#2d2640", "fg-muted": "#6b6280", primary: "#6f43c9", "on-primary": "#ffffff", accent: "#ffc6d9", "on-accent": "#2d2640", success: "#9be3c8", "on-success": "#2d2640" } },
  "night-market": { label: "Night Market", light: { canvas: "#fff4e6", surface: "#fffaf2", fg: "#24140e", "fg-muted": "#6e5a4e", primary: "#b83d0c", "on-primary": "#ffffff", accent: "#3bc9db", "on-accent": "#24140e", success: "#2f9e44", "on-success": "#24140e" } },
  mono: { label: "Mono", light: { canvas: "#f4f4f2", surface: "#ffffff", fg: "#111111", "fg-muted": "#5b5b5b", primary: "#111111", "on-primary": "#ffffff", accent: "#ffd84d", "on-accent": "#111111", success: "#16743f", "on-success": "#ffffff" } },
};

export const seasons: Record<string, { label: string; blurb: string; light: Palette }> = {
  winter: { label: "Winter", blurb: "Frost blue, berry red and fir, with falling snow.", light: { canvas: "#f1f5f9", surface: "#ffffff", fg: "#12202e", "fg-muted": "#4d6072", primary: "#1d4f7c", "on-primary": "#ffffff", accent: "#b3202f", "on-accent": "#ffffff", success: "#2f6b3f", "on-success": "#ffffff" } },
  spring: { label: "Spring", blurb: "Blossom pink, daffodil and new leaves, with drifting petals.", light: { canvas: "#f6f7ee", surface: "#ffffff", fg: "#1d2a17", "fg-muted": "#56634b", primary: "#a8325e", "on-primary": "#ffffff", accent: "#f5d65b", "on-accent": "#1d2a17", success: "#2f7a3d", "on-success": "#ffffff" } },
  summer: { label: "Summer", blurb: "Sea teal, lemon and palm, with sparks of light rising.", light: { canvas: "#f2fafa", surface: "#ffffff", fg: "#08292e", "fg-muted": "#456268", primary: "#00707c", "on-primary": "#ffffff", accent: "#ffcf33", "on-accent": "#08292e", success: "#3c7a1e", "on-success": "#ffffff" } },
  autumn: { label: "Autumn", blurb: "Burnt orange, amber and moss, with falling leaves.", light: { canvas: "#f7f0e6", surface: "#fffdf9", fg: "#2c1a10", "fg-muted": "#6d5443", primary: "#a63f0a", "on-primary": "#ffffff", accent: "#e5ab2b", "on-accent": "#2c1a10", success: "#55681a", "on-success": "#ffffff" } },
  launch: { label: "Launch", blurb: "Electric blue and tangerine, with confetti.", light: { canvas: "#f3f4fb", surface: "#ffffff", fg: "#10142e", "fg-muted": "#525878", primary: "#1f35d6", "on-primary": "#ffffff", accent: "#ff8a3d", "on-accent": "#10142e", success: "#0e7a5f", "on-success": "#ffffff" } },
};

/** The four shapes. Sticker Pop is what you get without `data-style`. */
export const shapes = [
  { id: "calm", label: "Calm", about: "flat and straight", radius: 12, fonts: ["outfit", "ibm-plex-sans"] },
  { id: "sticker", label: "Sticker Pop", about: "tilted stickers", radius: 14, fonts: ["bricolage-grotesque", "figtree"] },
  { id: "block", label: "Print Block", about: "square and bold", radius: 0, fonts: ["bricolage-grotesque", "ibm-plex-sans"] },
  { id: "pebble", label: "Pebble", about: "round and soft", radius: 999, fonts: ["outfit", "figtree"] },
] as const;

export type Shape = (typeof shapes)[number]["id"];
