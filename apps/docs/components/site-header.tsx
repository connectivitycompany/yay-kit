import Link from "next/link";
import { Button } from "@yaykit/ui";
import { ThemeToggle } from "@/app/theme-toggle";
import { SiteMenu } from "./site-menu";
import { SiteSearch } from "./site-search";
import { StickyBar } from "./sticky-bar";

const links = [
  { href: "/components", label: "Components" },
  { href: "/blocks", label: "Blocks" },
  { href: "/templates", label: "Templates" },
  { href: "/themes", label: "Themes" },
  { href: "/colors", label: "Colors" },
];

/**
 * `sticky` keeps a compact header pinned on long docs pages so search and the main links stay in reach.
 * The home page leaves it off: it's a landing page, and the header scrolls away with the hero.
 */
export function SiteHeader({
  wide = false,
  sticky = false,
  compactSearch = false,
}: {
  wide?: boolean;
  sticky?: boolean;
  /** Icon-only search, for pages whose sidebar has its own filter box. */
  compactSearch?: boolean;
}) {
  const header = (
    <header
      className={`mx-auto flex w-full items-center justify-between px-5 sm:px-8 ${sticky ? "py-3" : "py-5"} ${wide ? "max-w-[90rem]" : "max-w-6xl"}`}
    >
      <Link href="/" className="group flex items-center gap-2.5 rounded-sticker">
        <span className="grid size-10 -rotate-6 place-items-center rounded-[12px] border-[3px] border-edge bg-primary font-display text-lg font-extrabold text-on-primary shadow-sticker transition-[rotate] duration-200 ease-pop group-hover:rotate-6 motion-reduce:transition-none">
          Y
        </span>
        <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
          YaY<span className="text-primary">Kit</span>
        </span>
      </Link>
      <nav className="flex items-center gap-1 sm:gap-2" aria-label="Site">
        {links.map((l) => (
          <Button key={l.href} variant="ghost" size="sm" className="hidden lg:inline-flex" asChild>
            <Link href={l.href}>{l.label}</Link>
          </Button>
        ))}
        <Button variant="ghost" size="sm" className="hidden lg:inline-flex" asChild>
          <a href="https://github.com" rel="noreferrer">GitHub</a>
        </Button>
        <SiteSearch compact={compactSearch} />
        <ThemeToggle />
        <SiteMenu links={links} />
      </nav>
    </header>
  );
  if (!sticky) return header;
  return <StickyBar>{header}</StickyBar>;
}
