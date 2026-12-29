import { NewLabel } from "@/components/new-label";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import Link from "next/link";
import { JsonLd, breadcrumbList } from "@/components/json-ld";
import { CopyForAI } from "@/components/copy-for-ai";
import { PieceCode } from "@/components/piece-code";
import { SectionPreview } from "@/components/section-preview";
import type { CatalogCategory, CatalogEntry } from "@/lib/catalog";
import { componentsUsed } from "@/lib/components-used";

interface PiecePageProps {
  entry: CatalogEntry;
  category: CatalogCategory;
  /** where the file lives here, and where it goes in a project */
  folder: "sections" | "screens";
  base: string;
  label: string;
  demo: string;
  start?: "full" | "phone";
}

/** The page of one section or screen: a live preview, the code and what it's made with. */
export const PiecePage = async ({ entry, category, folder, base, label, demo, start }: PiecePageProps) => {
  const code = await readFile(join(process.cwd(), folder, `${entry.slug}.tsx`), "utf8");
  const uses = componentsUsed(code);
  return (
    <article className="flex flex-col gap-10 pt-2">
      <JsonLd data={breadcrumbList([{ name: label, path: base }, { name: entry.name, path: `${base}/${entry.slug}` }])} />
      <header className="flex flex-col gap-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-fg-muted">
          <Link href={base} className="rounded-[6px] hover:text-fg">{label}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`${base}#${category.id}`} className="rounded-[6px] hover:text-fg">{category.title}</Link>
        </nav>
        <div className="flex flex-wrap items-center gap-4"><h1 className="m-0 font-display text-[clamp(2.4rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">{entry.name}</h1><NewLabel href={`${base}/${entry.slug}`} large /></div>
        <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-fg-muted text-pretty">{entry.description}</p>
      </header>

      <SectionPreview src={demo} name={entry.name} start={start} />

      <section aria-labelledby="code-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="code-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Code</h2>
          <CopyForAI name={entry.name} page={`/llms${base}/${entry.slug}.md`} />
        </div>
        <p className="m-0 max-w-[65ch] text-fg-muted">
          Save it as <code className="font-mono text-sm">components/{folder}/{entry.slug}.tsx</code>. The words are at the top of the file. It needs <Link href="/getting-started" className="rounded-[4px] underline decoration-primary decoration-2 underline-offset-2">YaYKit set up</Link> in your project.
        </p>
        <PieceCode name={entry.name} code={code} />
      </section>

      {uses.length ? (
        <section aria-labelledby="uses-title" className="flex flex-col gap-3">
          <h2 id="uses-title" className="m-0 font-display text-2xl font-extrabold tracking-[-0.03em]">Made with</h2>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {uses.map((u) => (
              <li key={u.slug}>
                <Link href={`/primitives/${u.slug}`} prefetch={false} className="inline-flex rounded-pill border-2 border-line bg-surface px-2.5 py-0.5 text-sm font-semibold hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">{u.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
};
