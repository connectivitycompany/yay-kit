import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { guides } from "@/lib/guides";
import { BlurIn } from "./blur-in";
import { PageHero } from "./page-hero";
import { SiteHeader } from "./site-header";

export const guideMetadata = (title: string, description: string, url: string): Metadata => ({
  title,
  description,
  alternates: { canonical: url },
  openGraph: { siteName: "YaYKit", type: "website", title: `YaYKit | ${title}`, description, url },
  twitter: { card: "summary_large_image", title: `YaYKit | ${title}`, description },
});

/** The shell of every guide page: header, opening, content, and the way to the other guides. */
export const GuidePage = ({ href, label, title, lead, wide = false, more, children }: { href: string; label: string; title: string; lead: ReactNode; wide?: boolean; /** Only these guides at the end, instead of all of them. */ more?: readonly string[]; children: ReactNode }) => (
  <div className="flex min-h-dvh flex-col">
    <SiteHeader />
    <main className={`isolate mx-auto flex w-full flex-col gap-12 px-5 pb-24 sm:px-8 ${wide ? "max-w-6xl" : "max-w-3xl"}`}>
      <PageHero label={label} title={title}>{lead}</PageHero>
      {children}
      <nav aria-labelledby="more-guides" className="flex flex-col gap-3">
        <h2 id="more-guides" className="m-0 font-display text-2xl font-extrabold">More guides</h2>
        <ul className={`m-0 grid list-none gap-2 p-0 sm:grid-cols-2 ${wide ? "lg:grid-cols-4" : ""}`}>
          {guides.filter((g) => g.href !== href && (!more || more.includes(g.href))).map((g, i) => (
            <li key={g.href}>
              <BlurIn order={i % 4} className="h-full">
                <Link href={g.href} prefetch={false} className="flex h-full flex-col gap-1 rounded-[14px] border-2 border-line bg-surface px-4 py-3 outline-none transition-colors hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                  <span className="font-display font-extrabold">{g.label}</span>
                  <span className="text-sm text-fg-muted">{g.body}</span>
                </Link>
              </BlurIn>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  </div>
);

export const GuideSection = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3" aria-labelledby={id}>
    <h2 id={id} className="m-0 scroll-mt-24 font-display text-2xl font-extrabold">{title}</h2>
    {children}
  </section>
);

/** Name on one side, what it does on the other. */
export const GuideRows = ({ rows, mono = true }: { rows: readonly (readonly [string, string])[]; mono?: boolean }) => (
  <dl className="m-0 flex flex-col gap-2">
    {rows.map(([name, body]) => (
      <div key={name} className="flex flex-col gap-0.5 rounded-[14px] border-2 border-line bg-surface px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4">
        <dt className={`shrink-0 font-bold sm:w-56 ${mono ? "font-mono text-[0.95em]" : "font-display"}`}>{name}</dt>
        <dd className="m-0 text-fg-muted">{body}</dd>
      </div>
    ))}
  </dl>
);
