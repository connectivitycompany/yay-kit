import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Fragment, type ComponentType } from "react";
import Link from "next/link";
import { CopyForAI } from "@/components/copy-for-ai";
import { CodeView } from "@/components/demo-block";
import { HelperCallsView } from "@/components/helper-calls";
import { HelperName } from "@/components/helper-name";
import { JsonLd, breadcrumbList } from "@/components/json-ld";
import { ShadcnCommand } from "@/components/shadcn-command";
import { helperSource } from "@/lib/helper-source";
import { allHelpers, findHelper, isHook } from "@/lib/helpers";
import { pageDescription } from "@/lib/site";

export const generateStaticParams = () => allHelpers.map(({ slug }) => ({ slug }));
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const found = findHelper((await params).slug);
  if (!found) return {};
  const { name, slug, description: blurb } = found.entry;
  const kind = isHook(name) ? "React hook" : "function";
  const description = pageDescription(blurb, [`A free, typed ${kind} with a live example and its code.`, `A free ${kind} with a live example.`, `A free ${kind}.`]);
  const url = `/helpers/${slug}`;
  return {
    title: name,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: "YaYKit", type: "article", title: `YaYKit | ${name}`, description, url },
    twitter: { card: "summary_large_image", title: `YaYKit | ${name}`, description },
  };
};

const heading = "m-0 font-display text-2xl font-extrabold tracking-[-0.03em]";
const link = "rounded-[4px] underline decoration-primary decoration-2 underline-offset-2";

const HelperPage = async ({ params }: Params) => {
  const { slug } = await params;
  const found = findHelper(slug);
  if (!found) notFound();
  const { entry: { name, description }, category } = found;
  const { example, usage, own, whole, copies, along, link: file } = await helperSource(slug, name);
  const Example = example ? ((await import(`@/helpers/${slug}`)) as { default: ComponentType }).default : null;
  const near = category.items.filter((item) => item.slug !== slug);
  return (
    <article className="flex max-w-4xl flex-col gap-10 pt-2">
      <JsonLd data={breadcrumbList([{ name: "Helpers", path: "/helpers" }, { name, path: `/helpers/${slug}` }])} />
      <header className="flex flex-col gap-4">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-fg-muted">
          <Link href="/helpers" className="rounded-[6px] transition-colors duration-300 hover:text-fg">Helpers</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/helpers#${category.id}`} className="rounded-[6px] transition-colors duration-300 hover:text-fg">{category.title}</Link>
        </nav>
        <h1 className="m-0 font-display text-[clamp(2.1rem,4.5vw,3.25rem)] font-extrabold leading-none tracking-[-0.04em]"><HelperName name={name} /></h1>
        <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-fg-muted text-pretty">{description}</p>
      </header>

      <section aria-labelledby="example" className="flex flex-col gap-4">
        <h2 id="example" className={heading}>{Example ? "Try it" : "What it gives"}</h2>
        {Example ? (
          <div className="flex min-h-48 flex-wrap items-center justify-center gap-5 rounded-card border-(length:--yay-edge-width) border-edge bg-sunken p-6 shadow-sticker sm:p-10 [:where(&>*)]:max-w-full"><Example /></div>
        ) : (
          <HelperCallsView slug={slug} />
        )}
      </section>

      <section aria-labelledby="use" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="use" className={heading}>Use it</h2>
          <CopyForAI name={name} page={`/llms/helpers/${slug}.md`} />
        </div>
        <p className="m-0 text-fg-muted">It comes with <code className="font-mono text-sm">@yaykit/ui</code>. New here? <Link href="/getting-started" className={link}>Install it</Link> first.</p>
        <CodeView code={usage} />
      </section>

      <section aria-labelledby="source" className="flex flex-col gap-4">
        <h2 id="source" className={heading}>{copies ? "Or own the code" : "How it works"}</h2>
        {copies ? (
          <>
            <p className="m-0 text-fg-muted">
              This copies the file into your project{along.length ? <>, with {along.map(({ name: other, href }, i) => (
                <Fragment key={href}>{i ? (i === along.length - 1 ? " and " : ", ") : null}<a href={href} target="_blank" rel="noreferrer" className={`${link} font-mono text-sm`}>{other}<span className="sr-only"> (opens in a new tab)</span></a></Fragment>
              ))}</> : null}. It needs nothing else from YaYKit.
            </p>
            <ShadcnCommand slug={slug} />
          </>
        ) : null}
        <CodeView code={own} />
        {whole ? null : <p className="m-0 text-sm text-fg-muted">It’s part of <a href={file} target="_blank" rel="noreferrer" className={link}>a bigger file<span className="sr-only"> (opens in a new tab)</span></a>, and may use small pieces from there.</p>}
      </section>

      {near.length ? (
        <section aria-labelledby="near" className="flex flex-col gap-3">
          <h2 id="near" className={heading}>More for {category.title.toLowerCase()}</h2>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {near.map((item) => (
              <li key={item.slug}>
                <Link href={`/helpers/${item.slug}`} prefetch={false} className="inline-flex rounded-pill border-2 border-line bg-surface px-3 py-1 font-mono text-sm font-semibold outline-none transition-colors duration-300 hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">{item.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  );
};

export default HelperPage;
