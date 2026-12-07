"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, Kbd, cn } from "@yaykit/ui";
import { search, suggestions, type SearchEntry } from "@/lib/search";

const kindTone: Record<SearchEntry["kind"], string> = {
  Component: "bg-accent text-on-accent",
  Block: "bg-success text-on-success",
  Template: "bg-primary text-on-primary",
  Page: "bg-surface text-fg border-2 border-line",
};

/**
 * Search everything on the site. Opens with ⌘K / Ctrl+K or "/", and from the header button.
 * `compact` shows just the icon, for pages that already have a filter box in the sidebar.
 */
export function SiteSearch({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // ⌘ on Apple devices, Ctrl elsewhere — decided after load so server and browser agree
  const [isMac, setIsMac] = useState(true);
  useEffect(() => {
    setIsMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent));
  }, []);
  const router = useRouter();
  const results = useMemo(() => search(query), [query]);

  // ⌘K / Ctrl+K anywhere; "/" when you're not typing in a field
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = useCallback(
    (href: string) => {
      setOpen(false);
      setQuery("");
      router.push(href);
    },
    [router],
  );

  const row = (e: SearchEntry) => (
    <CommandItem key={e.href} value={e.href} forceMount onSelect={() => go(e.href)} className="items-start gap-3 py-2.5">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-semibold">{e.title}</span>
        <span className="truncate text-xs opacity-75">{e.description}</span>
      </span>
      <span className={cn("mt-0.5 shrink-0 rounded-pill px-2 py-0.5 font-display text-[0.65rem] font-bold uppercase tracking-[0.08em]", kindTone[e.kind])}>
        {e.planned ? "Soon" : e.kind}
      </span>
    </CommandItem>
  );

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-keyshortcuts="Meta+K Control+K /"
          aria-label="Search components, blocks and templates"
          title={`Search everything (${isMac ? "⌘K" : "Ctrl K"})`}
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-sticker border-2 border-line bg-surface text-fg outline-none",
            "transition-colors hover:border-fg-muted/60 hover:bg-sunken",
            "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
          )}
        >
          <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
          </svg>
        </button>
      ) : (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-keyshortcuts="Meta+K Control+K /"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center gap-2 rounded-sticker border-2 border-line bg-surface text-sm text-fg-muted outline-none md:justify-start md:ps-2.5",
          "transition-colors hover:border-fg-muted/60 hover:text-fg",
          "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus",
          "md:w-56 md:pe-2",
        )}
      >
        <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
          <path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" />
        </svg>
        <span className="sr-only md:hidden">Search</span>
        <span className="hidden flex-1 text-start md:inline">Search…</span>
        <span className="sr-only"> components, blocks and templates</span>
        <Kbd size="sm" aria-hidden="true" className="hidden md:inline-flex">{isMac ? "⌘K" : "Ctrl K"}</Kbd>
      </button>
      )}

      <CommandDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setQuery("");
        }}
        title="Search YaYKit"
        description="Find a component, block, template or page."
        label="Search results"
        search={query}
        onSearchChange={setQuery}
        // ranking happens in lib/search — show exactly what it returns, in its order
        filter={() => true}
      >
        <CommandInput placeholder="Search components, blocks, templates…" />
        <CommandList className="max-h-[min(60dvh,26rem)]">
          {query.trim() ? (
            <>
              {results.length === 0 ? (
                <CommandEmpty>
                  Nothing for “{query.trim()}”. Try “modal”, “table” or “dashboard”.
                </CommandEmpty>
              ) : (
                <CommandGroup heading={`${results.length} ${results.length === 1 ? "result" : "results"}`}>{results.map(row)}</CommandGroup>
              )}
            </>
          ) : (
            <CommandGroup heading="Jump to">{suggestions.map(row)}</CommandGroup>
          )}
        </CommandList>
        <p className="m-0 flex items-center gap-3 border-t-2 border-dashed border-line px-4 py-2 text-xs text-fg-muted">
          <span><Kbd>↑</Kbd> <Kbd>↓</Kbd> move</span>
          <span><Kbd>Enter</Kbd> open</span>
          <span><Kbd>Esc</Kbd> close</span>
        </p>
      </CommandDialog>
    </>
  );
}
