"use client";

import { useRef } from "react";
import { Button, useCalm, useScrollProgress } from "@yaykit/ui";

/* A call to action between two strips of printed tape. The tape slides as you scroll. */
const strips = [
  { words: ["Handle with joy", "This side up", "Open first"], look: "bg-accent text-on-accent -rotate-2", way: -1 },
  { words: ["Sticky contents", "Do not iron", "Contains stickers"], look: "bg-primary text-on-primary rotate-2", way: 1 },
];

const PackingTape = () => {
  const ref = useRef<HTMLElement>(null);
  const seen = useScrollProgress(ref);
  const calm = useCalm(ref);
  const tape = ({ words, look, way }: (typeof strips)[number]) => (
    <div aria-hidden="true" className={`-mx-6 py-3 shadow-sticker ${look}`}>
      <div className="flex w-max gap-8 ps-8" style={{ transform: `translateX(${way * ((calm ? 0.5 : seen) - (way > 0 ? 1 : 0)) * 420}px)` }}>
        {Array.from({ length: 5 }, () => words).flat().map((w, i) => (
          <span key={i} className="flex items-center gap-8 whitespace-nowrap font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
            {w}
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M12 0c.9 6.4 2.9 9.6 12 12-9.1 2.4-11.1 5.6-12 12-.9-6.4-2.9-9.6-12-12 9.1-2.4 11.1-5.6 12-12Z" /></svg>
          </span>
        ))}
      </div>
    </div>
  );
  return (
    <section ref={ref} className="flex flex-col gap-16 overflow-hidden bg-sunken py-16 text-fg sm:gap-20 lg:py-24">
      {tape(strips[0]!)}
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-7 px-5 text-center">
        <h2 className="m-0 font-display text-[clamp(2.5rem,7vw,5rem)] font-extrabold leading-[0.94] tracking-[-0.05em] text-balance">Your box is ready to go</h2>
        <p className="m-0 max-w-[40ch] text-lg text-fg-muted">Ten free samples, posted today. Keep them, stick them, or give them to a colleague you like.</p>
        <Button size="lg" asChild><a href="#samples">Send me the box</a></Button>
      </div>
      {tape(strips[1]!)}
    </section>
  );
};

export default PackingTape;
