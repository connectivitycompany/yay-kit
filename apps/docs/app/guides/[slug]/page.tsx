import Link from "next/link";
import { CopyForAI } from "@/components/copy-for-ai";
import { guideMetadata } from "@/components/guide-page";
import { GuideText } from "@/components/guide-text";
import { PageHero } from "@/components/page-hero";
import { SiteHeader } from "@/components/site-header";
import { howToFile, howToText } from "@/lib/how-to-text";
import { howTos } from "@/lib/how-tos";
import { REPO_URL } from "@/lib/site";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;
export const generateStaticParams = () => howTos.map(({ slug }) => ({ slug }));

export const generateMetadata = async ({ params }: Props) => {
  const { slug } = await params;
  const { title, description } = howTos.find((h) => h.slug === slug)!;
  return guideMetadata(title, description, `/guides/${slug}`);
};

const card = "flex h-full flex-col gap-1 rounded-[14px] border-2 border-line bg-surface px-4 py-3 outline-none transition-colors duration-300 hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus";
const link = "rounded-[4px] font-semibold text-fg underline decoration-primary decoration-2 underline-offset-2";

const HowToPage = async ({ params }: Props) => {
  const { slug } = await params;
  const at = howTos.findIndex((h) => h.slug === slug);
  const { title, group, description } = howTos[at]!;
  const near = [howTos[at - 1], howTos[at + 1]].filter((h) => h !== undefined);
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="isolate mx-auto flex w-full max-w-3xl flex-col gap-10 px-5 pb-24 sm:px-8">
        <PageHero label={group} title={title}>{description}</PageHero>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/guides" className={link}>All guides</Link>
          <CopyForAI name={title} page={`/llms/guides/${slug}.md`} />
        </div>
        <GuideText text={await howToText(slug)} />
        <p className="m-0 text-fg-muted">
          Something wrong or missing? <Link href="/support" className={link}>Write to us</Link> or{" "}
          <a href={`${REPO_URL}/blob/main/${howToFile(slug)}`} target="_blank" rel="noreferrer" className={link}>edit this page on GitHub<span className="sr-only"> (opens in a new tab)</span></a>.
        </p>
        <nav aria-label="More guides">
          <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
            {near.map((h) => (
              <li key={h.slug}>
                <Link href={`/guides/${h.slug}`} prefetch={false} className={card}>
                  <span className="font-display font-extrabold">{h.title}</span>
                  <span className="text-sm text-fg-muted">{h.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
};

export default HowToPage;
