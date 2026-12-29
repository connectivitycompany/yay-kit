"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* Awards and press, on a shelf. Pick one up to read the plate. Swap in your own. */
const gold = "#e2ab35", dark = "#a87412";
const prizes = [
  { name: "Best Small Shop", by: "Turku Trade Fair", year: 2024, text: "The judges liked the queue, which had chairs.", art: <><path d="M34 20h52v28c0 20-12 30-26 30S34 68 34 48z" fill={gold} /><path d="M34 28H18c0 20 6 28 20 30M86 28h16c0 20-6 28-20 30" fill="none" stroke={dark} strokeWidth="6" /><path d="M54 78h12v20H54z" fill={dark} /></> },
  { name: "Golden Spoon", by: "The Lunch Paper", year: 2025, text: "For a soup we no longer make. Please stop asking.", art: <><ellipse cx="60" cy="32" rx="19" ry="25" fill={gold} /><ellipse cx="55" cy="28" rx="8" ry="13" fill="#f6d481" /><path d="M56 56h8v42h-8z" fill={dark} /></> },
  { name: "Kindest Refund", by: "Voted by customers", year: 2025, text: "4,120 votes. Second place got nine.", art: <><path d="M60 88C20 62 22 24 44 24c9 0 14 7 16 12 2-5 7-12 16-12 22 0 24 38-16 64z" fill={gold} /><path d="M54 84h12v14H54z" fill={dark} /></> },
  { name: "Third Place, Relay", by: "Office Olympics", year: 2026, text: "There were three teams. We're still proud.", art: <><path d="M44 8h32L66 44H54z" fill="#c4513a" /><circle cx="60" cy="66" r="25" fill="#b9753f" /><circle cx="60" cy="66" r="18" fill="#d79a62" /><text x="60" y="75" textAnchor="middle" fontSize="25" fontWeight="800" fill="#5e3514" fontFamily="var(--font-display)">3</text></> },
];

const TrophyShelf = () => {
  const [at, setAt] = useState(0);
  const p = prizes[at]!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto max-w-5xl">
        <h2 className="m-0 max-w-[15ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">We don&apos;t like to talk about it</h2>
        <div role="group" aria-label="Awards" className="mt-14 grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-4">
          {prizes.map((x, i) => (
            <div key={x.name} className="flex flex-col">
              <button type="button" aria-pressed={at === i} aria-label={`${x.name}, ${x.year}`} onClick={() => setAt(i)} className="relative cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-focus">
                {at === i ? <span aria-hidden="true" className="absolute inset-x-0 -top-6 bottom-0 bg-[radial-gradient(ellipse_at_50%_60%,rgb(255_205_90/0.45),transparent_68%)]" /> : null}
                <svg aria-hidden="true" viewBox="0 0 120 128" className={cn("relative mx-auto block h-40 origin-bottom transition-[scale] duration-300 ease-pop motion-reduce:transition-none sm:h-48", at === i ? "scale-108" : "scale-92")}>{x.art}<path d="M34 98h52l6 30H28z" fill="#2b2623" /><path d="M44 108h32v11H44z" fill={gold} /></svg>
              </button>
              <span aria-hidden="true" className="-mx-1.5 h-4 bg-[#9a6d47] shadow-[inset_0_3px_0_#b98a5f,0_9px_12px_-6px_rgb(0_0_0/0.45)]" />
            </div>
          ))}
        </div>
        <div aria-live="polite" className="mt-12 min-h-32 max-w-xl">
          <h3 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{p.name}</h3>
          <p className="m-0 mt-1 text-lg text-fg-muted">{p.by}, {p.year}</p>
          <p className="m-0 mt-3 text-xl">{p.text}</p>
        </div>
      </div>
    </section>
  );
};

export default TrophyShelf;
