import { catalog } from "@/lib/catalog";
import { emailCatalog } from "@/lib/email-catalog";
import { guides } from "@/lib/guides";
import { howTos } from "@/lib/how-tos";
import { helperCatalog } from "@/lib/helpers";
import { screenCatalog } from "@/lib/screens";
import { sectionCatalog } from "@/lib/sections";
import { REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { templateCatalog } from "@/lib/templates";

export const dynamic = "force-static";

const link = (name: string, path: string, about: string) => `- [${name}](${SITE_URL}${path}): ${about}`;

/** The map of the site for AI tools (llmstxt.org): what's here, and where to read more as plain text. */
export const GET = () => {
  const text = `# ${SITE_NAME}

> ${SITE_DESCRIPTION}

YaYKit needs React 19 and Tailwind CSS 4. Install it with \`npm install @yaykit/ui @yaykit/tokens\`, then add this to your main CSS file:

\`\`\`css
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";
@source "../node_modules/@yaykit/ui/dist";
\`\`\`

Notes for writing code with it:

- Every primitive is imported by name from \`@yaykit/ui\`: \`import { Button } from "@yaykit/ui";\`
- Use the theme's colour classes (\`bg-surface\`, \`text-fg\`, \`text-fg-muted\`, \`bg-primary\`, \`text-on-primary\`), not fixed colours, so dark mode and palettes keep working.
- Dark mode is \`data-theme="dark"\` on \`<html>\`. For a whole look at once, import \`@yaykit/tokens/looks.css\` and set \`data-look\` (\`minimal\`, \`swiss\`, \`editorial\`, \`retro\`, \`pop-art\`, \`y2k\`, \`clay\`, \`cyberpunk\`). For palettes, seasons and shapes on their own, import \`@yaykit/tokens/themes.css\` and set \`data-palette\`, \`data-season\` or \`data-style\` (\`calm\`, \`block\`, \`pebble\`).
- Before writing a hook or a small function yourself, look under Helpers: they come from @yaykit/ui too.
- The links below to primitives are plain Markdown, with examples, props and accessibility notes. The ones to sections and screens hold the whole file.

## Guides

${guides.map((g) => link(g.label, g.href, g.body)).join("\n")}
${howTos.map((h) => link(h.title, `/llms/guides/${h.slug}.md`, h.description)).join("\n")}
${link("Themes", "/themes", "Eight complete styles, palettes, shapes, seasonal colours and a theme builder.")}

${catalog
  .map((c) => ({ title: c.title, items: c.items.filter((e) => e.status === "ready") }))
  .filter((c) => c.items.length)
  .map((c) => `## Primitives: ${c.title}\n\n${c.items.map((e) => link(e.name, `/llms/${e.slug}.md`, e.description)).join("\n")}`)
  .join("\n\n")}

${helperCatalog.map((c) => `## Helpers: ${c.title}\n\n${c.items.map((e) => link(e.name, `/llms/helpers/${e.slug}.md`, e.description)).join("\n")}`).join("\n\n")}

## Sections

${sectionCatalog.flatMap((c) => c.items).map((e) => link(e.name, `/llms/sections/${e.slug}.md`, e.description)).join("\n")}

## App screens

${screenCatalog.flatMap((c) => c.items).map((e) => link(e.name, `/llms/ui/${e.slug}.md`, e.description)).join("\n")}

## Emails

${emailCatalog.map((e) => link(e.name, `/emails/${e.slug}`, e.description)).join("\n")}

## Optional

- [Source code](${REPO_URL}): MIT licensed, on GitHub.
- [Registry](${SITE_URL}/registry.json): everything above with its source code, as one JSON file. It's several megabytes.
${templateCatalog.flatMap((c) => c.items).map((e) => link(`${e.name} template`, `/templates/${e.slug}`, e.description)).join("\n")}
`;
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } });
};
