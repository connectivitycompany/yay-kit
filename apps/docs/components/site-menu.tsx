"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { REPO_URL } from "@/lib/site";
import type { NavGroup } from "@/lib/nav";
import { Button, cn, DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@yaykit/ui";
import { NavPicture } from "./nav-picture";

type PlainLink = { href: string; label: string };

const isUnder = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** A short stroke under the area you are in. */
const hereMark =
  "relative after:absolute after:inset-x-3 after:bottom-0.5 after:h-[3px] after:rounded-full after:bg-primary after:opacity-0 aria-[current]:after:opacity-100";

export const NavLink = ({ href, label }: PlainLink) => {
  const here = isUnder(usePathname(), href);
  return (
    <Button variant="ghost" size="sm" className={cn(hereMark, "hidden md:inline-flex")} asChild>
      <Link href={href} aria-current={here ? "page" : undefined}>{label}</Link>
    </Button>
  );
};

/** One header menu. Long groups open as a two-column panel, read down each column. */
export const NavMenu = ({ label, items }: NavGroup) => {
  const path = usePathname();
  const wide = items.length > 3;
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-current={items.some(({ href }) => isUnder(path, href)) ? "true" : undefined}
          className={cn(hereMark, "group hidden data-[state=open]:bg-fg/6 md:inline-flex")}
        >
          {label}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-[rotate] duration-200 group-data-[state=open]:rotate-180 motion-reduce:transition-none"><path d="M6 9l6 6 6-6" /></svg>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        className={cn("p-2", wide ? "grid w-[min(38rem,calc(100vw-2rem))] grid-flow-col grid-cols-2 grid-rows-3" : "w-80")}
      >
        {items.map(({ href, label: name, body, picture, count }) => (
          <DropdownMenuItem key={href} className="group/item items-center gap-3 p-2.5 [&_svg]:size-5" asChild>
            <Link href={href} aria-current={isUnder(path, href) ? "page" : undefined}>
              <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-fg/6 text-primary">
                <NavPicture name={picture} />
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="flex items-baseline gap-2 font-display font-bold">
                  {name}
                  {count ? <span className="text-xs font-semibold tabular-nums text-fg-muted">{count}</span> : null}
                </span>
                <span className="text-[0.82rem] leading-snug text-fg-muted">{body}</span>
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** The same links in one menu on small screens. */
export const SiteMenu = ({ first, groups }: { first: PlainLink; groups: { label: string; items: PlainLink[] }[] }) => {
  const path = usePathname();
  const row = ({ href, label }: PlainLink) => (
    <DropdownMenuItem key={href} className="aria-[current]:font-bold aria-[current]:text-primary" asChild>
      <Link href={href} aria-current={isUnder(path, href) ? "page" : undefined}>{label}</Link>
    </DropdownMenuItem>
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Menu"
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-sticker border-2 border-line bg-surface text-fg outline-none md:hidden",
            "transition-colors hover:border-fg-muted/60 hover:bg-sunken data-[state=open]:border-fg data-[state=open]:bg-sunken",
            "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
          )}
        >
          <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(21rem,calc(100vw-1.5rem))]">
        {row(first)}
        {groups.map(({ label, items }) => (
          <Fragment key={label}>
            <DropdownMenuSeparator />
            <DropdownMenuGroup aria-label={label} className="grid grid-cols-2">
              <DropdownMenuLabel className="col-span-2">{label}</DropdownMenuLabel>
              {items.map(row)}
            </DropdownMenuGroup>
          </Fragment>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <a href={REPO_URL} target="_blank" rel="noreferrer">GitHub<span className="sr-only"> (opens in a new tab)</span></a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
