"use client";

import { useState } from "react";
import { Button, Drawer, DrawerContent, DrawerDescription, DrawerTitle, DrawerTrigger } from "@yaykit/ui";

const links = ["Packs", "Custom stickers", "Pricing", "Help"];

export default function NavMobileBlock() {
  const [open, setOpen] = useState(false);
  return (
    <header className="flex w-full max-w-sm items-center justify-between rounded-card border-2 border-line bg-surface px-4 py-2">
      <span className="font-display font-extrabold">Holo Studio</span>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button variant="paper" size="sm" aria-label="Open menu">Menu ☰</Button>
        </DrawerTrigger>
        <DrawerContent side="right" className="w-72 gap-2 p-5">
          <DrawerTitle>Menu</DrawerTitle>
          <DrawerDescription className="sr-only">Site navigation</DrawerDescription>
          <nav aria-label="Main" className="mt-4 flex flex-col gap-1">
            {links.map((l, i) => (
              <a key={l} href="#" onClick={() => setOpen(false)} className={`rounded-[12px] px-3 py-3 font-display text-lg font-extrabold hover:bg-fg/6 ${i === 0 ? "-rotate-1 bg-accent text-on-accent" : ""}`}>{l}</a>
            ))}
          </nav>
          <Button className="mt-auto" onClick={() => setOpen(false)}>Start a pack</Button>
        </DrawerContent>
      </Drawer>
    </header>
  );
}
