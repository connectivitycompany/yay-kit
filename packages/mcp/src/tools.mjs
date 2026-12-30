// The YaYKit MCP tools. Shared by the local (stdio) server and the hosted
// (HTTP) endpoint on the docs site, so both always behave the same.
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { browseText, checkText, itemsOf, primitiveSourceText, primitiveText, find, helperText, norm, pieceText, search, setupText, suggestText, templateText, themeText } from "./registry.mjs";
import { VERSION } from "./version.mjs";

/** Sent to the assistant when it connects: how to use YaYKit well. */
export const INSTRUCTIONS = `YaYKit is a React/Next.js UI kit (Tailwind 4, "Sticker Pop" style) with primitives, helpers (React hooks and small functions), sections (parts of a page, one file each), app screens (one file each) and templates (whole apps).
How to work with it:
1. For a whole screen or feature, call suggest first; for one thing, call search. Use browse to list a category.
2. Prefer the biggest ready piece: a template, then an app screen or page sections, then primitives. Copy template, screen and section code as-is, then edit.
3. Before using a primitive, call get_primitive for its import line, props and accessibility notes. Import from "@yaykit/ui"; only use get_primitive_source when the user wants to own the code.
4. Before writing a hook or a small function (dates, prices, forms, colours, storage, timers), search for a helper and call get_helper.
5. If the project doesn't have YaYKit yet, follow get_setup.
6. Every chart, table, carousel and dialog needs its title/label/caption; icon-only buttons need aria-label. Run check_usage on code you wrote before you finish.
7. To change the look, use get_theme (palettes and CSS variables) instead of hard-coding colours.`;

/** A ready MCP server with every tool, prompt and resource. */
export const createServer = (registry, base = "https://yaykit.co") => {
  const server = new McpServer({ name: "yaykit", title: "YaYKit", version: VERSION }, { instructions: INSTRUCTIONS });
  registerTools(server, registry, base);
  registerPrompts(server);
  registerResources(server, registry, base);
  return server;
};

const text = (t) => ({ content: [{ type: "text", text: t }] });
const notFound = (kind, slug) => text(`No ${kind} called "${slug}". Try the search tool first.`);

/**
 * @param {import("@modelcontextprotocol/sdk/server/mcp.js").McpServer} server
 * @param {() => Promise<any>} registry loads (and caches) registry.json
 * @param {string} [base] the docs site, for links
 */
export const registerTools = (server, registry, base = "https://yaykit.co") => {
  server.registerTool(
    "search",
    {
      title: "Search YaYKit",
      description: "Find YaYKit primitives, helpers (hooks and functions), sections (hero, pricing, FAQ, footer…), app screens and templates (whole sites). Understands plain words, e.g. 'date picker', 'invoice', 'dashboard'.",
      inputSchema: { query: z.string().describe("What you're looking for"), kind: z.enum(["all", "primitive", "helper", "section", "screen", "template"]).default("all") },
      annotations: { readOnlyHint: true },
    },
    async ({ query, kind }) => {
      const hits = search(await registry(), query, kind);
      if (!hits.length) return text(`Nothing found for "${query}". Try suggest with a longer description.`);
      return text(hits.map((h) => `- [${h.kind}] ${h.name} (slug: ${h.slug}) — ${h.description}`).join("\n"));
    },
  );

  server.registerTool(
    "suggest",
    {
      title: "Suggest pieces for a screen",
      description: "Describe a screen or feature in plain words ('settings page with a save bar', 'checkout with address form') and get the templates, screens, sections, primitives and helpers to build it from.",
      inputSchema: { description: z.string().describe("What you want to build") },
      annotations: { readOnlyHint: true },
    },
    async ({ description }) => text(suggestText(await registry(), description)),
  );

  server.registerTool(
    "browse",
    {
      title: "Browse YaYKit by category",
      description: "List the categories (with counts), or everything in one category, e.g. 'Charts' primitives.",
      inputSchema: { kind: z.enum(["primitive", "helper", "section", "screen", "template"]).default("primitive"), category: z.string().optional().describe("A category name from the list") },
      annotations: { readOnlyHint: true },
    },
    async ({ kind, category }) => text(browseText(await registry(), kind, category)),
  );

  server.registerTool(
    "get_primitive",
    {
      title: "Get a YaYKit primitive",
      description: "Import line, usage examples, props table and accessibility notes for one primitive.",
      inputSchema: { slug: z.string().describe("Primitive slug, e.g. 'date-picker'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const c = find(await registry(), "primitive", slug);
      return c ? text(primitiveText(c, base)) : notFound("primitive", slug);
    },
  );

  server.registerTool(
    "get_primitive_source",
    {
      title: "Get a primitive's source code",
      description: "Source code of a primitive, for projects that want to own and edit the code instead of installing @yaykit/ui. Without `file` it returns the primitive's own file and lists the helper files; with `file` it returns that helper.",
      inputSchema: { slug: z.string().describe("Primitive slug, e.g. 'gauge'"), file: z.string().optional().describe("A helper path from the list, e.g. 'lib/cn.ts'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug, file }) => {
      const reg = await registry();
      const c = find(reg, "primitive", slug);
      return c ? text(primitiveSourceText(reg, c, file)) : notFound("primitive", slug);
    },
  );

  server.registerTool(
    "get_helper",
    {
      title: "Get a YaYKit helper",
      description: "A React hook (useDebounce, useLocalStorage…) or a small function (formatPrice, slugify…): its import line, an example and its code.",
      inputSchema: { slug: z.string().describe("Helper slug or name, e.g. 'use-debounce' or 'useDebounce'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const reg = await registry();
      const h = itemsOf(reg, "helper").find((x) => x.slug === slug || x.name === slug);
      return h ? text(helperText(reg, h, base)) : notFound("helper", slug);
    },
  );

  server.registerTool(
    "get_section",
    {
      title: "Get a YaYKit page section",
      description: "One part of a page (an opening, features, prices, questions, contact, a footer) as a single file to copy.",
      inputSchema: { slug: z.string().describe("Section slug, e.g. 'live-receipt'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const s = find(await registry(), "section", slug);
      return s ? text(pieceText("section", s, base)) : notFound("section", slug);
    },
  );

  server.registerTool(
    "get_screen",
    {
      title: "Get a YaYKit app screen",
      description: "One working app screen (savings, budget, sales, health, smart home, timetable, music, messages, shifts) as a single file to copy.",
      inputSchema: { slug: z.string().describe("Screen slug, e.g. 'fuse-box'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const s = find(await registry(), "screen", slug);
      return s ? text(pieceText("screen", s, base)) : notFound("screen", slug);
    },
  );

  server.registerTool(
    "get_template",
    {
      title: "Get a YaYKit template",
      description: "A whole multi-page site. Without `file` it lists the files; with `file` it returns that file's code.",
      inputSchema: { slug: z.string().describe("Template slug, e.g. 'dashboard'"), file: z.string().optional().describe("A path from the file list") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug, file }) => {
      const t = find(await registry(), "template", slug);
      return t ? text(templateText(t, file, base)) : notFound("template", slug);
    },
  );

  server.registerTool(
    "get_theme",
    {
      title: "Get YaYKit colours, palettes and styles",
      description: "The design tokens (CSS variables) and the built-in palettes, so you can match or customise the look. Pass a palette name to see just its overrides, or a style name for a complete look (colours, fonts, corners, shadows).",
      inputSchema: { palette: z.string().optional().describe("e.g. 'riso', 'pastel', 'mono', 'black-white', 'cobalt', 'midnight', 'clinic', 'high-contrast'"), style: z.string().optional().describe("'minimal', 'swiss', 'editorial', 'retro', 'pop-art', 'y2k', 'clay' or 'cyberpunk'") },
      annotations: { readOnlyHint: true },
    },
    async ({ palette, style }) => text(themeText(await registry(), palette, style)),
  );

  server.registerTool(
    "check_usage",
    {
      title: "Check code that uses YaYKit",
      description: "Paste JSX/TSX that uses @yaykit/ui. Points out names that don't exist and missing labels, titles or captions that screen readers need.",
      inputSchema: { code: z.string().describe("The code to check") },
      annotations: { readOnlyHint: true },
    },
    async ({ code }) => text(checkText(await registry(), code)),
  );

  server.registerTool(
    "get_setup",
    { title: "How to set up YaYKit", description: "Install steps and the CSS imports a React 19 + Tailwind CSS 4 project needs.", inputSchema: {}, annotations: { readOnlyHint: true } },
    async () => text(setupText(await registry())),
  );
};

/** Ready-made prompts; many apps show these as slash commands. */
export const registerPrompts = (server) => {
  const say = (t) => ({ messages: [{ role: "user", content: { type: "text", text: t } }] });
  server.registerPrompt(
    "build-page",
    { title: "Build a page with YaYKit", description: "Describe a page; the assistant picks YaYKit pieces and builds it.", argsSchema: { description: z.string().describe("What the page should do") } },
    ({ description }) =>
      say(`Build this page with YaYKit: ${description}

Steps: call suggest with the description; start from the best template if one fits (get_template), or an app screen (get_screen), otherwise combine sections (get_section) and primitives (get_primitive for each — use its props and accessibility notes). If YaYKit isn't installed, follow get_setup. When the code is written, run check_usage on it and fix what it finds. Keep the YaYKit look: no hard-coded colours (use get_theme if needed).`),
  );
  server.registerPrompt(
    "add-primitive",
    {
      title: "Add a YaYKit primitive",
      description: "Add one YaYKit primitive to the current file or page.",
      argsSchema: { primitive: z.string().describe("Name or slug, e.g. 'date picker'"), where: z.string().optional().describe("Where it goes, e.g. 'the signup form'") },
    },
    ({ primitive, where }) =>
      say(`Add the YaYKit "${primitive}" primitive${where ? ` to ${where}` : ""}. Find it with search, read get_primitive for the import line, props and accessibility notes, then add it with sensible props and a real label. Run check_usage on the changed code.`),
  );
  server.registerPrompt(
    "review-accessibility",
    { title: "Review YaYKit code for accessibility", description: "Check code that uses YaYKit for missing labels, titles and other problems.", argsSchema: { code: z.string().describe("The code to review") } },
    ({ code }) =>
      say(`Review this code for accessibility. Run check_usage on it first, then look further: keyboard use, focus order, colour-only meaning, and text alternatives. For each YaYKit primitive involved, compare against the accessibility notes from get_primitive. List problems most serious first, each with a fix.

\`\`\`tsx
${code}
\`\`\``),
  );
  server.registerPrompt(
    "restyle",
    { title: "Restyle with a YaYKit palette", description: "Switch the project to one of YaYKit's palettes, or tune the colours.", argsSchema: { palette: z.string().describe("riso, pastel, mono, black-white, cobalt, midnight, clinic, high-contrast — or describe the colours you want") } },
    ({ palette }) =>
      say(`Restyle this project with YaYKit's theme. Call get_theme${/^(riso|pastel|night-market|mono|black-white|cobalt|midnight|clinic|high-contrast|sage|rosewood|spring|vivid|earth|sticker)$/.test(palette.trim()) ? ` with palette "${palette.trim()}"` : ""}${/^(minimal|swiss|editorial|retro|pop-art|y2k|clay|cyberpunk)$/.test(palette.trim()) ? ` with style "${palette.trim()}"` : ""} and apply it with data-look (a complete style) or data-palette (colours only) on <html> or by overriding the --yay-* variables. Wanted: ${palette}. Keep text contrast at 4.5:1 or more in light and dark mode.`),
  );
};

/** Primitives, helpers, sections, screens and templates as resources apps can attach to a chat. */
export const registerResources = (server, registry, base = "https://yaykit.co") => {
  const md = (uri, t) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: t }] });
  const kinds = [
    ["primitive", (reg, x) => primitiveText(x, base)],
    ["helper", (reg, x) => helperText(reg, x, base)],
    ["section", (reg, x) => pieceText("section", x, base)],
    ["screen", (reg, x) => pieceText("screen", x, base)],
    ["template", (reg, x) => templateText(x, undefined, base)],
  ];
  for (const [kind, render] of kinds) {
    server.registerResource(
      `yaykit-${kind}`,
      new ResourceTemplate(`yaykit://${kind}/{slug}`, {
        list: async () => ({
          resources: itemsOf(await registry(), kind).map((x) => ({ uri: `yaykit://${kind}/${x.slug}`, name: x.slug, title: x.name, description: x.description, mimeType: "text/markdown" })),
        }),
        complete: { slug: async (v) => itemsOf(await registry(), kind).map((x) => x.slug).filter((sl) => sl.startsWith(norm(v).replace(/ /g, "-"))).slice(0, 20) },
      }),
      { title: `YaYKit ${kind}`, description: `One YaYKit ${kind}, as Markdown.`, mimeType: "text/markdown" },
      async (uri, { slug }) => {
        const reg = await registry();
        const x = find(reg, kind, String(slug));
        return md(uri, x ? render(reg, x) : `No ${kind} called "${slug}".`);
      },
    );
  }
  server.registerResource("yaykit-setup", "yaykit://setup", { title: "Set up YaYKit", description: "Install steps and CSS imports.", mimeType: "text/markdown" }, async (uri) =>
    md(uri, setupText(await registry())),
  );
  server.registerResource("yaykit-theme", "yaykit://theme", { title: "YaYKit theme", description: "Design tokens and palettes.", mimeType: "text/markdown" }, async (uri) =>
    md(uri, themeText(await registry())),
  );
};
