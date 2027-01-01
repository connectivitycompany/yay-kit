"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { npmPackages, REPO_URL } from "@/lib/site";
import type { NavGroup, NavItem } from "@/lib/nav";
import { Button, cn, DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@yaykit/ui";
import { NavPicture } from "./nav-picture";

type PlainLink = { href: string; label: string };
type SourceLink = PlainLink & { version?: string };
const sources: SourceLink[] = [{ href: REPO_URL, label: "GitHub" }, ...npmPackages];

const isUnder = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

/** A short stroke under the area you are in. */
const hereMark =
  "relative after:absolute after:inset-x-3 after:bottom-0.5 after:h-[3px] after:rounded-full after:bg-primary after:opacity-0 aria-[current]:after:opacity-100";

export const NavLink = ({ href, label }: PlainLink) => {
  const here = isUnder(usePathname(), href);
  return (
    <Button variant="ghost" size="sm" className={cn(hereMark, "hidden lg:inline-flex")} asChild>
      <Link href={href} aria-current={here ? "page" : undefined}>{label}</Link>
    </Button>
  );
};

type Spot = { x: number; y: number; width: number; height: number; shown: boolean; glide: boolean };

/** One header menu. Wide groups open as named columns. One highlight glides between the links. */
export const NavMenu = ({ label, items, parts }: NavGroup) => {
  const path = usePathname();
  const [spot, setSpot] = useState<Spot>({ x: 0, y: 0, width: 0, height: 0, shown: false, glide: false });
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hide = () => setSpot((s) => ({ ...s, shown: false }));

  // The menu focuses the link under the pointer, and itself when the pointer leaves that link.
  // Between two links both happen, so the highlight waits a moment before it fades.
  const follow = (e: FocusEvent<HTMLElement>) => {
    const link = (e.target as HTMLElement).closest<HTMLElement>("[role=menuitem]");
    clearTimeout(leaving.current);
    if (!link) {
      leaving.current = setTimeout(hide, 120);
      return;
    }
    setSpot((s) => ({ x: link.offsetLeft, y: link.offsetTop, width: link.offsetWidth, height: link.offsetHeight, shown: true, glide: s.shown }));
  };

  // Left and right go to the link beside this one.
  const across = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const columns = [...e.currentTarget.querySelectorAll("[role=group]")].map((g) => [...g.querySelectorAll<HTMLElement>("[role=menuitem]")]);
    const at = columns.findIndex((c) => c.includes(document.activeElement as HTMLElement));
    if (at < 0) return;
    const forward = (e.key === "ArrowRight") === (getComputedStyle(e.currentTarget).direction !== "rtl");
    const next = columns[at + (forward ? 1 : -1)];
    next?.[Math.min(columns[at]!.indexOf(document.activeElement as HTMLElement), next.length - 1)]?.focus();
  };

  const row = ({ href, label: name, body, picture, count }: NavItem) => (
    <DropdownMenuItem key={href} className="group/item relative items-center gap-3 p-2.5 data-highlighted:bg-transparent [&_svg]:size-5" asChild>
      <Link href={href} aria-current={isUnder(path, href) ? "page" : undefined}>
        <span className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-fg/6 text-primary transition-[background-color] duration-300 group-data-highlighted/item:bg-primary/15">
          <NavPicture name={picture} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-baseline gap-2 whitespace-nowrap font-display font-bold transition-colors duration-300 group-data-highlighted/item:text-[color-mix(in_oklab,var(--yay-color-primary)_84%,var(--yay-color-fg))]">
            {name}
            {count ? <span className="text-xs font-semibold tabular-nums text-fg-muted">{count}</span> : null}
          </span>
          <span className="text-[0.82rem] leading-snug text-fg-muted">{body}</span>
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="me-1 size-4! shrink-0 text-primary opacity-0 transition-opacity duration-300 group-data-highlighted/item:opacity-100 rtl:-scale-x-100"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </Link>
    </DropdownMenuItem>
  );

  return (
    <DropdownMenu modal={false} onOpenChange={hide}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-current={items.some(({ href }) => isUnder(path, href)) ? "true" : undefined}
          className={cn(hereMark, "group hidden data-[state=open]:bg-fg/6 lg:inline-flex")}
        >
          {label}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-[rotate] duration-300 group-data-[state=open]:rotate-180 motion-reduce:transition-none"><path d="M6 9l6 6 6-6" /></svg>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="center"
        onFocus={follow}
        onKeyDown={across}
        className={cn("p-2", parts ? "grid w-[min(42rem,calc(100vw-2rem))] grid-cols-2 gap-x-2" : "w-80")}
      >
        <span
          aria-hidden="true"
          data-slot="nav-spot"
          className={cn("pointer-events-none absolute left-0 top-0 rounded-[12px] bg-primary/7 motion-reduce:transition-none", spot.glide ? "transition-[translate,width,height,opacity] duration-300 ease-settle" : "transition-opacity duration-300")}
          style={{ translate: `${spot.x}px ${spot.y}px`, width: spot.width, height: spot.height, opacity: spot.shown ? 1 : 0 }}
        />
        {parts
          ? parts.map((part, i) => {
              const from = parts.slice(0, i).reduce((n, p) => n + p.size, 0);
              return (
                <DropdownMenuGroup key={part.label} aria-label={part.label}>
                  <DropdownMenuLabel className="px-2.5">{part.label}</DropdownMenuLabel>
                  {items.slice(from, from + part.size).map(row)}
                </DropdownMenuGroup>
              );
            })
          : items.map(row)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** The npm packages, beside the GitHub button. */
export const NpmMenu = () => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <button
        type="button"
        aria-label="npm packages"
        title="npm"
        className="hidden size-10 shrink-0 place-items-center rounded-sticker border-2 border-line bg-surface text-fg outline-none transition-colors hover:border-fg-muted/60 hover:bg-sunken focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus data-[state=open]:border-fg data-[state=open]:bg-sunken lg:grid"
      >
        <svg viewBox="0 0 16 16" className="size-[17px]" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d="M0 0h16v16H0zM3 3v10h5V5.5h2.5V13H13V3z" /></svg>
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-64">
      <DropdownMenuLabel>On npm</DropdownMenuLabel>
      {npmPackages.map(({ href, label, body, version }) => (
        <DropdownMenuItem key={href} asChild>
          <a href={href} target="_blank" rel="noreferrer">
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="flex items-baseline justify-between gap-3"><span className="font-bold">{label}</span> <span className="text-xs font-semibold tabular-nums text-fg-muted">{version}</span><span className="sr-only"> (opens in a new tab)</span></span>
              <span className="text-[0.82rem] leading-snug text-fg-muted">{body}</span>
            </span>
          </a>
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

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
            "grid size-10 shrink-0 place-items-center rounded-sticker border-2 border-line bg-surface text-fg outline-none lg:hidden",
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
        <DropdownMenuGroup aria-label="Source" className="grid grid-cols-2">
          <DropdownMenuLabel className="col-span-2">Source</DropdownMenuLabel>
          {sources.map(({ href, label, version }) => (
            <DropdownMenuItem key={href} asChild>
              <a href={href} target="_blank" rel="noreferrer" className="flex-col items-start justify-center gap-0 leading-snug">{label}{version ? <span className="text-xs leading-snug font-medium tabular-nums text-fg-muted">{version}</span> : null}<span className="sr-only"> (opens in a new tab)</span></a>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
