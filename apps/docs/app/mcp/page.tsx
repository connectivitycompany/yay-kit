import type { Metadata } from "next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@yaykit/ui";
import { SiteHeader } from "@/components/site-header";
import { CodeView } from "@/components/demo-block";
import { SITE_URL } from "@/lib/site";

const description = "Connect YaYKit to Claude, Cursor, VS Code or Codex so your AI assistant can find, add and check YaYKit components, blocks and templates.";

export const metadata: Metadata = {
  title: "YaYKit for AI agents",
  description,
  alternates: { canonical: "/mcp" },
  openGraph: { siteName: "YaYKit", type: "website", title: "YaYKit for AI agents", description, url: "/mcp" },
  twitter: { card: "summary_large_image", title: "YaYKit for AI agents", description },
};

const url = `${SITE_URL}/api/mcp`;

const hosted: { id: string; label: string; how: string; code: string }[] = [
  { id: "claude-code", label: "Claude Code", how: "Run this once in your terminal:", code: `claude mcp add --transport http yaykit ${url}` },
  { id: "claude", label: "Claude app", how: "Settings → Connectors → Add custom connector, then paste this URL:", code: url },
  { id: "cursor", label: "Cursor", how: "Add to .cursor/mcp.json in your project (or ~/.cursor/mcp.json for all projects):", code: `{\n  "mcpServers": {\n    "yaykit": { "url": "${url}" }\n  }\n}` },
  { id: "vscode", label: "VS Code", how: "Add to .vscode/mcp.json:", code: `{\n  "servers": {\n    "yaykit": { "type": "http", "url": "${url}" }\n  }\n}` },
];

const local: { id: string; label: string; how: string; code: string }[] = [
  { id: "json", label: "Most apps", how: "Claude Desktop, Cursor and others use this shape:", code: `{\n  "mcpServers": {\n    "yaykit": { "command": "npx", "args": ["-y", "@yaykit/mcp"] }\n  }\n}` },
  { id: "codex", label: "Codex", how: "Add to ~/.codex/config.toml:", code: `[mcp_servers.yaykit]\ncommand = "npx"\nargs = ["-y", "@yaykit/mcp"]` },
  { id: "cc-local", label: "Claude Code", how: "Run once:", code: `claude mcp add yaykit -- npx -y @yaykit/mcp` },
];

const tools = [
  ["search", "Find components, blocks and templates in plain words: “date picker”, “pricing”, “dashboard”."],
  ["suggest", "Describe a screen (“settings page with a save bar”) and get the templates, blocks and components to build it from."],
  ["get_component", "The import line, examples and accessibility notes for one component."],
  ["get_component_source", "A component's own code (and its helper files, one at a time), for projects that want to own the code."],
  ["get_block", "The full source of a page section, ready to save."],
  ["get_template", "A whole site: the file list, then each file's code."],
  ["get_theme", "The colour tokens and the built-in palettes, to match or customise the look."],
  ["check_usage", "Paste your code: it spots names that don't exist and missing labels or titles screen readers need."],
  ["get_setup", "Install steps and the CSS a Next.js project needs."],
];

const asks = [
  "Build me a settings page with YaYKit — profile, notifications and a save bar.",
  "Add the YaYKit pricing block with a yearly switch to my home page.",
  "Start a finance dashboard from the YaYKit template and use my API in _lib/data.ts.",
  "Check this component for accessibility problems with YaYKit.",
  "Switch my site to the YaYKit riso palette.",
];

function Setup({ items }: { items: typeof hosted }) {
  return (
    <Tabs defaultValue={items[0]!.id}>
      <TabsList className="flex-wrap">
        {items.map((i) => (
          <TabsTrigger key={i.id} value={i.id}>{i.label}</TabsTrigger>
        ))}
      </TabsList>
      {items.map((i) => (
        <TabsContent key={i.id} value={i.id} className="flex flex-col gap-2 pt-3">
          <p className="m-0 text-fg-muted">{i.how}</p>
          <CodeView code={i.code} />
        </TabsContent>
      ))}
    </Tabs>
  );
}

export default function McpPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader wide sticky />
      <main className="isolate mx-auto flex w-full max-w-3xl flex-col gap-12 px-5 pb-24 sm:px-8">
        <header className="flex flex-col gap-4 pt-2">
          <h1 className="m-0 font-display text-[clamp(2.5rem,6vw,4rem)] font-extrabold leading-[0.92] tracking-[-0.045em]">YaYKit for AI agents</h1>
          <p className="m-0 text-lg leading-relaxed text-fg-muted">
            Ask your assistant for “a pricing section with a yearly switch” and it pulls the real YaYKit block — not a guess. It works through MCP, the standard way AI apps connect to tools.
          </p>
        </header>

        <section className="flex flex-col gap-3" aria-labelledby="connect">
          <h2 id="connect" className="m-0 font-display text-2xl font-extrabold">Connect it — nothing to install</h2>
          <p className="m-0 text-fg-muted">
            Point your assistant at <code className="rounded-[6px] bg-sunken px-1.5 font-mono text-[0.9em]">{url}</code>. It always matches this site, so new components show up for your assistant the day they're published.
          </p>
          <Setup items={hosted} />
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="local">
          <h2 id="local" className="m-0 font-display text-2xl font-extrabold">Or run it on your computer</h2>
          <p className="m-0 text-fg-muted">
            Needs Node.js. Same tools; it reads <a href="/registry.json" className="underline decoration-primary decoration-2 underline-offset-2">/registry.json</a> from this site, or set{" "}
            <code className="font-mono">YAYKIT_REGISTRY</code> to your own copy (a URL or a file path).
          </p>
          <Setup items={local} />
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="tools">
          <h2 id="tools" className="m-0 font-display text-2xl font-extrabold">What it can do</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {tools.map(([n, d]) => (
              <li key={n} className="flex flex-col gap-0.5 rounded-[14px] border-2 border-line bg-surface px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4">
                <code className="w-48 shrink-0 font-mono font-bold">{n}</code>
                <span className="text-fg-muted">{d}</span>
              </li>
            ))}
          </ul>
          <p className="m-0 text-sm text-fg-muted">Every tool only reads YaYKit's catalogue — none of them can change anything on your computer.</p>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="try">
          <h2 id="try" className="m-0 font-display text-2xl font-extrabold">Things to ask</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {asks.map((a) => (
              <li key={a} className="rounded-[14px] border-2 border-dashed border-line px-4 py-3">“{a}”</li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
