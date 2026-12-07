"use client";

import { Button, StickerBomb, WordSwap } from "@yaykit/ui";

const stickers = [
  ["yay!", "bg-primary text-on-primary"],
  ["★", "bg-accent text-on-accent"],
  ["holo", "bg-sky text-ink"],
  ["♥", "bg-berry text-[#fff]"],
  ["new", "bg-success text-on-success"],
  ["wow", "bg-accent text-on-accent"],
  ["☺", "bg-primary text-on-primary"],
  ["cut", "bg-surface text-fg"],
].map(([t, c], i) => (
  <span key={i} className={`grid size-24 place-items-center rounded-full border-[5px] border-[#fff] font-display text-xl font-extrabold shadow-sticker-lift sm:size-28 ${c}`}>
    {t}
  </span>
));

export default function MotionHeroBlock() {
  return (
    <StickerBomb className="w-full" stickers={stickers} length={2.4}>
      <h2 className="m-0 font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.92] tracking-[-0.05em] text-balance">
        Stickers that make you <WordSwap className="text-primary" words={["say yay", "smile", "ship"]} />
      </h2>
      <p className="mt-4 max-w-md text-lg text-fg-muted">Scroll down — they pile up, then peel away.</p>
      <Button size="lg" className="mt-6">Start a pack</Button>
    </StickerBomb>
  );
}
