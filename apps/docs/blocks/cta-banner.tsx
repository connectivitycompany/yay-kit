"use client";

import { Button, Halftone } from "@yaykit/ui";

export default function CtaBannerBlock() {
  return (
    <section aria-labelledby="cb-title" className="relative w-full overflow-hidden rounded-card border-[5px] border-edge bg-accent px-6 py-14 text-center text-on-accent shadow-sticker-lift">
      <Halftone className="absolute inset-0 text-ink/15" dot={2} gap={16} fade="linear-gradient(to right, #000, transparent 70%)" />
      <div className="relative flex flex-col items-center gap-5">
        <h2 id="cb-title" className="m-0 font-display text-[clamp(2rem,5vw,3.5rem)] font-extrabold tracking-[-0.04em]">Your first 10 stickers are free.</h2>
        <div className="flex flex-wrap justify-center gap-3">
          <Button size="lg">Claim them</Button>
          <Button size="lg" variant="paper">Talk to us</Button>
        </div>
      </div>
    </section>
  );
}
