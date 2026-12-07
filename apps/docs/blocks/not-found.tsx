"use client";

import { Button, EyeTracker, Stamp } from "@yaykit/ui";

export default function NotFoundBlock() {
  return (
    <section aria-labelledby="nf-title" className="flex w-full flex-col items-center gap-5 py-10 text-center">
      <div className="relative">
        <EyeTracker size={150} />
        <Stamp tone="rejected" className="absolute -right-10 -top-2 rotate-12">404</Stamp>
      </div>
      <h1 id="nf-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">This sticker fell off.</h1>
      <p className="m-0 max-w-md text-fg-muted">The page you're after moved or never existed. Let's get you somewhere useful.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg">Back home</Button>
        <Button size="lg" variant="paper">Search the site</Button>
      </div>
    </section>
  );
}
