import { NewLabel } from "@/components/new-label";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Button } from "@yaykit/ui";
import { CopyForAI } from "@/components/copy-for-ai";
import { ComponentDocs } from "@/components/component-docs";
import { Glyph } from "@/components/glyph";
import { allEntries, findEntry } from "@/lib/catalog";
import { componentDescription } from "@/lib/site";
import { JsonLd, breadcrumbList } from "@/components/json-ld";

export const generateStaticParams = () => allEntries.map((e) => ({ slug: e.slug }));

export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const { slug } = await params;
  const found = findEntry(slug);
  if (!found) return {};
  const { name, description: blurb } = found.entry;
  const description = componentDescription(name, blurb);
  const url = `/primitives/${slug}`;
  return {
    title: name,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: "YaYKit", title: `YaYKit | ${name}`, description, url, type: "article" },
    twitter: { card: "summary_large_image", title: `YaYKit | ${name}`, description },
    robots: found.entry.status === "ready" ? undefined : { index: false, follow: true },
  };
};

const sourceLabel = { chakra: "Chakra UI", shadcn: "shadcn/ui", mui: "MUI", yaykit: "YaYKit original" } as const;

const ComponentPage = async ({ params }: Params) => {
  const { slug } = await params;
  const found = findEntry(slug);
  if (!found) notFound();
  const { entry, category } = found;
  const ready = entry.status === "ready";

  const siblings = category.items;
  const idx = siblings.findIndex((s) => s.slug === slug);
  const prev = siblings[idx - 1];
  const next = siblings[idx + 1];

  return (
    <article className="flex flex-col gap-12 pt-2">
      <JsonLd
        data={breadcrumbList([
          { name: "Primitives", path: "/primitives" },
          { name: entry.name, path: `/primitives/${slug}` },
        ])}
      />
      <header className="flex flex-col gap-5 border-b-2 border-dashed border-line pb-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-fg-muted">
          <Link href="/primitives" className="rounded-[6px] hover:text-fg">Primitives</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/primitives#${category.id}`} className="rounded-[6px] hover:text-fg">{category.title}</Link>
        </nav>
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="font-display text-[clamp(2.4rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
            {entry.name}
          </h1>
          <NewLabel href={`/primitives/${slug}`} large />
          {ready ? (
            <Badge variant="mint" tilt="right">Ready</Badge>
          ) : (
            <span className="rotate-3 rounded-[6px] border-2 border-dashed border-fg-muted/50 px-2 py-0.5 font-display text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">
              Coming soon
            </span>
          )}
        </div>
        <p className="max-w-[60ch] text-lg leading-relaxed text-fg-muted text-pretty">{entry.description}</p>
        {entry.note ? (
          <p className="text-sm text-fg-muted">
            Covered by <code className="font-mono text-fg">{entry.note}</code>
          </p>
        ) : null}
        {ready ? <CopyForAI name={entry.name} page={`/llms/${slug}.md`} /> : null}
        <p className="text-xs text-fg-muted">
          Also in: {entry.sources.map((s) => sourceLabel[s]).join(" · ")}
        </p>
      </header>

      {ready ? (
        <ComponentDocs slug={slug} />
      ) : (
        <div className="grid place-items-center gap-6 rounded-card border-2 border-dashed border-line px-6 py-16 text-center">
          <div className="grid h-36 w-52 place-items-center rounded-card border-2 border-dashed border-fg-muted/30 text-fg-muted/50">
            <Glyph name={entry.glyph} className="h-16 w-24" />
          </div>
          <div className="flex max-w-md flex-col gap-2">
            <h2 className="font-display text-2xl font-extrabold">This slot is still empty</h2>
            <p className="leading-relaxed text-fg-muted">
              {entry.name} is on the YaYKit roadmap. It&rsquo;ll get the full sticker treatment, keyboard
              support, tests and this page filled with live examples.
            </p>
          </div>
          <Button variant="paper" asChild>
            <Link href="/primitives">Back to the album</Link>
          </Button>
        </div>
      )}

      {(prev || next) && (
        <nav aria-label="More in this category" className="grid gap-4 border-t-2 border-dashed border-line pt-8 sm:grid-cols-2">
          {prev ? (
            <Link href={`/primitives/${prev.slug}`} className="group flex flex-col gap-1 rounded-[16px] border-2 border-line p-4 outline-none transition-colors hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
              <span className="text-xs text-fg-muted">← Previous</span>
              <span className="font-display font-bold">{prev.name}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/primitives/${next.slug}`} className="group flex flex-col items-end gap-1 rounded-[16px] border-2 border-line p-4 text-end outline-none transition-colors hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
              <span className="text-xs text-fg-muted">Next →</span>
              <span className="font-display font-bold">{next.name}</span>
            </Link>
          ) : null}
        </nav>
      )}
    </article>
  );
};

export default ComponentPage;
