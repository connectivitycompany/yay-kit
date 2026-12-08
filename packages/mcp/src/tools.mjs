// The YaYKit MCP tools. Shared by the local (stdio) server and the hosted
// (HTTP) endpoint on the docs site, so both always behave the same.
import { McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { blockText, browseText, checkText, componentSourceText, componentText, find, norm, search, setupText, suggestText, templateText, themeText } from "./registry.mjs";
import { VERSION } from "./version.mjs";

/** Sent to the assistant when it connects: how to use YaYKit well. */
export const INSTRUCTIONS = `YaYKit is a React/Next.js UI kit (Tailwind 4, "Sticker Pop" style) with components, blocks (page sections) and templates (whole apps).
How to work with it:
1. For a whole screen or feature, call suggest first; for one thing, call search. Use browse to list a category.
2. Prefer the biggest ready piece: a template, then a block, then components. Copy block and template code as-is, then edit.
3. Before using a component, call get_component for its import line, props and accessibility notes. Import from "@yaykit/ui"; only use get_component_source when the user wants to own the code.
4. If the project doesn't have YaYKit yet, follow get_setup.
5. Every chart, table, carousel and dialog needs its title/label/caption; icon-only buttons need aria-label. Run check_usage on code you wrote before you finish.
6. To change the look, use get_theme (palettes and CSS variables) instead of hard-coding colours.`;

/** A ready MCP server with every tool, prompt and resource. */
export function createServer(registry, base = "https://yay-kit.vercel.app") {
  const server = new McpServer({ name: "yaykit", title: "YaYKit", version: VERSION }, { instructions: INSTRUCTIONS });
  registerTools(server, registry, base);
  registerPrompts(server);
  registerResources(server, registry, base);
  return server;
}

const text = (t) => ({ content: [{ type: "text", text: t }] });
const notFound = (kind, slug) => text(`No ${kind} called "${slug}". Try the search tool first.`);

/**
 * @param {import("@modelcontextprotocol/sdk/server/mcp.js").McpServer} server
 * @param {() => Promise<any>} registry loads (and caches) registry.json
 * @param {string} [base] the docs site, for links
 */
export function registerTools(server, registry, base = "https://yay-kit.vercel.app") {
  server.registerTool(
    "search",
    {
      title: "Search YaYKit",
      description: "Find YaYKit components, blocks (page sections) and templates (whole sites). Understands plain words, e.g. 'date picker', 'pricing', 'dashboard'.",
      inputSchema: { query: z.string().describe("What you're looking for"), kind: z.enum(["all", "component", "block", "template"]).default("all") },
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
      description: "Describe a screen or feature in plain words ('settings page with a save bar', 'checkout with address form') and get the templates, blocks and components to build it from.",
      inputSchema: { description: z.string().describe("What you want to build") },
      annotations: { readOnlyHint: true },
    },
    async ({ description }) => text(suggestText(await registry(), description)),
  );

  server.registerTool(
    "browse",
    {
      title: "Browse YaYKit by category",
      description: "List the categories (with counts), or everything in one category, e.g. 'Charts' components or 'Pricing' blocks.",
      inputSchema: { kind: z.enum(["component", "block", "template"]).default("component"), category: z.string().optional().describe("A category name from the list") },
      annotations: { readOnlyHint: true },
    },
    async ({ kind, category }) => text(browseText(await registry(), kind, category)),
  );

  server.registerTool(
    "get_component",
    {
      title: "Get a YaYKit component",
      description: "Import line, usage examples, props table and accessibility notes for one component.",
      inputSchema: { slug: z.string().describe("Component slug, e.g. 'date-picker'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const c = find(await registry(), "component", slug);
      return c ? text(componentText(c, base)) : notFound("component", slug);
    },
  );

  server.registerTool(
    "get_component_source",
    {
      title: "Get a component's source code",
      description: "Source code of a component, for projects that want to own and edit the code instead of installing @yaykit/ui. Without `file` it returns the component's own file and lists the helper files; with `file` it returns that helper.",
      inputSchema: { slug: z.string().describe("Component slug, e.g. 'gauge'"), file: z.string().optional().describe("A helper path from the list, e.g. 'lib/cn.ts'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug, file }) => {
      const reg = await registry();
      const c = find(reg, "component", slug);
      return c ? text(componentSourceText(reg, c, file)) : notFound("component", slug);
    },
  );

  server.registerTool(
    "get_block",
    {
      title: "Get a YaYKit block",
      description: "Full source of a ready-made page section (hero, pricing, sign-in…), ready to save into the project.",
      inputSchema: { slug: z.string().describe("Block slug, e.g. 'pricing'") },
      annotations: { readOnlyHint: true },
    },
    async ({ slug }) => {
      const b = find(await registry(), "block", slug);
      return b ? text(blockText(b, base)) : notFound("block", slug);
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
      title: "Get YaYKit colours and palettes",
      description: "The design tokens (CSS variables) and the built-in palettes, so you can match or customise the look. Pass a palette name to see just its overrides.",
      inputSchema: { palette: z.string().optional().describe("e.g. 'riso', 'pastel', 'night-market', 'mono'") },
      annotations: { readOnlyHint: true },
    },
    async ({ palette }) => text(themeText(await registry(), palette)),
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
}

/** Ready-made prompts; many apps show these as slash commands. */
export function registerPrompts(server) {
  const say = (t) => ({ messages: [{ role: "user", content: { type: "text", text: t } }] });
  server.registerPrompt(
    "build-page",
    { title: "Build a page with YaYKit", description: "Describe a page; the assistant picks YaYKit pieces and builds it.", argsSchema: { description: z.string().describe("What the page should do") } },
    ({ description }) =>
      say(`Build this page with YaYKit: ${description}

Steps: call suggest with the description; start from the best template or block if one fits (get_template / get_block), otherwise compose components (get_component for each — use its props and accessibility notes). If YaYKit isn't installed, follow get_setup. When the code is written, run check_usage on it and fix what it finds. Keep the YaYKit look: no hard-coded colours (use get_theme if needed).`),
  );
  server.registerPrompt(
    "add-component",
    {
      title: "Add a YaYKit component",
      description: "Add one YaYKit component to the current file or page.",
      argsSchema: { component: z.string().describe("Name or slug, e.g. 'date picker'"), where: z.string().optional().describe("Where it goes, e.g. 'the signup form'") },
    },
    ({ component, where }) =>
      say(`Add the YaYKit "${component}" component${where ? ` to ${where}` : ""}. Find it with search, read get_component for the import line, props and accessibility notes, then add it with sensible props and a real label. Run check_usage on the changed code.`),
  );
  server.registerPrompt(
    "review-accessibility",
    { title: "Review YaYKit code for accessibility", description: "Check code that uses YaYKit for missing labels, titles and other problems.", argsSchema: { code: z.string().describe("The code to review") } },
    ({ code }) =>
      say(`Review this code for accessibility. Run check_usage on it first, then look further: keyboard use, focus order, colour-only meaning, and text alternatives. For each YaYKit component involved, compare against the accessibility notes from get_component. List problems most serious first, each with a fix.

\`\`\`tsx
${code}
\`\`\``),
  );
  server.registerPrompt(
    "restyle",
    { title: "Restyle with a YaYKit palette", description: "Switch the project to one of YaYKit's palettes, or tune the colours.", argsSchema: { palette: z.string().describe("riso, pastel, night-market, mono — or describe the colours you want") } },
    ({ palette }) =>
      say(`Restyle this project with YaYKit's theme. Call get_theme${/^(riso|pastel|night-market|mono|sticker)$/.test(palette.trim()) ? ` with palette "${palette.trim()}"` : ""} and apply it with data-palette on <html> or by overriding the --yay-* variables. Wanted: ${palette}. Keep text contrast at 4.5:1 or more in light and dark mode.`),
  );
}

/** Components, blocks and templates as resources apps can attach to a chat. */
export function registerResources(server, registry, base = "https://yay-kit.vercel.app") {
  const md = (uri, t) => ({ contents: [{ uri: uri.href, mimeType: "text/markdown", text: t }] });
  const kinds = [
    ["component", (reg, x) => componentText(x, base)],
    ["block", (reg, x) => blockText(x, base)],
    ["template", (reg, x) => templateText(x, undefined, base)],
  ];
  for (const [kind, render] of kinds) {
    server.registerResource(
      `yaykit-${kind}`,
      new ResourceTemplate(`yaykit://${kind}/{slug}`, {
        list: async () => ({
          resources: ((await registry())[`${kind}s`] ?? []).map((x) => ({ uri: `yaykit://${kind}/${x.slug}`, name: x.slug, title: x.name, description: x.description, mimeType: "text/markdown" })),
        }),
        complete: { slug: async (v) => ((await registry())[`${kind}s`] ?? []).map((x) => x.slug).filter((sl) => sl.startsWith(norm(v).replace(/ /g, "-"))).slice(0, 20) },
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
}
