/**
 * Site-wide facts used by metadata, the sitemap and share images.
 * Set NEXT_PUBLIC_SITE_URL in the deploy environment once the real domain is known.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://yaykit.dev").replace(/\/$/, "");
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

export const SITE_NAME = "YaYKit";
export const SITE_TAGLINE = "Components that make you say yay";

export const SITE_DESCRIPTION =
  "YaYKit is a free, open-source React UI kit for Next.js, Vite and any React 19 app: 300+ accessible components, 50+ page blocks and 60+ templates with a playful sticker look. Copy, paste and make your users say yay.";

export const COMPONENTS_DESCRIPTION =
  "Browse every YaYKit component, from buttons and forms to charts, tables and editors. Live demos, code and accessibility notes for each.";

export const BLOCKS_DESCRIPTION =
  "Ready-made page sections built from YaYKit components: sign-in, hero, features, pricing, FAQ, cart, dashboard and more. Copy them into your Next.js app.";

export const TEMPLATES_DESCRIPTION =
  "60+ free Next.js templates built with YaYKit: shops, dashboards, booking, cinema, courses, landing pages and more. Try the live demo, copy the folder.";

export const KEYWORDS = [
  "React UI kit",
  "Next.js components",
  "accessible components",
  "Tailwind CSS",
  "Radix UI",
  "open source design system",
  "shadcn alternative",
  "Chakra alternative",
  "Next.js templates",
  "YaYKit",
];

/** Ends a short component blurb so it works as a search snippet. */
export function componentDescription(name: string, blurb: string) {
  const b = blurb.replace(/\.$/, "");
  return `${name}: ${b.charAt(0).toLowerCase()}${b.slice(1)}. Accessible React component from YaYKit, with live demos and code.`;
}

/** Brand colours, mirrored from @yaykit/tokens for image rendering (no CSS there). */
export const BRAND = {
  cream: "#FFF6E9",
  paper: "#FFFBF4",
  ink: "#1D1A2B",
  muted: "#5E5870",
  tomato: "#D7381B",
  sun: "#FFC531",
  mint: "#3FC1A0",
  sky: "#5AA9FF",
  berry: "#E2569C",
  line: "#EADFCB",
};

/** The favicon artwork: a tilted yellow "Y" sticker on a tomato tile. */
export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${BRAND.tomato}"/><g transform="rotate(-10 32 32)"><rect x="11" y="11" width="42" height="42" rx="12" fill="#fff"/><rect x="15" y="15" width="34" height="34" rx="9" fill="${BRAND.sun}"/><path d="M23 22l9 11 9-11M32 33v11" fill="none" stroke="${BRAND.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
