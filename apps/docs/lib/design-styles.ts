/** The ready-made styles, for the Themes page. Their CSS is in @yaykit/tokens/looks.css. */
export const designStyles = [
  { id: "minimal", name: "Minimal", about: "Quiet greys, hairlines and room to breathe.", fonts: [["Instrument Sans", "instrument-sans"]] },
  { id: "swiss", name: "Swiss", about: "A strict grid, big type, one red.", fonts: [["Archivo", "archivo"]] },
  { id: "editorial", name: "Editorial", about: "Serif headlines and warm paper, like a good magazine.", fonts: [["Newsreader", "newsreader"], ["Instrument Sans", "instrument-sans"]] },
  { id: "retro", name: "Retro", about: "Burnt orange, mustard and teal, straight from 1974.", fonts: [["Caprasimo", "caprasimo"], ["Figtree", "figtree"]] },
  { id: "pop-art", name: "Pop Art", about: "Primary colours, thick outlines and printed dots.", fonts: [["Anton", "anton"], ["Archivo", "archivo"]] },
  { id: "y2k", name: "Y2K", about: "Brushed silver, glossy buttons and a little pink.", fonts: [["Unbounded", "unbounded"], ["Outfit", "outfit"]] },
  { id: "clay", name: "Clay", about: "Soft matte shapes you want to press.", fonts: [["Nunito", "nunito"]] },
  { id: "cyberpunk", name: "Cyberpunk", about: "Acid yellow on black. Best in dark mode.", fonts: [["Chakra Petch", "chakra-petch"], ["IBM Plex Sans", "ibm-plex-sans"]] },
] as const;

export type DesignStyle = (typeof designStyles)[number];
export type DesignStyleId = DesignStyle["id"];

export const isDesignStyle = (id?: string | null): id is DesignStyleId => designStyles.some((s) => s.id === id);

/** Caprasimo and Anton come in one weight. */
export const fontWeights = (slug: string) => (slug === "caprasimo" || slug === "anton" ? [400] : [400, 600, 700]);

/** What to install and paste. */
export const styleSetup = ({ id, fonts }: DesignStyle) => ({
  install: `npm install ${fonts.map(([, slug]) => `@fontsource/${slug}`).join(" ")}`,
  css: [
    `/* in your global CSS */`,
    ...fonts.flatMap(([, slug]) => fontWeights(slug).map((w) => `@import "@fontsource/${slug}/${w}.css";`)),
    `@import "tailwindcss";`,
    `@import "@yaykit/tokens/tokens.css";`,
    `@import "@yaykit/tokens/looks.css";`,
    `@import "@yaykit/ui/styles.css";`,
    `@source "../node_modules/@yaykit/ui/dist";`,
  ].join("\n"),
  html: `<html data-look="${id}">`,
});
