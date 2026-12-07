"use client";

import { Button } from "@yaykit/ui";

/* A floating pill header. In your app, wrap it in <FloatingNavbar> to pin it and auto-hide on scroll. */
export default function NavFloatingBlock() {
  return (
    <div className="flex w-full justify-center">
      <header className="flex w-full max-w-3xl items-center gap-2 rounded-pill border-[3px] border-edge bg-surface p-1.5 ps-4 shadow-sticker-lift">
        <span className="font-display font-extrabold">Holo Studio</span>
        <nav aria-label="Main" className="ms-auto flex items-center gap-1">
          {["Packs", "Custom", "Pricing"].map((l) => <Button key={l} variant="ghost" size="sm" className="hidden sm:inline-flex">{l}</Button>)}
          <Button size="sm">Start</Button>
        </nav>
      </header>
    </div>
  );
}
