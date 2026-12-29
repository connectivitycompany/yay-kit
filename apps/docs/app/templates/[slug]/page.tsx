import { NewLabel } from "@/components/new-label";
import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button } from "@yaykit/ui";
import { CodeView } from "@/components/demo-block";
import { TemplatePreview } from "@/components/template-frame";
import { pageDescription } from "@/lib/site";
import { componentsUsed } from "@/lib/components-used";
import { allTemplates, demoPath, findTemplate } from "@/lib/templates";
import { JsonLd, breadcrumbList } from "@/components/json-ld";

const SETUP = `pnpm add @yaykit/ui @yaykit/tokens

/* app/globals.css */
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";
@source "../node_modules/@yaykit/ui/dist";`;

export const generateStaticParams = () => allTemplates.map((t) => ({ slug: t.slug }));
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const found = findTemplate((await params).slug);
  if (!found) return {};
  const { name, slug, description: blurb } = found.entry;
  const description = pageDescription(blurb, ["A free Next.js template built with YaYKit.", "A free Next.js template.", "Free for Next.js."]);
  const url = `/templates/${slug}`;
  return {
    title: `${name} template`,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: "YaYKit", type: "article", title: `YaYKit | ${name} template`, description, url },
    twitter: { card: "summary_large_image", title: `YaYKit | ${name} template`, description },
  };
};

const templateFiles = async (slug: string) => {
  const dir = join(process.cwd(), "app", "(demos)", "demo", slug);
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && /\.(tsx?|css)$/.test(e.name))
    .map((e) => relative(dir, join(e.parentPath, e.name)))
    .sort((a, b) => (a.startsWith("_lib") === b.startsWith("_lib") ? a.localeCompare(b) : a.startsWith("_lib") ? 1 : -1));
  return Promise.all(files.map(async (path) => ({ path, code: await readFile(join(dir, path), "utf8") })));
};

const TemplatePage = async ({ params }: Params) => {
  const { slug } = await params;
  const found = findTemplate(slug);
  if (!found) notFound();
  const { entry, category, info } = found;
  const files = await templateFiles(slug);
  const uses = componentsUsed(...files.map((f) => f.code));
  const lines = files.reduce((n, f) => n + f.code.split("\n").length, 0);

  return (
    <article className="flex flex-col gap-12 pt-2">
      <JsonLd
        data={breadcrumbList([
          { name: "Templates", path: "/templates" },
          { name: entry.name, path: `/templates/${slug}` },
        ])}
      />
      <header className="flex flex-col gap-5 border-b-2 border-dashed border-line pb-10">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-fg-muted">
          <Link href="/templates" className="rounded-[6px] hover:text-fg">Templates</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/templates#${category.id}`} className="rounded-[6px] hover:text-fg">{category.title}</Link>
        </nav>
        <div className="flex flex-wrap items-center gap-4"><h1 className="m-0 font-display text-[clamp(2.4rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">{entry.name}</h1><NewLabel href={`/templates/${slug}`} large /></div>
        <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-fg-muted text-pretty">{entry.description}</p>
        <p className="m-0 text-sm text-fg-muted">
          {info.pages.length} {info.pages.length === 1 ? "page" : "pages"} · {files.length} files · {lines.toLocaleString("en-US")} lines
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <a href={demoPath(slug, info.pages[0]!.path)} target="_blank" rel="noreferrer">Open live demo ↗</a>
          </Button>
          <Button variant="paper" asChild>
            <a href="#use">How to use it</a>
          </Button>
        </div>
        {uses.length ? (
          <div className="flex flex-col gap-2">
            <p className="m-0 text-xs font-bold uppercase tracking-[0.12em] text-fg-muted">Made with</p>
            <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
              {uses.map((u) => (
                <li key={u.slug}>
                  <Link href={`/primitives/${u.slug}`} className="inline-flex rounded-pill border-2 border-line bg-surface px-2.5 py-0.5 text-sm font-semibold hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                    {u.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </header>

      <section aria-labelledby="preview-title" className="flex flex-col gap-4">
        <h2 id="preview-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Live preview</h2>
        <TemplatePreview base={demoPath(slug)} pages={info.pages} name={entry.name} />
      </section>

      <section id="use" aria-labelledby="use-title" className="flex scroll-mt-6 flex-col gap-4">
        <h2 id="use-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">How to use it</h2>
        <ol className="m-0 flex max-w-[70ch] list-decimal flex-col gap-3 ps-6 leading-relaxed">
          <li className="flex flex-col gap-2">
            <span>In a Next.js app with Tailwind CSS 4, install the kit and add its styles to your global CSS:</span>
            <CodeView code={SETUP} />
          </li>
          <li>Copy the files below into a folder under <code className="font-mono text-sm">app/</code> — for example <code className="font-mono text-sm">app/{slug}/</code>.</li>
          <li>Open <code className="font-mono text-sm">_lib/config.ts</code> (if there is one) and set <code className="font-mono text-sm">BASE</code> to that folder&apos;s URL.</li>
          <li>Start editing <code className="font-mono text-sm">{info.start}</code>.</li>
        </ol>
      </section>

      <section aria-labelledby="files-title" className="flex flex-col gap-4">
        <h2 id="files-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Files</h2>
        <Accordion type="multiple" className="rounded-card border-2 border-line bg-surface px-4">
          {files.map((f) => (
            <AccordionItem key={f.path} value={f.path}>
              <AccordionTrigger>
                <span className="font-mono text-sm">{f.path}</span>
              </AccordionTrigger>
              <AccordionContent>
                <CodeView code={f.code} />
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </article>
  );
};

export default TemplatePage;
