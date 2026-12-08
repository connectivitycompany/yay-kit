import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoBlock } from "@/components/demo-block";
import { blockComponents } from "@/lib/block-components";
import { allBlocks, componentsUsed, findBlock } from "@/lib/blocks";
import { JsonLd, breadcrumbList } from "@/components/json-ld";

export function generateStaticParams() {
  return allBlocks.map((b) => ({ slug: b.slug }));
}

export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const found = findBlock((await params).slug);
  if (!found) return {};
  const { name, slug } = found.entry;
  const description = `${name} block: ${found.entry.description.replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())}. Copy-paste React code built with YaYKit.`;
  const url = `/blocks/${slug}`;
  return {
    title: `${name} block`,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: "YaYKit", type: "article", title: `${name} · YaYKit Blocks`, description, url },
    twitter: { card: "summary_large_image", title: `${name} · YaYKit Blocks`, description },
  };
}

export default async function BlockPage({ params }: Params) {
  const { slug } = await params;
  const found = findBlock(slug);
  const Block = blockComponents[slug];
  if (!found || !Block) notFound();
  const { entry, category } = found;
  const source = await readFile(join(process.cwd(), "blocks", `${slug}.tsx`), "utf8");
  const uses = componentsUsed(source);

  const idx = allBlocks.findIndex((b) => b.slug === slug);
  const prev = allBlocks[idx - 1];
  const next = allBlocks[idx + 1];

  return (
    <article className="flex flex-col gap-12 pt-2">
      <JsonLd
        data={breadcrumbList([
          { name: "Blocks", path: "/blocks" },
          { name: entry.name, path: `/blocks/${slug}` },
        ])}
      />
      <header className="flex flex-col gap-5 border-b-2 border-dashed border-line pb-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-fg-muted">
          <Link href="/blocks" className="rounded-[6px] hover:text-fg">Blocks</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/blocks#${category.id}`} className="rounded-[6px] hover:text-fg">{category.title}</Link>
        </nav>
        <h1 className="m-0 font-display text-[clamp(2.4rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">{entry.name}</h1>
        <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-fg-muted text-pretty">{entry.description}</p>
        {uses.length ? (
          <div className="flex flex-col gap-2">
            <p className="m-0 text-xs font-bold uppercase tracking-[0.12em] text-fg-muted">Made with</p>
            <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
              {uses.map((u) => (
                <li key={u.slug}>
                  <Link href={`/components/${u.slug}`} className="inline-flex rounded-pill border-2 border-line bg-surface px-2.5 py-0.5 text-sm font-semibold hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                    {u.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      <DemoBlock id="preview" title="Preview" description={`Copy blocks/${slug}.tsx into your app — it only imports from @yaykit/ui.`} code={source} align="start">
        <Block />
      </DemoBlock>

      {(prev || next) && (
        <nav aria-label="More blocks" className="grid gap-4 border-t-2 border-dashed border-line pt-8 sm:grid-cols-2">
          {prev ? (
            <Link href={`/blocks/${prev.slug}`} className="flex flex-col gap-1 rounded-[16px] border-2 border-line p-4 outline-none transition-colors hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
              <span className="text-xs text-fg-muted">← Previous</span>
              <span className="font-display font-bold">{prev.name}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/blocks/${next.slug}`} className="flex flex-col items-end gap-1 rounded-[16px] border-2 border-line p-4 text-end outline-none transition-colors hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
              <span className="text-xs text-fg-muted">Next →</span>
              <span className="font-display font-bold">{next.name}</span>
            </Link>
          ) : null}
        </nav>
      )}
    </article>
  );
}
