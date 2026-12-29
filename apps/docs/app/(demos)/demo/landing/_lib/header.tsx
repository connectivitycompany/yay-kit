"use client";

import { useState } from "react";
import { Button, Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@yaykit/ui";
import { brand, nav } from "./content";

export const Header = () => {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b-2 border-dashed border-line bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <a href="#top" className="flex items-center gap-2 font-display text-lg font-extrabold">
          <span aria-hidden="true" className="grid size-9 -rotate-6 place-items-center rounded-[10px] border-[3px] border-edge bg-primary text-sm text-on-primary shadow-sticker">
            {brand.short}
          </span>
          {brand.name}
        </a>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Button key={n.href} variant="ghost" size="sm" asChild>
              <a href={n.href}>{n.label}</a>
            </Button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="paper" size="sm" className="hidden sm:inline-flex">Sign in</Button>
          <Button size="sm">Start a pack</Button>
          <Drawer open={open} onOpenChange={setOpen}>
            <DrawerTrigger asChild>
              <Button variant="ghost" size="icon" className="size-9 md:hidden" aria-label="Open menu">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              </Button>
            </DrawerTrigger>
            <DrawerContent side="right" className="w-72 gap-2 p-5">
              <DrawerTitle>Menu</DrawerTitle>
              <DrawerDescription className="sr-only">Jump to a section</DrawerDescription>
              <nav aria-label="Mobile" className="mt-4 flex flex-col gap-1">
                {nav.map((n) => (
                  <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded-[10px] px-3 py-2 font-semibold hover:bg-fg/6 transition-colors">
                    {n.label}
                  </a>
                ))}
              </nav>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </header>
  );
};
