import Link from "next/link";
import { ThemeToggle } from "@/app/theme-toggle";
import { navGroups, primitivesLink } from "@/lib/nav";
import { REPO_URL } from "@/lib/site";
import { NavLink, NavMenu, NpmMenu, SiteMenu } from "./site-menu";
import { SiteSearch } from "./site-search";
import { StickyBar } from "./sticky-bar";

/** One header for every page, so nothing shifts when you move between them. */
export const SiteHeader = () => (
  <StickyBar>
    <header className="mx-auto flex h-16 w-full max-w-[90rem] items-center justify-between gap-6 px-5 sm:px-8">
      <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-sticker">
        <span className="grid size-10 -rotate-6 place-items-center rounded-[12px] border-[3px] border-edge bg-primary font-display text-lg font-extrabold text-on-primary shadow-sticker">
          Y
        </span>
        <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
          YaY<span className="text-primary">Kit</span>
        </span>
      </Link>
      <nav className="flex min-w-0 items-center gap-1 sm:gap-2" aria-label="Site">
        <NavLink {...primitivesLink} />
        {navGroups.map((group) => (
          <NavMenu key={group.label} {...group} />
        ))}
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="GitHub (opens in a new tab)"
          title="GitHub"
          className="hidden size-10 shrink-0 place-items-center rounded-sticker border-2 border-line bg-surface text-fg outline-none transition-colors hover:border-fg-muted/60 hover:bg-sunken focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus lg:ms-2 lg:grid"
        >
          <svg viewBox="0 0 16 16" className="size-[18px]" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
          </svg>
        </a>
        <NpmMenu />
        <SiteSearch compact />
        <ThemeToggle />
        <SiteMenu first={primitivesLink} groups={navGroups} />
      </nav>
    </header>
  </StickyBar>
);
