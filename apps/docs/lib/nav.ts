import { catalog } from "./catalog";
import { emailCatalog } from "./email-catalog";
import { allScreens } from "./screens";
import { allSections } from "./sections";
import { NPM_URL, REPO_URL } from "./site";
import { allTemplates } from "./templates";

export type NavPicture =
  | "sections" | "screens" | "templates" | "emails" | "backgrounds" | "shaders" | "icons"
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
    parts: [{ label: "Ready to use", size: 4 }, { label: "Finishing touches", size: 3 }],
    items: [
      { href: "/sections", label: "Sections", body: "Openings, prices and footers.", picture: "sections", count: allSections.length },
      { href: "/ui", label: "UI screens", body: "Working app screens, one file each.", picture: "screens", count: allScreens.length },
      { href: "/templates", label: "Templates", body: "Whole sites to start a project from.", picture: "templates", count: allTemplates.length },
      { href: "/emails", label: "Emails", body: "Invoices, receipts and reports.", picture: "emails", count: emailCatalog.length },
      { href: "/backgrounds", label: "Backgrounds", body: "Living backdrops for heroes.", picture: "backgrounds", count: inCatalog("Backgrounds") },
      { href: "/shaders", label: "Shaders", body: "Silk, metal, paper and ink.", picture: "shaders", count: inCatalog("Shaders") },
      { href: "/icons", label: "Icons", body: "Animated icons, ready to copy.", picture: "icons" },
    ],
  },
  {
    label: "Style",
    items: [
      { href: "/themes", label: "Themes", body: "Pick a look, or build your own.", picture: "themes" },
      { href: "/colors", label: "Colors", body: "Every shade, with contrast checks.", picture: "colors" },
    ],
  },
  {
    label: "Docs",
    parts: [{ label: "Basics", size: 3 }, { label: "Tools", size: 3 }],
    items: [
      { href: "/getting-started", label: "Get started", body: "Install it in a few minutes.", picture: "start" },
      { href: "/accessibility", label: "Accessibility", body: "Keyboard, contrast and calm mode.", picture: "accessibility" },
      { href: "/changelog", label: "Changelog", body: "What changed in each release.", picture: "changelog" },
      { href: "/cli", label: "Command line", body: "Copy code from your terminal.", picture: "cli" },
      { href: "/mcp", label: "MCP", body: "Connect Claude, Cursor or Codex.", picture: "mcp" },
      { href: "/skills", label: "Skills", body: "Teach your AI the YaYKit way.", picture: "skills" },
    ],
  },
];

export const footerGroups: { label: string; links: { href: string; label: string }[] }[] = navGroups.map(({ label, items }) => ({
  label,
  links: [
    ...(label === "Library" ? [primitivesLink] : []),
    ...items.map(({ href, label: text }) => ({ href, label: text })),
    ...(label === "Docs" ? [{ href: REPO_URL, label: "GitHub" }, { href: NPM_URL, label: "npm" }] : []),
  ],
}));
