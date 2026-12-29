import { readFile } from "node:fs/promises";
import { join } from "node:path";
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

export const generateStaticParams = () => Object.entries(kinds).flatMap(([slug, { items }]) => items.map((e) => ({ slug, piece: `${e.slug}.md` })));

/** One section or screen as Markdown, with its whole file, for AI tools. */
export const GET = async (_: Request, { params }: { params: Promise<{ slug: string; piece: string }> }) => {
  const { slug, piece } = await params;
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
