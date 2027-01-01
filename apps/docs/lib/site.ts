export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://yaykit.co").replace(/\/$/, "");
export const SITE_HOST = SITE_URL.replace(/^https?:\/\//, "");

export const SITE_NAME = "YaYKit";
export const REPO_URL = "https://github.com/connectivitycompany/yay-kit";
export const NPM_URL = "https://www.npmjs.com/package/@yaykit/ui";
/** The packages on npm. The header, the phone menu and the footer list them next to GitHub.
    The versions come from next.config.ts. */
export const npmPackages = [
  { href: NPM_URL, label: "@yaykit/ui", version: process.env.UI_VERSION, body: "The React primitives." },
  { href: "https://www.npmjs.com/package/@yaykit/tokens", label: "@yaykit/tokens", version: process.env.TOKENS_VERSION, body: "Colours, shapes and styles." },
  { href: "https://www.npmjs.com/package/@yaykit/mcp", label: "@yaykit/mcp", version: process.env.MCP_VERSION, body: "Command line and AI server." },
];
/** The browser tab, search results and shared links for the homepage. Every other page reads "YaYKit | Page name". */
export const HOME_TITLE = `${SITE_NAME} | UI that makes people say yay`;

export const SITE_DESCRIPTION =
  "A free, open-source React UI kit: 500+ accessible components, ready-made sections, app screens and 60+ Next.js templates.";

export const COMPONENTS_DESCRIPTION =
  "Browse 500+ React primitives, from buttons and forms to charts and editors. Live demos, code and accessibility notes.";

export const TEMPLATES_DESCRIPTION =
  "60+ free Next.js templates: shops, dashboards, booking, courses and landing pages. Try the live demo, copy the folder.";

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

/** Social previews cut descriptions at about 125 characters, search results at about 155. */
export const DESCRIPTION_LIMIT = 125;

/** Ends a list early, at a comma, when a sentence is too long. */
const shorten = (text: string, limit: number) => {
  if (text.length <= limit) return text;
  const ending = " and more.";
  const room = text.slice(0, limit - ending.length + 1);
  const cut = room.lastIndexOf(", ");
  if (cut > limit * 0.4) return `${room.slice(0, cut)}${ending}`;
  return `${room.slice(0, room.lastIndexOf(" ")).replace(/[,:;—–-]$/, "").trimEnd()}…`;
};

/** A sentence about the page, then the longest ending that still fits. */
export const pageDescription = (text: string, endings: string[]) => {
  const start = shorten(text, DESCRIPTION_LIMIT);
  const ending = endings.find((e) => start.length + 1 + e.length <= DESCRIPTION_LIMIT);
  return ending ? `${start} ${ending}` : start;
};

export const componentDescription = (name: string, blurb: string) =>
  pageDescription(`${name}: ${blurb.charAt(0).toLowerCase()}${blurb.slice(1)}`, [
    "An accessible React primitive from YaYKit, with live demos and code.",
    "An accessible React primitive with demos and code.",
    "Accessible React primitive from YaYKit.",
    "A free React primitive.",
  ]);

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

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${BRAND.tomato}"/><g transform="rotate(-10 32 32)"><rect x="11" y="11" width="42" height="42" rx="12" fill="#fff"/><rect x="15" y="15" width="34" height="34" rx="9" fill="${BRAND.sun}"/><path d="M23 22l9 11 9-11M32 33v11" fill="none" stroke="${BRAND.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
