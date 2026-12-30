import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { helperSource } from "@/lib/helper-source";
import { howToText } from "@/lib/how-to-text";
import { howTos } from "@/lib/how-tos";
import { allHelpers, isHook } from "@/lib/helpers";
import { screenCatalog } from "@/lib/screens";
import { sectionCatalog } from "@/lib/sections";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;

/** the site's path for each kind, and the folder its files live in */
const kinds = {
  sections: { folder: "sections", items: sectionCatalog.flatMap((c) => c.items) },
  ui: { folder: "screens", items: screenCatalog.flatMap((c) => c.items) },
};

export const generateStaticParams = () => [
  ...Object.entries(kinds).flatMap(([slug, { items }]) => items.map((e) => ({ slug, piece: `${e.slug}.md` }))),
  ...allHelpers.map((e) => ({ slug: "helpers", piece: `${e.slug}.md` })),
  ...howTos.map((h) => ({ slug: "guides", piece: `${h.slug}.md` })),
];

const helperText = async (piece: string) => {
  const { slug, name, description } = allHelpers.find((e) => `${e.slug}.md` === piece)!;
  const { usage, own, copies } = await helperSource(slug, name);
  return `# ${name}

${description}

A ${isHook(name) ? "React hook" : "function"} from the YaYKit UI kit (npm: @yaykit/ui, React 19). More for AI tools: ${SITE_URL}/llms.txt

Live example: ${SITE_URL}/helpers/${slug}${copies ? `\nCopy the code instead: npx shadcn@latest add ${SITE_URL}/r/${slug}.json` : ""}

## Example

\`\`\`tsx
${usage.trim()}
\`\`\`

## Source

\`\`\`ts
${own}
\`\`\`
`;
};

const guideText = async (piece: string) => {
  const { slug, title, description } = howTos.find((h) => `${h.slug}.md` === piece)!;
  const text = (await howToText(slug)).replace(/\]\(\//g, `](${SITE_URL}/`);
  return `# ${title}\n\n${description}\n\nA guide for the YaYKit UI kit (npm: @yaykit/ui, React 19, Tailwind CSS 4). More for AI tools: ${SITE_URL}/llms.txt\n\n${text}\n`;
};

/** One section, screen, helper or guide as Markdown, with its code, for AI tools. */
export const GET = async (_: Request, { params }: { params: Promise<{ slug: string; piece: string }> }) => {
  const { slug, piece } = await params;
  if (slug === "helpers") return new Response(await helperText(piece), { headers: { "content-type": "text/markdown; charset=utf-8" } });
  if (slug === "guides") return new Response(await guideText(piece), { headers: { "content-type": "text/markdown; charset=utf-8" } });
  const { folder, items } = kinds[slug as keyof typeof kinds];
  const entry = items.find((e) => `${e.slug}.md` === piece)!;
  const code = await readFile(join(process.cwd(), folder, `${entry.slug}.tsx`), "utf8");
  const text = `# ${entry.name}

${entry.description}

A ready-made React file. It uses the YaYKit UI kit (npm: @yaykit/ui and @yaykit/tokens, React 19, Tailwind CSS 4). Setup: ${SITE_URL}/getting-started. More for AI tools: ${SITE_URL}/llms.txt

Live preview: ${SITE_URL}/${slug}/${entry.slug}

Save it as components/${folder}/${entry.slug}.tsx:

\`\`\`tsx
${code.trim()}
\`\`\`
`;
  return new Response(text, { headers: { "content-type": "text/markdown; charset=utf-8" } });
};
