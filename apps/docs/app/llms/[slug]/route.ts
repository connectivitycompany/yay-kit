import { allEntries } from "@/lib/catalog";
import { docsBySlug } from "@/lib/doc-text";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";
export const dynamicParams = false;
const ready = allEntries.filter((e) => e.status === "ready");
export const generateStaticParams = () => ready.map((e) => ({ slug: `${e.slug}.md` }));

let docs: ReturnType<typeof docsBySlug> | undefined;
const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const fence = (code: string) => `\`\`\`tsx\n${code}\n\`\`\``;

/** One primitive's page as Markdown, for AI tools. */
export const GET = async (_: Request, { params }: { params: Promise<{ slug: string }> }) => {
  const slug = (await params).slug.replace(/\.md$/, "");
  const entry = ready.find((e) => e.slug === slug)!;
  const doc = (await (docs ??= docsBySlug()))[slug];
  const text = [
    `# ${entry.name}`,
    entry.description,
    `A React primitive from YaYKit. Needs React 19 and Tailwind CSS 4, and \`npm install @yaykit/ui @yaykit/tokens\`. Setup: ${SITE_URL}/getting-started. Everything else in the kit: ${SITE_URL}/llms.txt`,
    `Live demos: ${SITE_URL}/primitives/${slug}`,
    doc?.importLine && `## Import\n\n${fence(doc.importLine)}`,
    `To copy the source into a shadcn/ui project instead: \`npx shadcn@latest add ${SITE_URL}/r/${slug}.json\``,
    doc?.examples.length && `## Examples\n\n${doc.examples.map(fence).join("\n\n")}`,
    doc?.props.length && `## Props${doc.propsFor ? ` (${doc.propsFor})` : ""}\n\n| Prop | Type | Default | What it does |\n| --- | --- | --- | --- |\n${doc.props.map((p) => `| ${cell(p.name)} | \`${cell(p.type)}\` | ${p.default ? `\`${cell(p.default)}\`` : ""} | ${cell(p.description)} |`).join("\n")}`,
    doc?.a11y.length && `## Accessibility\n\n${doc.a11y.map((a) => `- ${a}`).join("\n")}`,
  ];
  return new Response(`${text.filter(Boolean).join("\n\n")}\n`, { headers: { "content-type": "text/markdown; charset=utf-8" } });
};
