import Link from "next/link";
import { Prose } from "@yaykit/ui";
import { BASE } from "./config";
import { pages, type DocPage } from "./pages";

const href = (slug: string) => (slug ? `${BASE}/${slug}` : BASE);

export const DocView = ({ page }: { page: DocPage }) => {
  const i = pages.indexOf(page);
  const prev = pages[i - 1];
  const next = pages[i + 1];
  return (
    <div className="grid gap-10 py-10 pb-24 xl:grid-cols-[minmax(0,1fr)_13rem]">
      <article className="min-w-0">
        <p className="m-0 text-sm font-semibold text-primary">{page.section}</p>
        <h1 className="m-0 mt-1 font-display text-[clamp(2.2rem,4.5vw,3.25rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">{page.title}</h1>
        <p className="m-0 mt-3 max-w-[60ch] text-lg text-fg-muted">{page.description}</p>
        <Prose className="mt-8 max-w-[70ch]">
          {page.sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id} className="scroll-mt-24">
                <a href={`#${s.id}`}>{s.title}</a>
              </h2>
              {s.body}
            </section>
          ))}
        </Prose>
        <nav aria-label="Pager" className="mt-14 grid gap-4 border-t-2 border-dashed border-line pt-8 sm:grid-cols-2">
          {prev ? (
            <Link href={href(prev.slug)} className="flex flex-col gap-1 rounded-[16px] border-2 border-line p-4 hover:border-fg-muted/60 transition-colors">
              <span className="text-xs text-fg-muted">← Previous</span>
              <span className="font-display font-bold">{prev.title}</span>
            </Link>
          ) : <span />}
          {next ? (
            <Link href={href(next.slug)} className="flex flex-col items-end gap-1 rounded-[16px] border-2 border-line p-4 text-end hover:border-fg-muted/60 transition-colors">
              <span className="text-xs text-fg-muted">Next →</span>
              <span className="font-display font-bold">{next.title}</span>
            </Link>
          ) : null}
        </nav>
      </article>
      <aside aria-label="On this page" className="hidden xl:block">
        <nav aria-label="On this page" className="sticky top-24 flex flex-col gap-2 text-sm">
          <p className="m-0 font-display text-[0.72rem] font-bold uppercase tracking-[0.12em] text-fg-muted">On this page</p>
          {page.sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="text-fg-muted hover:text-fg transition-colors">{s.title}</a>
          ))}
        </nav>
      </aside>
    </div>
  );
};
