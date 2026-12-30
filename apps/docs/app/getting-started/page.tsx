import type { ReactNode } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/lib/guides";
import { howToGroups } from "@/lib/how-tos";
import { NPM_URL, REPO_URL } from "@/lib/site";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@yaykit/ui";
import { SiteHeader } from "@/components/site-header";
import { CodeView } from "@/components/demo-block";
import { ShadcnCommand } from "@/components/shadcn-command";
import { InstallCommand } from "@/components/install-command";
import { PageHero } from "@/components/page-hero";

const description =
  "Add YaYKit to a Next.js or Vite app: install two packages, add two lines of CSS and use your first primitive.";

export const metadata: Metadata = {
  title: "Getting started",
  description,
  alternates: { canonical: "/getting-started" },
  openGraph: { siteName: "YaYKit", type: "website", title: "YaYKit | Getting started", description, url: "/getting-started" },
  twitter: { card: "summary_large_image", title: "YaYKit | Getting started", description },
};

const css = (file: string) => `/* ${file} */
@import "tailwindcss";
@import "@yaykit/tokens/tokens.css";
@import "@yaykit/ui/styles.css";

/* let Tailwind see the classes the primitives use */
@source "../node_modules/@yaykit/ui/dist";`;

const frameworks = [
  {
    id: "next",
    label: "Next.js",
    note: "App Router or Pages Router. Primitives that need the browser already say \"use client\", so you can use them in server components.",
    file: "app/globals.css",
    usage: `// app/page.tsx
import { Button, Badge } from "@yaykit/ui";

const Page = () => (
  <main className="flex items-center gap-3 p-10">
    <Button>Say yay</Button>
    <Badge>New</Badge>
  </main>
);

export default Page;`,
  },
  {
    id: "vite",
    label: "Vite",
    note: "Use the official Tailwind plugin, @tailwindcss/vite, and import your CSS file once in src/main.tsx.",
    file: "src/index.css",
    usage: `// src/App.tsx
import { Button, Badge } from "@yaykit/ui";

const App = () => (
  <main className="flex items-center gap-3 p-10">
    <Button>Say yay</Button>
    <Badge>New</Badge>
  </main>
);

export default App;`,
  },
  {
    id: "other",
    label: "Other React",
    note: "React Router, Astro, Remix or your own setup: anything that runs React 19 and Tailwind CSS 4 works. Adjust the @source path so it points from your CSS file to node_modules.",
    file: "your main CSS file",
    usage: `import { Button } from "@yaykit/ui";

export const Hello = () => <Button>Say yay</Button>;`,
  },
];

const extras = `/* dark mode: put data-theme="dark" on <html>,
   and let Tailwind's dark: prefix follow it */
@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

/* palettes: then set data-palette="cobalt" on <html>
   (or sage, mono, midnight, clinic, rosewood…) */
@import "@yaykit/tokens/themes.css";

/* seasons live in the same file: data-season="winter"
   (or spring, summer, autumn, launch) */

/* 13 extra colour ramps: bg-rosewood-600… */
@import "@yaykit/tokens/colors.css";`;

/** Only what has really been tested. Update it with the versions of the last full run. */
const browsers = [
  ["Chrome", "Every page is tested in version 159."],
  ["Safari", "Every page is tested in the engine of version 27, on a Mac."],
  ["Edge, Brave and Opera", "They run on Chrome's engine, so they should behave the same."],
  ["Firefox and real phones", "Not fully tested yet."],
] as const;

const linkClass = "underline decoration-primary decoration-2 underline-offset-2";

const Step = ({ n, id, title, children }: { n: number; id: string; title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-3" aria-labelledby={id}>
    <h2 id={id} className="m-0 flex items-center gap-3 font-display text-2xl font-extrabold">
      <span
        aria-hidden="true"
        className="grid size-9 shrink-0 -rotate-6 place-items-center rounded-[10px] border-[3px] border-edge bg-accent text-base text-on-accent shadow-sticker"
      >
        {n}
      </span>
      {title}
    </h2>
    {children}
  </section>
);

const GettingStartedPage = () => (
  <div className="flex min-h-dvh flex-col">
    <SiteHeader />
    <main className="isolate mx-auto flex w-full max-w-3xl flex-col gap-12 px-5 pb-24 sm:px-8">
      <PageHero label="Three steps" title="Getting started">
        YaYKit works in any React 19 app that uses Tailwind CSS 4. One install, three lines of CSS, and you're importing primitives.
      </PageHero>

      <Step n={1} id="install" title="Install">
        <p className="m-0 text-fg-muted">
          The primitives and the design tokens they're built on. You need <code className="font-mono">react</code> 19 and Tailwind CSS 4 already set up.
        </p>
        <InstallCommand pkg="@yaykit/ui @yaykit/tokens" className="w-full max-w-[30rem]" />
        <p className="m-0 text-sm text-fg-muted">
          Versions and package details are{" "}
          <a href={NPM_URL} target="_blank" rel="noreferrer" className="rounded-[4px] font-semibold text-fg underline decoration-primary decoration-2 underline-offset-2">
            on npm<span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      </Step>

      <Step n={2} id="styles" title="Add the styles, then use it">
        <Tabs defaultValue="next">
          <TabsList className="flex-wrap">
            {frameworks.map((f) => (
              <TabsTrigger key={f.id} value={f.id}>
                {f.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {frameworks.map((f) => (
            <TabsContent key={f.id} value={f.id} className="flex flex-col gap-3 pt-3">
              <p className="m-0 text-fg-muted">{f.note}</p>
              <CodeView code={css(f.file)} />
              <CodeView code={f.usage} />
            </TabsContent>
          ))}
        </Tabs>
        <p className="m-0 text-fg-muted">
          Want every step, from an empty folder? There are guides for{" "}
          {howToGroups[0]!.items.map(({ slug, title }, i, all) => (
            <span key={slug}>{i ? (i === all.length - 1 ? " and " : ", ") : ""}<Link href={`/guides/${slug}`} prefetch={false} className={linkClass}>{title}</Link></span>
          ))}
          .
        </p>
        <p className="m-0 text-sm text-fg-muted">
          The <code className="font-mono">@source</code> path is relative to the CSS file. In a monorepo, point it at wherever{" "}
          <code className="font-mono">node_modules/@yaykit/ui</code> ends up.
        </p>
      </Step>

      <Step n={3} id="theme" title="Make it yours">
        <p className="m-0 text-fg-muted">
          Dark mode, palettes and extra colour ramps are each one line. Or change any <code className="font-mono">--yay-*</code> variable, or build a palette on the{" "}
          <Link href="/themes" prefetch={false} className={linkClass}>
            Themes
          </Link>{" "}
          page.
        </p>
        <CodeView code={extras} />
      </Step>

      <section className="flex flex-col gap-3" aria-labelledby="shadcn">
        <h2 id="shadcn" className="m-0 scroll-mt-24 font-display text-2xl font-extrabold">Already using shadcn/ui?</h2>
        <p className="m-0 text-fg-muted">
          Skip the steps above. This copies a primitive into your project, in your own theme. Every primitive's page has its command, and there's more on the{" "}
          <Link href="/cli#shadcn" prefetch={false} className={linkClass}>
            Command line
          </Link>{" "}
          page.
        </p>
        <ShadcnCommand slug="button" />
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="browsers">
        <h2 id="browsers" className="m-0 scroll-mt-24 font-display text-2xl font-extrabold">Which browsers</h2>
        <dl className="m-0 flex flex-col gap-2">
          {browsers.map(([name, body]) => (
            <div key={name} className="flex flex-col gap-0.5 rounded-[14px] border-2 border-line bg-surface px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4">
              <dt className="shrink-0 font-display font-bold sm:w-56">{name}</dt>
              <dd className="m-0 text-fg-muted">{body}</dd>
            </div>
          ))}
        </dl>
        <p className="m-0 text-fg-muted">Something looks off in yours? <Link href="/support" className={linkClass}>Write to us</Link> or <a href={`${REPO_URL}/issues`} target="_blank" rel="noreferrer" className={linkClass}>tell us on GitHub<span className="sr-only"> (opens in a new tab)</span></a>.</p>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="next">
        <h2 id="next" className="m-0 font-display text-2xl font-extrabold">Where next</h2>
        <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2">
          {[
            { href: "/primitives", title: "Primitives", body: "Every primitive with live demos, props and accessibility notes." },
            { href: "/templates", title: "Templates", body: "Whole sites to start a project from." },
            ...guides.filter((g) => g.href !== "/getting-started").map((g) => ({ href: g.href, title: g.label, body: g.body })),
          ].map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                prefetch={false}
                className="flex h-full flex-col gap-1 rounded-[14px] border-2 border-line bg-surface px-4 py-3 outline-none transition-colors hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <span className="font-display font-extrabold">{l.title} →</span>
                <span className="text-fg-muted">{l.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  </div>
);

export default GettingStartedPage;
