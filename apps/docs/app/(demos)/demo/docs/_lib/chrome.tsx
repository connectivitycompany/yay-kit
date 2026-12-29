"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";
import {
  Badge,
  Button,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
  Kbd,
  cn,
  useCommandShortcut,
} from "@yaykit/ui";
import { BASE, product } from "./config";
import { pages, sectionsInOrder } from "./pages";

const href = (slug: string) => (slug ? `${BASE}/${slug}` : BASE);

const Nav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const pathname = usePathname();
  return (
    <nav aria-label="Docs" className="flex flex-col gap-6">
      {sectionsInOrder.map((s) => (
        <div key={s} className="flex flex-col gap-1">
          <p className="m-0 mb-1 px-3 font-display text-[0.72rem] font-bold uppercase tracking-[0.12em] text-fg-muted">{s}</p>
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {pages
              .filter((p) => p.section === s)
              .map((p) => {
                const active = pathname === href(p.slug);
                return (
                  <li key={p.slug}>
                    <Link
                      href={href(p.slug)}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block rounded-[10px] px-3 py-1.5 text-[0.95rem] font-semibold outline-none hover:bg-fg/5",
                        "focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-1 focus-visible:outline-focus",
                        active && "-rotate-[0.8deg] bg-accent font-bold text-on-accent hover:bg-accent motion-reduce:rotate-0",
                      )}
                    >
                      {p.title}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

const Search = () => {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const toggle = useCallback(() => setOpen((o) => !o), []);
  useCommandShortcut(toggle);
  const go = (to: string) => {
    setOpen(false);
    router.push(to);
  };
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-10 w-full max-w-64 items-center gap-2 rounded-sticker border-2 border-line bg-surface ps-3 pe-1.5 text-sm text-fg-muted outline-none hover:border-fg-muted/60 focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus transition-colors"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4" /></svg>
        <span className="flex-1 text-start">Search docs…</span>
        <Kbd className="hidden sm:inline-flex">⌘K</Kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search docs" label="Search docs">
        <CommandInput placeholder="Search pages and headings…" />
        <CommandList>
          <CommandEmpty>Nothing found. Try “webhook”.</CommandEmpty>
          {pages.map((p) => (
            <CommandGroup key={p.slug} heading={p.title}>
              <CommandItem value={`page-${p.slug}`} keywords={[p.title, p.description]} onSelect={() => go(href(p.slug))}>
                {p.title}
              </CommandItem>
              {p.sections.map((s) => (
                <CommandItem key={s.id} value={`${p.slug}#${s.id}`} keywords={[s.title, p.title]} onSelect={() => go(`${href(p.slug)}#${s.id}`)}>
                  <span className="text-fg-muted">#</span> {s.title}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
};

export const DocsChrome = ({ children }: { children: ReactNode }) => {
  const [menu, setMenu] = useState(false);
  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <header className="sticky top-0 z-30 border-b-2 border-dashed border-line bg-canvas/90 backdrop-blur">
        <div className="mx-auto flex max-w-[88rem] items-center gap-4 px-5 py-3 sm:px-8">
          <Drawer open={menu} onOpenChange={setMenu}>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon" className="size-9 lg:hidden" aria-label="Open docs menu">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              </Button>
            </DrawerTrigger>
            <DrawerContent side="left" className="w-72 overflow-y-auto p-5">
              <DrawerTitle className="mb-4">{product.name}</DrawerTitle>
              <DrawerDescription className="sr-only">Docs navigation</DrawerDescription>
              <Nav onNavigate={() => setMenu(false)} />
            </DrawerContent>
          </Drawer>
          <Link href={BASE} className="flex items-center gap-2 font-display text-lg font-extrabold">
            <span aria-hidden="true" className="grid size-8 -rotate-6 place-items-center rounded-[9px] border-[3px] border-edge bg-success text-sm text-on-success shadow-sticker">H</span>
            {product.name}
          </Link>
          <Badge variant="paper" className="hidden sm:inline-flex">{product.version}</Badge>
          <div className="flex flex-1 justify-end">
            <Search />
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-[88rem] gap-10 px-5 sm:px-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside aria-label="Docs pages" className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto py-8 pe-2">
            <Nav />
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div>
    </div>
  );
};
