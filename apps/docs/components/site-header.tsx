import Link from "next/link";
import { Button } from "@yaykit/ui";
import { ThemeToggle } from "@/app/theme-toggle";
import { SiteMenu } from "./site-menu";
import { SiteSearch } from "./site-search";
import { StickyBar } from "./sticky-bar";
import { REPO_URL } from "@/lib/site";

const links = [
  { href: "/getting-started", label: "Get started" },
  { href: "/components", label: "Components" },
  { href: "/blocks", label: "Blocks" },
  { href: "/templates", label: "Templates" },
  { href: "/themes", label: "Themes" },
  { href: "/colors", label: "Colors" },
];

/** One header for every page, so nothing shifts when you move between them. */
export const SiteHeader = () => (
  <StickyBar>
    <header className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between gap-6 px-5 sm:px-8">
      <Link href="/" className="group flex shrink-0 items-center gap-2.5 rounded-sticker">
        <span className="grid size-10 -rotate-6 place-items-center rounded-[12px] border-[3px] border-edge bg-primary font-display text-lg font-extrabold text-on-primary shadow-sticker transition-[rotate] duration-200 ease-pop group-hover:rotate-6 motion-reduce:transition-none">
          Y
        </span>
        <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
          YaY<span className="text-primary">Kit</span>
        </span>
      </Link>
      <nav className="flex min-w-0 items-center gap-1 sm:gap-2 xl:gap-1" aria-label="Site">
        {links.map((l) => (
          <Button key={l.href} variant="ghost" size="sm" className="hidden xl:inline-flex" asChild>
            <Link href={l.href}>{l.label}</Link>
          </Button>
        ))}
        <Button variant="ghost" size="sm" className="hidden xl:inline-flex" asChild>
          <a href={REPO_URL} rel="noreferrer">GitHub</a>
        </Button>
        <SiteSearch compact />
        <ThemeToggle />
        <SiteMenu links={links} />
      </nav>
    </header>
  </StickyBar>
);
