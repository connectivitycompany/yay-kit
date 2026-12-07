"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn, Input } from "@yaykit/ui";
import type { CatalogCategory } from "@/lib/catalog";

/**
 * The docs sidebar: a pinned filter box, then every category with its pages.
 * The filter and the "All" link stay put; the categories scroll under a soft fade, and the page you're on is scrolled into view.
 */
export function DocsSidebar({
  catalog,
  onNavigate,
  base = "/components",
  label = "Components",
  allLabel = "All components",
}: {
  catalog: CatalogCategory[];
  onNavigate?: () => void;
  /** URL prefix for item links, e.g. "/blocks". */
  base?: string;
  label?: string;
  allLabel?: string;
}) {
  const pathname = usePathname();
  const [query, setQuery] = React.useState("");
  const [scrolled, setScrolled] = React.useState(false);
  const rootRef = React.useRef<HTMLElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Fade the top edge of the list only once it has scrolled under the filter.
  React.useEffect(() => {
    const box = rootRef.current?.closest<HTMLElement>("[data-sidebar-scroll]");
    if (!box) return;
    const update = () => setScrolled(box.scrollTop > 2);
    update();
    box.addEventListener("scroll", update, { passive: true });
    return () => box.removeEventListener("scroll", update);
  }, []);

  // Bring the current page into view when it's below the fold (e.g. landing on /components/speed-dial).
  React.useEffect(() => {
    const root = rootRef.current;
    const box = root?.closest<HTMLElement>("[data-sidebar-scroll]");
    const current = root?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!box || !current) return;
    const b = box.getBoundingClientRect();
    const c = current.getBoundingClientRect();
    if (c.top < b.top + 72 || c.bottom > b.bottom) {
      box.scrollTop += c.top - b.top - b.height / 2 + c.height / 2;
    }
  }, [pathname]);

  const q = normalise(query);
  const visible = q
    ? catalog
        .map((cat) => (normalise(cat.title).includes(q) ? cat : { ...cat, items: cat.items.filter((i) => normalise(i.name).includes(q)) }))
        .filter((cat) => cat.items.length > 0)
    : catalog;
  const count = visible.reduce((n, cat) => n + cat.items.length, 0);
  const total = catalog.reduce((n, cat) => n + cat.items.length, 0);
  const noun = label.toLowerCase();

  function clear() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <nav ref={rootRef} aria-label={label} className="flex flex-col pb-10">
      {/* pinned filter */}
      <div
        data-scrolled={scrolled ? "" : undefined}
        className="group/filter sticky top-0 z-10 -mx-1 bg-(--sidebar-bg,var(--yay-color-canvas)) px-1 pt-2 pb-1"
      >
        <div className="relative">
          <Input
            ref={inputRef}
            type="search"
            aria-label={`Filter ${noun}`}
            placeholder={`Filter ${noun}…`}
            value={query}
            onChange={(ev) => setQuery(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === "Escape" && query) {
                ev.preventDefault();
                ev.stopPropagation();
                setQuery("");
              }
            }}
            className="h-10 ps-9 pe-9 text-sm [&::-webkit-search-cancel-button]:appearance-none"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-fg-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          >
            <path d="M3 6h18M6 12h12M10 18h4" />
          </svg>
          {query ? (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear filter"
              className="absolute end-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-fg-muted outline-none transition-colors hover:bg-fg/8 hover:text-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
            >
              <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          ) : null}
        </div>
        {!q ? (
          <div className="mt-3">
            <SideLink href={base} active={pathname === base} onNavigate={onNavigate} count={total}>
              {allLabel}
            </SideLink>
          </div>
        ) : null}
        <p role="status" className="sr-only">
          {q ? (count === 1 ? "1 match" : `${count} matches`) : ""}
        </p>
        {/* soft fade where the list slides under the filter */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-full h-9 bg-linear-to-b from-(--sidebar-bg,var(--yay-color-canvas)) to-transparent opacity-0 transition-opacity duration-200 group-data-scrolled/filter:opacity-100"
        />
      </div>

      <div className="flex flex-col gap-6 pt-5">
        {q && count === 0 ? (
          <div className="flex flex-col items-start gap-2 rounded-[14px] border-2 border-dashed border-line px-4 py-4 text-sm">
            <p className="m-0 text-fg-muted">
              Nothing called <span className="font-semibold text-fg">“{query.trim()}”</span>.
            </p>
            <button
              type="button"
              onClick={clear}
              className="rounded-[6px] font-semibold text-fg underline decoration-2 underline-offset-4 outline-none hover:decoration-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"
            >
              Show all {noun}
            </button>
          </div>
        ) : null}

        {visible.map((cat) => (
          <div key={cat.id} className="flex flex-col gap-1">
            <p className="mb-1 flex items-baseline justify-between gap-2 px-3 font-display text-[0.72rem] font-bold uppercase tracking-[0.12em] text-fg-muted">
              <span>{cat.title}</span>
              <span className="font-mono text-[0.68rem] font-semibold tracking-normal tabular-nums opacity-80">
                {cat.items.length}
              </span>
            </p>
            <ul className="flex flex-col gap-0.5">
              {cat.items.map((item) => {
                const href = `${base}/${item.slug}`;
                return (
                  <li key={item.slug}>
                    <SideLink href={href} active={pathname === href} planned={item.status === "planned"} onNavigate={onNavigate}>
                      <Highlight text={item.name} query={query} />
                    </SideLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  );
}

/** Lower-case and ignore hyphens, so "autofit" finds "Auto-fit Input" (spaces still count, so "tog" won't match "Bento Grid"). */
function normalise(text: string) {
  return text.toLowerCase().replace(/[-–—_]+/g, "").replace(/\s+/g, " ").trim();
}

/** Marks the part of a name that matches what you typed. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-[4px] bg-primary/18 px-0.5 text-inherit [box-decoration-break:clone] group-aria-[current=page]/link:bg-on-accent/25">
        {text.slice(at, at + q.length)}
      </mark>
      {text.slice(at + q.length)}
    </>
  );
}

function SideLink({
  href,
  active,
  planned,
  count,
  children,
  onNavigate,
}: {
  href: string;
  active: boolean;
  planned?: boolean;
  count?: number;
  children: React.ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "group/link flex items-center justify-between gap-2 rounded-[10px] px-3 py-1.5 text-[0.95rem] outline-none",
        "transition-[background-color,color,rotate,translate] duration-150 ease-settle",
        "hover:translate-x-0.5 hover:bg-fg/5 rtl:hover:-translate-x-0.5 motion-reduce:hover:translate-x-0",
        planned ? "text-fg-muted" : "font-semibold text-fg",
        active && "-rotate-[0.8deg] bg-accent font-bold text-on-accent shadow-sticker hover:translate-x-0 hover:bg-accent motion-reduce:rotate-0",
        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
      )}
    >
      <span className="truncate">{children}</span>
      {count !== undefined ? (
        <span className={cn("font-mono text-xs tabular-nums", active ? "opacity-80" : "text-fg-muted")}>{count}</span>
      ) : planned ? (
        <span aria-label="coming soon" className="size-2.5 shrink-0 rounded-full border-2 border-dashed border-current opacity-60" />
      ) : null}
    </Link>
  );
}
