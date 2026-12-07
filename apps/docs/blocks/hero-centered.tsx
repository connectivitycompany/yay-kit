"use client";

import { Button, LogoCloud, WordSwap } from "@yaykit/ui";

export default function HeroCenteredBlock() {
  return (
    <section aria-labelledby="hc-title" className="flex w-full flex-col items-center gap-8 py-10 text-center">
      <h2 id="hc-title" className="m-0 max-w-3xl font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
        Stickers for people who <WordSwap className="text-primary" words={["draw", "sell", "travel", "cook"]} />
      </h2>
      <p className="m-0 max-w-xl text-lg text-fg-muted">Upload anything. We print, cut and ship in three days.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg">Start a pack</Button>
        <Button size="lg" variant="paper">See prices</Button>
      </div>
      <LogoCloud className="w-full max-w-4xl" logos={["Paper Cat Café", "Holo Records", "Fern & Co", "Tiny Tomato", "Night Owl", "Sunny Skates"].map((name) => ({ name }))} />
    </section>
  );
}
