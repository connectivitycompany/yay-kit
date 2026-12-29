import type { Palette } from "./looks";
import { setSeason } from "./season";

const PALETTE_KEY = "yay-palette";
const CSS_KEY = "yay-custom-css"; // the page's first script puts this on before anything is painted
const OWN_KEY = "yay-own-colours";
const STYLE_ID = "yay-custom-palette";

export interface OwnColours {
  baseId: string;
  base: Palette;
  colours: Palette;
}

/** Lines, wells and hovers follow the colours you pick. */
export const quietColours = {
  "--yay-color-line": "color-mix(in oklab, var(--yay-color-fg) 16%, var(--yay-color-surface))",
  "--yay-color-sunken": "color-mix(in oklab, var(--yay-color-fg) 6%, var(--yay-color-canvas))",
  "--yay-color-primary-hover": "color-mix(in oklab, var(--yay-color-primary) 86%, black)",
  "--yay-color-accent-hover": "color-mix(in oklab, var(--yay-color-accent) 86%, black)",
  "--yay-color-success-hover": "color-mix(in oklab, var(--yay-color-success) 86%, black)",
};

/** These are light colours, so dark mode keeps its own. */
export const ownCss = (colours: Palette, selector = ':root:not([data-theme="dark"])') =>
  `${selector} {\n${[...Object.entries(colours).map(([role, hex]) => [`--yay-color-${role}`, hex]), ...Object.entries(quietColours)].map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}`;

const siteCss = (colours: Palette) => ownCss(colours, ':root[data-palette="custom"]:not([data-theme="dark"]):not([data-season])');

/** Puts your colours on the whole site and remembers them. A style you're wearing keeps its fonts and corners. */
export const showOnSite = (own: OwnColours) => {
  const css = siteCss(own.colours);
  const root = document.documentElement;
  const sheet = document.getElementById(STYLE_ID) ?? document.head.appendChild(Object.assign(document.createElement("style"), { id: STYLE_ID }));
  sheet.textContent = css;
  if (root.dataset.season) setSeason(null);
  root.dataset.palette = "custom";
  try {
    localStorage.setItem(PALETTE_KEY, "custom");
    localStorage.setItem(CSS_KEY, css);
    localStorage.setItem(OWN_KEY, JSON.stringify(own));
  } catch {
    // private windows can refuse storage: the colours still show until the next page load
  }
};

/** Your colours, when it's them the site is showing. */
export const ownOnSite = (): OwnColours | null => {
  if (document.documentElement.dataset.palette !== "custom") return null;
  try {
    const own = JSON.parse(localStorage.getItem(OWN_KEY) ?? "null") as OwnColours | null;
    return own && localStorage.getItem(CSS_KEY) === siteCss(own.colours) ? own : null;
  } catch {
    return null;
  }
};
