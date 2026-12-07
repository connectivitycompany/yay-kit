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
import { InstallCommand } from "@/components/install-command";
import { SheetGrid } from "@/components/sheet-grid";
import { SiteHeader } from "@/components/site-header";
import { palettes2026 } from "@/lib/colors";
import { allBlocks } from "@/lib/blocks";
import { counts } from "@/lib/catalog";
import { allTemplates } from "@/lib/templates";
import { SheetMore } from "./sheet-more";
import { SheetOverlays } from "./sheet-overlays";

const stagger = (i: number) => ({ "--i": i }) as CSSProperties;

const stack = ["React 19", "Tailwind CSS 4", "TypeScript", "RTL ready", "WCAG AA"];
/** Where the kit runs. Next.js and Vite are both checked (the docs site, and a Vite build of the kit). */
const frameworks = ["Next.js", "Vite", "Any React 19 app"];
const capabilities = [
  { label: "Accessible", href: "/components/field" },
  { label: "Every language", href: "/components/locale-provider" },
  { label: "Dark mode", href: "/themes" },
  { label: "10 palettes", href: "/colors" },
  { label: "Charts", href: "/components/chart" },
  { label: "Forms", href: "/components/form-layout" },
  { label: "Motion", href: "/components/peel-reveal" },
  { label: "AI chat", href: "/components/prompt-input" },
  { label: "Calendars", href: "/components/calendar" },
  { label: "Payments UI", href: "/blocks/cart" },
  { label: "MCP server", href: "/mcp" },
  { label: "Copy & own", href: "/templates" },
];

const chipTilt = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
const chipInk = ["text-primary", "text-accent", "text-success"];

const promises = [
  { title: "Accessible", body: "Keyboard paths, visible focus and contrast checked on every component.", tilt: "left" as const, href: "/components/field", cta: "See it in Field" },
  { title: "Global", body: "Logical CSS and RTL support, so it works in every language.", tilt: "none" as const, href: "/components/direction-provider", cta: "See Direction Provider" },
  { title: "Yours", body: "Copy it in with the CLI and change anything. MIT licensed.", tilt: "right" as const, href: "/templates", cta: "Copy a template" },
];

const footerLinks = [
  { label: "Components", href: "/components" },
  { label: "Blocks", href: "/blocks" },
  { label: "Templates", href: "/templates" },
  { label: "Colors", href: "/colors" },
  { label: "Themes", href: "/themes" },
  { label: "MCP", href: "/mcp" },
];


function Count({ value, label }: { value: number | string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-4 py-2">
      <span className="font-display text-4xl font-semibold tracking-[-0.03em] tabular-nums sm:text-5xl">{value}</span>
      <span className="text-sm text-fg-muted">{label}</span>
    </div>
  );
}

export default function Home() {
  const palettes = 10;
  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 sm:px-8">
      {/* ── top bar ─────────────────────────────────────────── */}
      <div className="-mx-5 sm:-mx-8">
        <SiteHeader />
      </div>

      <main className="flex-1">
        {/* ── hero: centred, calm, one big line ─────────────────── */}
        <section aria-labelledby="hero-title" className="flex flex-col items-center gap-5 pb-12 pt-8 text-center sm:gap-7 sm:pb-16 sm:pt-24">
          <p className="home-rise m-0 font-mono text-xs font-bold uppercase tracking-[0.22em] text-primary" style={stagger(0)}>
            Open-source UI kit for React
          </p>
          <h1
            id="hero-title"
            className="m-0 max-w-[9.25em] font-display text-[clamp(3rem,9vw,6.75rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-balance"
          >
            Components that make you say <span className="home-slap inline-block text-accent">yay.</span>
          </h1>
          <ul aria-label="Built on" className="home-rise m-0 flex max-w-2xl list-none flex-wrap justify-center gap-1.5 p-0 sm:gap-2" style={stagger(2)}>
            {stack.map((t) => (
              <li key={t} className="rounded-pill border border-line bg-surface/70 px-2.5 py-0.5 text-xs font-medium text-fg sm:px-3 sm:py-1 sm:text-sm">
                {t}
              </li>
            ))}
          </ul>
          <p className="m-0 max-w-[35em] text-base leading-relaxed text-fg-muted text-pretty sm:text-lg">
            {counts.ready} components, {allBlocks.length} page blocks and {allTemplates.length} templates for{" "}
            <strong className="font-semibold text-fg">shops</strong>, <strong className="font-semibold text-fg">dashboards</strong>,{" "}
            <strong className="font-semibold text-fg">bookings</strong>, <strong className="font-semibold text-fg">AI apps</strong> and more.{" "}
            <span className="font-medium text-primary">Accessible by default, ready for every language, and yours to change.</span>
          </p>
          <div className="home-rise flex flex-wrap items-center justify-center gap-3" style={stagger(4)}>
            <Button size="lg" asChild>
              <Link href="/components">Browse components <span aria-hidden="true">→</span></Link>
            </Button>
            <Button size="lg" variant="paper" asChild>
              <Link href="/templates">Start from a template</Link>
            </Button>
          </div>
          <div className="home-rise" style={stagger(5)}>
            <InstallCommand />
          </div>
          <div className="home-rise flex flex-wrap items-center justify-center gap-2" style={stagger(6)}>
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-fg-muted">Runs in</span>
            <ul aria-label="Runs in" className="m-0 flex list-none flex-wrap justify-center gap-1.5 p-0">
              {frameworks.map((f, i) => (
                <li
                  key={f}
                  className={`inline-flex items-center gap-1.5 rounded-pill border-2 border-edge bg-surface px-3 py-1 font-display text-sm font-bold text-fg shadow-sticker ${chipTilt[i % chipTilt.length]}`}
                >
                  <Star className={`size-3 ${chipInk[i % chipInk.length]}`} />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── numbers ─────────────────────────────────────────── */}
        <section aria-label="What's in the kit" className="grid grid-cols-2 divide-line border-y border-line py-6 sm:grid-cols-4 sm:divide-x rtl:divide-x-reverse">
          <Count value={counts.ready} label="components" />
          <Count value={allBlocks.length} label="page blocks" />
          <Count value={allTemplates.length} label="templates" />
          <Count value={palettes} label="palettes" />
        </section>

        {/* ── capabilities: a strip of stickers drifting past (each one opens its page) ── */}
        <div className="mt-6 flex items-center gap-2 rounded-[22px] border-2 border-dashed border-line bg-sunken/60 py-1 ps-2 pe-2 sm:gap-3 sm:ps-3">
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
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-pill border-2 border-edge bg-surface px-3.5 py-1.5 font-display text-sm font-bold text-fg shadow-sticker outline-none transition-[translate,rotate,background-color] duration-200 ease-pop hover:-translate-y-0.5 hover:rotate-0 hover:bg-canvas focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus motion-reduce:transition-none ${chipTilt[i % chipTilt.length]}`}
              >
                <Star className={`size-3.5 ${chipInk[i % chipInk.length]}`} />
                {c.label}
              </Link>
            ))}
          </Marquee>
        </div>

        {/* ── what's inside ───────────────────────────────────── */}
        <section aria-labelledby="inside" className="flex flex-col gap-8 py-20">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="m-0 font-mono text-xs font-bold uppercase tracking-[0.22em] text-primary">What&apos;s inside</p>
            <h2 id="inside" className="m-0 font-display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Everything for a real product</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <BentoCard eyebrow="Components" title="The album" caption="Buttons to calendars, charts, invoices and seat maps — with docs and live examples." href="/components" colSpan={2}>
              <AlbumPreview />
            </BentoCard>
            <BentoCard tone="primary" eyebrow="Templates" title="Whole apps" caption="Shops, dashboards, booking, cinema, courses — copy one and make it yours." href="/templates">
              <ChipRow items={["Shop", "Dashboard", "Booking", "Cinema", "Courses"]} className="border-on-primary/35" />
            </BentoCard>
            <BentoCard eyebrow="Blocks" title="Page sections" caption="Heroes, pricing, FAQ, dashboards — paste in a section at a time." href="/blocks">
              <BlocksPreview />
            </BentoCard>
            <BentoCard tone="accent" eyebrow="Colors" title="Your brand, in one colour" caption="Pick one colour and get 117 accessible shades and a full light and dark theme." href="/colors">
              <SwatchRow />
            </BentoCard>
            <BentoCard tone="sunken" eyebrow="For AI assistants" title="MCP server" caption="Claude, Cursor and Codex can search the kit and use it correctly." href="/mcp">
              <p aria-hidden="true" className="m-0 mt-2 truncate rounded-[10px] border border-line bg-surface px-3 py-2 font-mono text-xs text-fg-muted">
                <span className="text-primary">›</span> find a date picker for bookings
              </p>
            </BentoCard>
          </div>
        </section>

        {/* ── the sticker sheet ─────────────────────────────────── */}
        <section id="sheet" aria-labelledby="sheet-title" className="scroll-mt-8 pb-16">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b-2 border-dashed border-line pb-6">
            <h2 id="sheet-title" className="font-display text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">
              A few of them, live
            </h2>
            <p className="max-w-[24em] text-fg-muted">
              Try them right here. The rest are in the <Link href="/components" className="font-semibold text-fg underline underline-offset-4">album</Link>.
            </p>
          </div>

          <SheetGrid total={10}>
          {/* buttons */}
          <Card className="gap-6">
            <CardHeader>
              <div className="flex items-center gap-3">
                <CardTitle>Button</CardTitle>
                <Badge variant="paper">5 variants</Badge>
              </div>
              <CardDescription>
                Lifts a little when you hover and presses down when you click. Motion turns off for
                anyone with reduced motion on.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-wrap items-center gap-4">
                <Button>Solid</Button>
                <Button variant="sunny" tilt="right">Sunny</Button>
                <Button variant="mint">Mint</Button>
                <Button variant="paper" tilt="right">Paper</Button>
                <Button variant="ghost">Ghost</Button>
              </div>
              <div className="flex flex-wrap items-center gap-4 rounded-[16px] bg-sunken p-4">
                <Button size="sm">Small</Button>
                <Button size="md" variant="sunny">Medium</Button>
                <Button size="lg" variant="mint" tilt="right">Large</Button>
                <Button disabled>Disabled</Button>
              </div>
            </CardContent>
          </Card>

          {/* badges */}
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

        {/* ── the promise, then one last nudge ─────────────────── */}
        <section aria-labelledby="closing" className="flex flex-col gap-10 pb-24">
          <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-3">
            {promises.map((item) => (
              <li key={item.title} className="flex">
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
              </li>
            ))}
          </ul>

          {/* the closing "sticker sheet": a dashed cut line inside the edge, two stickers resting fully inside it */}
          <div className="relative isolate overflow-hidden rounded-[28px] border-2 border-edge bg-primary p-2 [--spark-mint:#a8ecd9] [--spark-pink:#ffa8c5] [--spark-sun:#ffd95a] dark:[--spark-mint:#1f6f6c] dark:[--spark-pink:#9c2f4f] dark:[--spark-sun:#2b3a00] text-on-primary shadow-sticker sm:p-4">
            <div className="relative grid items-center gap-10 rounded-[20px] border-2 border-dashed border-on-primary/30 px-3 pt-12 pb-16 sm:px-10 [&>*]:min-w-0 sm:py-14 lg:grid-cols-[1.5fr_1fr] lg:gap-10 lg:px-14">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute end-5 top-5 hidden rotate-[10deg] rounded-full border-2 border-edge bg-accent px-3.5 py-1.5 font-display text-sm font-bold text-on-accent shadow-sticker select-none sm:block"
              >
                yay!
              </span>
              {/* confetti from the sheet: a few stars and dots in the palette's other colours, all inside the cut line */}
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
                    <Link href="/components">Browse components <span aria-hidden="true">→</span></Link>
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
                <p className="m-0 font-mono text-xs font-bold uppercase tracking-[0.2em] opacity-80">Install</p>
                <InstallCommand tone="primary" className="w-full max-w-[24rem] lg:max-w-none" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex flex-col gap-6 border-t-2 border-dashed border-line py-10 text-sm text-fg-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-display text-base font-bold text-fg">Say yay. ✦</span>
          <span>MIT licensed · for any React 19 app with Tailwind CSS 4</span>
        </div>
        <nav aria-label="Footer">
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} prefetch={false} className="rounded-[6px] font-semibold text-fg underline decoration-transparent decoration-2 underline-offset-4 outline-none transition-[text-decoration-color] hover:decoration-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </footer>
    </div>
  );
}

/* ── small, decorative previews for the "What's inside" tiles (the tile itself is the link) ── */

function ChipRow({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul aria-hidden="true" className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
      {items.map((t) => (
        <li key={t} className={`rounded-pill border px-2.5 py-0.5 text-xs font-semibold ${className ?? "border-line"}`}>
          {t}
        </li>
      ))}
    </ul>
  );
}

function AlbumPreview() {
  return (
    <div aria-hidden="true" inert className="mt-3 flex flex-wrap items-center gap-3">
      <Button size="sm" tabIndex={-1}>Save</Button>
      <Button size="sm" variant="sunny" tilt="right" tabIndex={-1}>Sunny</Button>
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
}

function BlocksPreview() {
  return (
    <div aria-hidden="true" className="mt-2 flex flex-col gap-1.5">
      <span className="h-5 rounded-[6px] bg-primary/80" />
      <span className="grid grid-cols-3 gap-1.5">
        <span className="h-7 rounded-[6px] bg-sunken" />
        <span className="h-7 rounded-[6px] bg-accent/70" />
        <span className="h-7 rounded-[6px] bg-sunken" />
      </span>
      <span className="h-3 w-2/3 rounded-[6px] bg-sunken" />
    </div>
  );
}

function SwatchRow() {
  return (
    <ul aria-hidden="true" className="m-0 mt-2 flex list-none p-0">
      {palettes2026.map((p) => (
        <li
          key={p.id}
          className="-ms-1.5 size-7 rounded-full border-2 border-on-accent/60 first:ms-0"
          style={{ background: `linear-gradient(135deg, ${p.light.primary} 50%, ${p.light.accent} 50%)` }}
        />
      ))}
    </ul>
  );
}

/** A four-point star sticker for decoration; it twinkles gently unless reduced motion is on. */
function Sparkle({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`home-twinkle pointer-events-none absolute ${className ?? ""}`} fill="currentColor">
      <path d="M12 0c.9 6.4 2.9 9.6 12 12-9.1 2.4-11.1 5.6-12 12-.9-6.4-2.9-9.6-12-12 9.1-2.4 11.1-5.6 12-12Z" />
    </svg>
  );
}

/** A small inline four-point star, coloured by its text colour. */
function Star({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 ${className ?? ""}`} fill="currentColor">
      <path d="M12 0c.9 6.4 2.9 9.6 12 12-9.1 2.4-11.1 5.6-12 12-.9-6.4-2.9-9.6-12-12 9.1-2.4 11.1-5.6 12-12Z" />
    </svg>
  );
}
