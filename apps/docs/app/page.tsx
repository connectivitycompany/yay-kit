import type { CSSProperties } from "react";
import {
  Badge,
  BentoCard,
  Button,
  Marquee,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@yaykit/ui";
import Link from "next/link";
import { BlurIn } from "@/components/blur-in";
import { InstallCommand } from "@/components/install-command";
import { JsonLd } from "@/components/json-ld";
import { SheetGrid } from "@/components/sheet-grid";
import { SiteHeader } from "@/components/site-header";
import { presets } from "@/lib/looks";
import { counts } from "@/lib/catalog";
import { REPO_URL, SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { footerGroups } from "@/lib/nav";
import { allTemplates } from "@/lib/templates";
import { SheetMore } from "./sheet-more";
import { SheetOverlays } from "./sheet-overlays";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

const heroWords = ["yay.", "wow.", "ooh.", "yes!"];

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url: SITE_URL, description: SITE_DESCRIPTION },
    {
      "@type": "SoftwareSourceCode",
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      codeRepository: REPO_URL,
      programmingLanguage: ["TypeScript", "CSS"],
      runtimePlatform: "React 19",
      license: "https://opensource.org/licenses/MIT",
      isAccessibleForFree: true,
    },
  ],
};
const capabilities = [
  { label: "Accessible", href: "/primitives/field" },
  { label: "Every language", href: "/primitives/locale-provider" },
  { label: "Dark mode", href: "/themes" },
  { label: "8 palettes", href: "/themes" },
  { label: "Charts", href: "/primitives/chart" },
  { label: "Forms", href: "/primitives/form-layout" },
  { label: "Motion", href: "/primitives/holo-card" },
  { label: "AI chat", href: "/primitives/prompt-input" },
  { label: "Calendars", href: "/primitives/calendar" },
  { label: "Payments UI", href: "/primitives/cart-summary" },
  { label: "MCP server", href: "/mcp" },
  { label: "Copy & own", href: "/templates" },
];

const chipTilt = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
const chipInk = ["text-primary", "text-accent", "text-success"];

const promises = [
  { title: "Accessible", body: "Keyboard paths, visible focus and contrast checked on every component.", tilt: "left" as const, href: "/primitives/field", cta: "See it in Field" },
  { title: "Global", body: "Logical CSS and RTL support, so it works in every language.", tilt: "none" as const, href: "/primitives/direction-provider", cta: "See Direction Provider" },
  { title: "Yours", body: "Copy any component or template into your project and change anything. MIT licensed.", tilt: "right" as const, href: "/templates", cta: "Copy a template" },
];

const Count = ({ value, label }: { value: number | string; label: string }) => (
  <div className="flex flex-col items-center gap-0.5 px-4 py-1">
    <span className="font-display text-4xl font-semibold tracking-[-0.03em] tabular-nums">{value}</span>
    <span className="text-sm text-fg-muted">{label}</span>
  </div>
);

const Home = () => {
  const palettes = 8;
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-5 sm:px-8">
        <JsonLd data={structuredData} />
        <section aria-labelledby="hero-title" className="flex flex-col items-center gap-5 pb-10 pt-8 text-center sm:gap-6 sm:pb-12 sm:pt-16">
          <h1
            id="hero-title"
            className="m-0 max-w-[12em] font-display text-[clamp(2.75rem,7.5vw,5.75rem)] font-semibold leading-[1.02] tracking-[-0.045em] text-balance"
          >
            Components that make people say{" "}
            <span className="hero-word">
              <span className="sr-only">yay.</span>
              <span aria-hidden="true" className="hero-word-stack">
                {heroWords.map((word) => (
                  <span key={word} data-word={word}>
                    <span className="hero-caret" />
                  </span>
                ))}
              </span>
            </span>
          </h1>
          <p className="home-rise m-0 max-w-[34em] text-lg leading-relaxed text-fg-muted text-pretty sm:text-xl" style={stagger(1)}>
            Accessible components and templates for shops, dashboards, bookings and AI apps.{" "}
            <span className="text-fg">Ready for every language, and yours to change.</span>
          </p>
          <div className="home-rise flex w-full flex-col items-center gap-4" style={stagger(2)}>
            <InstallCommand variant="hero" pkg="@yaykit/ui @yaykit/tokens" />
            <Button size="lg" asChild>
              <Link href="/getting-started">
                Start building <span aria-hidden="true">→</span>
              </Link>
            </Button>
            <p className="m-0 text-fg-muted">
              Stuck while installing?{" "}
              <Link href="/support" className="rounded-[4px] font-semibold text-fg underline decoration-primary decoration-2 underline-offset-4">Write to us</Link>
            </p>
          </div>
        </section>

        <section aria-label="What's in the kit" className="grid grid-cols-3 divide-line border-y border-line py-3 sm:divide-x rtl:divide-x-reverse">
          <Count value={counts.ready} label="components" />
          <Count value={allTemplates.length} label="templates" />
          <Count value={palettes} label="palettes" />
        </section>

        <div className="mt-4 flex items-center gap-2 rounded-[22px] border-2 border-dashed border-line bg-sunken/60 py-1 ps-2 pe-2 sm:gap-3 sm:ps-3">
          <span className="relative z-10 hidden shrink-0 -rotate-3 items-center gap-1.5 rounded-[12px] border-2 border-edge bg-primary px-3 py-1.5 font-display text-sm font-bold text-on-primary shadow-sticker sm:inline-flex">
            <Star className="size-3.5" />
            It can do
          </span>
          <Marquee label="What YaYKit can do" duration={45} gap="0.75rem" className="min-w-0 flex-1">
            {capabilities.map((c, i) => (
              <Link
                key={c.label}
                href={c.href}
                prefetch={false}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-pill border-2 border-edge bg-surface px-3.5 py-1.5 font-display text-sm font-bold text-fg shadow-sticker outline-none transition-[background-color] duration-300 ease-pop hover:bg-canvas focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none ${chipTilt[i % chipTilt.length]}`}
              >
                <Star className={`size-3.5 ${chipInk[i % chipInk.length]}`} />
                {c.label}
              </Link>
            ))}
          </Marquee>
        </div>

        <section aria-labelledby="inside" className="flex flex-col gap-6 py-12 sm:py-14">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="m-0 font-mono text-xs font-bold uppercase tracking-[0.22em] text-primary">What&apos;s inside</p>
            <h2 id="inside" className="m-0 font-display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Everything for a real product</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <BlurIn order={0} className="grid sm:col-span-2">
              <BentoCard eyebrow="Components" title="The album" caption="Buttons to calendars, charts, invoices and seat maps — with docs and live examples." href="/primitives">
                <AlbumPreview />
              </BentoCard>
            </BlurIn>
            <BlurIn order={1} className="grid">
              <BentoCard tone="primary" eyebrow="Templates" title="Whole apps" caption="Shops, dashboards, booking, cinema, courses — copy one and make it yours." href="/templates">
                <ChipRow items={["Shop", "Dashboard", "Booking", "Cinema", "Courses"]} className="border-on-primary/35" />
              </BentoCard>
            </BlurIn>
            <BlurIn order={2} className="grid">
              <BentoCard tone="sunken" eyebrow="For AI assistants" title="MCP server" caption="Claude, Cursor and Codex can search the kit and use it correctly." href="/mcp">
                <p aria-hidden="true" className="m-0 mt-2 truncate rounded-[10px] border border-line bg-surface px-3 py-2 font-mono text-xs text-fg-muted">
                  <span className="text-primary">›</span> find a date picker for bookings
                </p>
              </BentoCard>
            </BlurIn>
            <BlurIn order={3} className="grid sm:col-span-2">
              <BentoCard tone="accent" eyebrow="Colors" title="Your brand, in one colour" caption="Pick one colour and get 117 accessible shades and a full light and dark theme." href="/colors">
                <SwatchRow />
              </BentoCard>
            </BlurIn>
          </div>
        </section>

        <section id="sheet" aria-labelledby="sheet-title" className="scroll-mt-8 pb-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b-2 border-dashed border-line pb-4">
            <h2 id="sheet-title" className="font-display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
              A few of them, live
            </h2>
            <p className="max-w-[24em] text-fg-muted">
              Try them right here. The rest are in the <Link href="/primitives" className="font-semibold text-fg underline underline-offset-4">album</Link>.
            </p>
          </div>

          <SheetGrid total={10}>
          <Card className="gap-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <CardTitle>Button</CardTitle>
                <Badge variant="paper">5 variants</Badge>
              </div>
              <CardDescription>
                Keeps still when you point at it and presses down when you click. Motion turns off for
                anyone with reduced motion on.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-4">
                <Button>Solid</Button>
                <Button variant="sunny">Sunny</Button>
                <Button variant="mint">Mint</Button>
                <Button variant="paper">Paper</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
              <div className="flex flex-wrap items-center gap-4 rounded-[16px] bg-sunken p-4">
                <Button size="sm">Small</Button>
                <Button size="md" variant="sunny">Medium</Button>
                <Button size="lg" variant="mint">Large</Button>
                <Button disabled>Disabled</Button>
              </div>
            </CardContent>
          </Card>

          <Card tilt="right" className="gap-6">
            <CardHeader>
              <CardTitle>Badge</CardTitle>
              <CardDescription>Small labels for status, counts and tags, in every colour.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <Badge variant="tomato">Hot</Badge>
              <Badge variant="sunny" tilt="left">Beta</Badge>
              <Badge variant="mint">Shipped</Badge>
              <Badge variant="paper" tilt="right">Draft</Badge>
            </CardContent>
          </Card>

            <SheetMore />
            <SheetOverlays />
          </SheetGrid>
        </section>

        <section aria-labelledby="closing" className="flex flex-col gap-6 pb-12 sm:pb-14">
          <ul className="m-0 grid list-none gap-4 p-0 md:grid-cols-3">
            {promises.map((item, i) => (
              <li key={item.title} className="flex">
                <BlurIn order={i} className="flex flex-1">
                  <Card tilt={item.tilt} interactive className="flex-1">
                    <CardHeader>
                      <CardTitle>{item.title}</CardTitle>
                      <CardDescription>{item.body}</CardDescription>
                    </CardHeader>
                    <CardFooter className="mt-auto">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={item.href} prefetch={false}>
                          {item.cta} <span aria-hidden="true">→</span>
                        </Link>
                      </Button>
                    </CardFooter>
                  </Card>
                </BlurIn>
              </li>
            ))}
          </ul>

          <div className="relative isolate overflow-hidden rounded-[28px] border-2 border-edge bg-primary p-2 [--spark-mint:#a8ecd9] [--spark-pink:#ffa8c5] [--spark-sun:#ffd95a] dark:[--spark-mint:#1f6f6c] dark:[--spark-pink:#9c2f4f] dark:[--spark-sun:#2b3a00] text-on-primary shadow-sticker sm:p-4">
            <div className="relative grid items-center gap-8 rounded-[20px] border-2 border-dashed border-on-primary/30 px-3 pt-10 pb-14 sm:px-10 [&>*]:min-w-0 sm:py-10 lg:grid-cols-[1.5fr_1fr] lg:gap-10 lg:px-14">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute end-5 top-5 hidden rotate-[10deg] rounded-full border-2 border-edge bg-accent px-3.5 py-1.5 font-display text-sm font-bold text-on-accent shadow-sticker select-none sm:block"
              >
                yay!
              </span>
              <Sparkle className="bottom-5 start-5 size-9 -rotate-12 text-(--spark-sun) [--i:0]" />
              <Sparkle className="start-6 top-6 size-5 rotate-12 text-(--spark-pink) [--i:2]" />
              <Sparkle className="bottom-6 end-7 size-6 text-(--spark-mint) [--i:1]" />
              <Sparkle className="hidden size-7 rotate-6 text-(--spark-sun) lg:block lg:end-[34%] lg:top-9 [--i:3]" />
              <Sparkle className="hidden size-4 text-(--spark-pink) lg:block lg:bottom-12 lg:end-[40%] [--i:4]" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-14 start-16 hidden size-3 rounded-full bg-(--spark-mint) sm:block" />
              <span aria-hidden="true" className="pointer-events-none absolute end-24 top-7 hidden size-4 rounded-full border-2 border-dashed border-(--spark-sun) sm:block" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-16 end-5 hidden size-2.5 rounded-full sm:block bg-(--spark-pink)" />

              <div className="flex flex-col items-center gap-5 text-center lg:items-start lg:text-start">
                <h2 id="closing" className="m-0 max-w-[10.5em] font-display text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-balance sm:text-6xl">
                  Ready to make someone say yay?
                </h2>
                <p className="m-0 max-w-[27.5em] text-base opacity-85 text-pretty sm:text-lg">
                  Add the kit, or start from a whole template and change what you like. It&apos;s free and MIT licensed.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
                  <Button size="lg" variant="paper" asChild>
                    <Link href="/primitives">Browse components <span aria-hidden="true">→</span></Link>
                  </Button>
                  <Link
                    href="/templates"
                    prefetch={false}
                    className="rounded-[8px] px-2 py-1 font-display font-bold underline decoration-on-primary/40 decoration-2 underline-offset-4 outline-none transition-[text-decoration-color] hover:decoration-on-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-on-primary"
                  >
                    or start from a template
                  </Link>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3 lg:items-stretch">
                <p className="m-0 font-mono text-xs font-bold uppercase tracking-[0.2em] opacity-95">Install</p>
                <InstallCommand tone="primary" className="w-full max-w-[24rem] lg:max-w-none" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-[calc(100%-2.5rem)] max-w-[calc(80rem-4rem)] flex-col gap-8 border-t-2 border-dashed border-line py-9 text-sm text-fg-muted sm:w-[calc(100%-4rem)] lg:flex-row lg:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-display text-base font-bold text-fg">Say yay. ✦</span>
          <span>Free and open source · MIT licensed</span>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4 sm:gap-x-10 xl:gap-x-16">
          {footerGroups.map(({ label, links }) => (
            <div key={label} className="flex flex-col gap-3">
              <h2 id={`footer-${label}`} className="m-0 font-display text-sm font-bold text-fg-muted">{label}</h2>
              <ul aria-labelledby={`footer-${label}`} className="m-0 flex list-none flex-col gap-2 p-0">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} prefetch={false} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})} className="rounded-[6px] font-semibold text-fg underline decoration-transparent decoration-2 underline-offset-4 outline-none transition-[text-decoration-color] hover:decoration-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
                      {l.label}
                      {l.version ? <span className="ms-1.5 inline-block text-xs font-medium tabular-nums text-fg-muted">{l.version}</span> : null}
                      {l.href.startsWith("http") ? <span className="sr-only"> (opens in a new tab)</span> : null}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </footer>
    </div>
  );
};

export default Home;

const ChipRow = ({ items, className }: { items: string[]; className?: string }) => (
  <ul aria-hidden="true" className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
    {items.map((t) => (
      <li key={t} className={`rounded-pill border px-2.5 py-0.5 text-xs font-semibold ${className ?? "border-line"}`}>
        {t}
      </li>
    ))}
  </ul>
);

const AlbumPreview = () => (
  <div aria-hidden="true" inert className="mt-3 flex flex-wrap items-center gap-3">
    <Button size="sm" tabIndex={-1}>Save</Button>
    <Button size="sm" variant="sunny" tabIndex={-1}>Sunny</Button>
    <Badge variant="mint">Shipped</Badge>
    <Badge variant="paper" tilt="left">Draft</Badge>
    <span className="flex h-6 w-11 items-center rounded-full bg-success p-0.5">
      <span className="ms-auto size-5 rounded-full bg-surface shadow-sm" />
    </span>
    <span className="flex items-end gap-1">
      {[10, 18, 13, 22, 16].map((h, i) => (
        <span key={i} className="w-2 rounded-t-[3px] bg-primary" style={{ height: h }} />
      ))}
    </span>
  </div>
);

const SwatchRow = () => (
  <ul aria-hidden="true" className="m-0 mt-2 flex list-none p-0">
    {Object.entries(presets).map(([id, { light }]) => (
      <li
        key={id}
        className="-ms-1.5 size-7 rounded-full border-2 border-on-accent/60 first:ms-0"
        style={{ background: `linear-gradient(135deg, ${light.primary} 50%, ${light.accent} 50%)` }}
      />
    ))}
  </ul>
);

const Sparkle = ({ className }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={`home-twinkle pointer-events-none absolute ${className ?? ""}`} fill="currentColor">
    <path d="M12 0c.9 6.4 2.9 9.6 12 12-9.1 2.4-11.1 5.6-12 12-.9-6.4-2.9-9.6-12-12 9.1-2.4 11.1-5.6 12-12Z" />
  </svg>
);

const Star = ({ className }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className ?? ""}`} fill="currentColor">
    <path d="M12 0c.9 6.4 2.9 9.6 12 12-9.1 2.4-11.1 5.6-12 12-.9-6.4-2.9-9.6-12-12 9.1-2.4 11.1-5.6 12-12Z" />
  </svg>
);
