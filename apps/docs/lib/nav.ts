import { catalog } from "./catalog";
import { designStyles } from "./design-styles";
import { allHelpers } from "./helpers";
import { iconCount } from "./icon-groups";
import { emailCatalog } from "./email-catalog";
import { presets } from "./looks";
import { allScreens } from "./screens";
import { allSections } from "./sections";
import { npmPackages, REPO_URL } from "./site";
import { allTemplates } from "./templates";

export type NavPicture =
  | "sections" | "screens" | "templates" | "emails" | "ai" | "charts" | "backgrounds" | "shaders" | "helpers" | "support" | "guides" | "figma" | "icons"
  | "themes" | "colors"
  | "start" | "cli" | "mcp" | "skills" | "accessibility" | "changelog";

export type NavItem = { href: string; label: string; body: string; picture: NavPicture; count?: number };
/** `parts` names the columns of a wide menu, in order: how many items each one takes. */
export type NavGroup = { label: string; items: NavItem[]; parts?: { label: string; size: number }[] };

/** `shader` is the blank one for writing your own, so the Shaders page leaves it out of its ready-made looks. */
const inCatalog = (title: string) => catalog.find((c) => c.title === title)?.items.filter(({ slug }) => slug !== "shader").length;

/** The biggest area, so it stays one click away instead of sitting inside a menu. */
export const primitivesLink = { href: "/primitives", label: "Primitives" };

/** The header menus, the phone menu and the footer all read these groups. */
export const navGroups: NavGroup[] = [
  {
    label: "Library",
    parts: [{ label: "Ready to use", size: 4 }, { label: "Piece by piece", size: 5 }],
    items: [
      { href: "/sections", label: "Sections", body: "Openings, prices and footers.", picture: "sections", count: allSections.length },
      { href: "/ui", label: "UI screens", body: "Working app screens, one file each.", picture: "screens", count: allScreens.length },
      { href: "/templates", label: "Templates", body: "Whole sites to start a project from.", picture: "templates", count: allTemplates.length },
      { href: "/emails", label: "Emails", body: "Invoices, receipts and reports.", picture: "emails", count: emailCatalog.length },
      { href: "/ai", label: "AI", body: "Voices, plans, answers, agents.", picture: "ai", count: inCatalog("AI") },
      { href: "/charts", label: "Charts", body: "From lines to a world map.", picture: "charts", count: inCatalog("Charts") },
      { href: "/backgrounds", label: "Backgrounds", body: "Living backdrops for heroes.", picture: "backgrounds", count: inCatalog("Backgrounds") },
      { href: "/shaders", label: "Shaders", body: "Silk, metal, paper and ink.", picture: "shaders", count: inCatalog("Shaders") },
      { href: "/helpers", label: "Helpers", body: "React hooks and small functions.", picture: "helpers", count: allHelpers.length },
    ],
  },
  {
    label: "Style",
    items: [
      { href: "/themes", label: "Themes", body: "Styles, palettes and shapes.", picture: "themes", count: designStyles.length + Object.keys(presets).length },
      { href: "/colors", label: "Colors", body: "Every shade, with contrast checks.", picture: "colors" },
      { href: "/icons", label: "Icons", body: "Animated icons, ready to copy.", picture: "icons", count: iconCount },
    ],
  },
  {
    label: "Docs",
    parts: [{ label: "Basics", size: 5 }, { label: "Tools", size: 4 }],
    items: [
      { href: "/getting-started", label: "Get started", body: "Install it in a few minutes.", picture: "start" },
      { href: "/guides", label: "Guides", body: "Frameworks, forms, testing.", picture: "guides" },
      { href: "/accessibility", label: "Accessibility", body: "Keyboard, contrast and calm mode.", picture: "accessibility" },
      { href: "/changelog", label: "Changelog", body: "What changed in each release.", picture: "changelog" },
      { href: "/support", label: "Support", body: "Stuck? Write to us.", picture: "support" },
      { href: "/cli", label: "Command line", body: "Copy code from your terminal.", picture: "cli" },
      { href: "/mcp", label: "MCP", body: "Connect Claude, Cursor or Codex.", picture: "mcp" },
      { href: "/skills", label: "Skills", body: "Twelve skills for your AI.", picture: "skills" },
      { href: "/figma", label: "Figma", body: "The theme as variables.", picture: "figma" },
    ],
  },
];

export const footerGroups: { label: string; links: { href: string; label: string; version?: string }[] }[] = [
  ...navGroups.map(({ label, items }) => ({
    label,
    links: [...(label === "Library" ? [primitivesLink] : []), ...items.map(({ href, label: text }) => ({ href, label: text }))],
  })),
  { label: "Source", links: [{ href: REPO_URL, label: "GitHub" }, ...npmPackages] },
];
