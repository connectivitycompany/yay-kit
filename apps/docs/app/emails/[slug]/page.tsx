import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EmailStudio } from "@/components/email-studio";
import { JsonLd, breadcrumbList } from "@/components/json-ld";
import { NewLabel } from "@/components/new-label";
import { SiteHeader } from "@/components/site-header";
import { emailCatalog } from "@/lib/email-catalog";
import { emailLooks, emailTheme, findEmail, renderEmail } from "@/lib/emails";
import { pageDescription } from "@/lib/site";

export const generateStaticParams = () => emailCatalog.map((e) => ({ slug: e.slug }));
export const dynamicParams = false;

type Params = { params: Promise<{ slug: string }> };

export const generateMetadata = async ({ params }: Params): Promise<Metadata> => {
  const e = findEmail((await params).slug);
  if (!e) return {};
  const description = pageDescription(e.description, ["A free HTML email template from YaYKit, in your colours.", "A free HTML email template.", "A free email template."]);
  const url = `/emails/${e.slug}`;
  return {
    title: `${e.name} email template`,
    description,
    alternates: { canonical: url },
    openGraph: { siteName: "YaYKit", type: "article", title: `YaYKit | ${e.name} email`, description, url },
    twitter: { card: "summary_large_image", title: `YaYKit | ${e.name} email`, description },
  };
};

const EmailPage = async ({ params }: Params) => {
  const { slug } = await params;
  const e = findEmail(slug);
  if (!e) notFound();
  const file = (name: string) => readFile(join(process.cwd(), "emails", `${name}.ts`), "utf8");
  const looks = Object.fromEntries(Object.entries(emailLooks).map(([id, l]) => [id, { label: l.label, theme: emailTheme(id) }]));
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="isolate mx-auto flex w-full max-w-5xl flex-col gap-10 px-5 pb-24 pt-6 sm:px-8">
        <JsonLd data={breadcrumbList([{ name: "Emails", path: "/emails" }, { name: e.name, path: `/emails/${slug}` }])} />
        <header className="flex flex-col gap-4">
          <nav aria-label="Breadcrumb" className="text-sm text-fg-muted">
            <Link href="/emails" className="rounded-[6px] hover:text-fg">Emails</Link>
          </nav>
          <div className="flex flex-wrap items-center gap-4"><h1 className="m-0 font-display text-[clamp(2.4rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">{e.name}</h1><NewLabel href={`/emails/${slug}`} large /></div>
          <p className="m-0 max-w-[60ch] text-lg leading-relaxed text-fg-muted text-pretty">{e.description}</p>
        </header>
        <EmailStudio slug={slug} name={e.name} subject={renderEmail(slug).subject} code={await file(slug)} base={await file("base")} looks={looks} />
        <nav aria-label="Other emails" className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">Other emails</span>
          {emailCatalog.filter((x) => x.slug !== slug).map((x) => (
            <Link key={x.slug} href={`/emails/${x.slug}`} prefetch={false} className="inline-flex rounded-pill border-2 border-line bg-surface px-3 py-1 text-sm font-semibold hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">{x.name}</Link>
          ))}
        </nav>
      </main>
    </div>
  );
};

export default EmailPage;
