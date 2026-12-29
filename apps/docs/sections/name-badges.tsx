"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* The team on lanyards. Turn a badge over for what the job title leaves out. */
const team = [
  { name: "Mika Laine", job: "Runs the workshop", ask: "Ask about glue, or about sailing. Not both, they'll combine them.", tone: "bg-primary text-on-primary", drop: "h-10", skin: ["#eebf9d", "#dca57c"], hair: "M26 40c0-20 12-28 25-28s25 8 25 28c-8-10-14-13-25-13s-17 3-25 13Z" },
  { name: "Adaeze Obi", job: "Answers the phone", ask: "Knows every customer's dog by name. Has a list.", tone: "bg-accent text-on-accent", drop: "h-20", skin: ["#8a5638", "#74452c"], hair: "M20 46c-4-24 12-36 31-36s35 12 31 36c-3 6-8 6-9 0-1-13-9-19-22-19s-21 6-22 19c-1 6-6 6-9 0Z" },
  { name: "Tomás Reyes", job: "Draws the plans", ask: "Can fold a map back the right way. We've seen it.", tone: "bg-success text-on-success", drop: "h-6", skin: ["#c98f66", "#b27a52"], hair: "M25 38c2-18 13-25 26-25 15 0 25 9 25 25-6-7-9-12-20-12-14 0-22 3-31 12Z" },
  { name: "Yuki Hara", job: "Keeps the books", ask: "Has never lost a receipt. Has lost four umbrellas.", tone: "bg-fg text-canvas", drop: "h-14", skin: ["#f0c9a4", "#dfb088"], hair: "M22 62c-4-32 6-51 29-51s33 19 29 51h-8c2-18 0-30-6-34-10 4-28 4-32 0-5 5-6 16-4 34Z" },
];

const NameBadges = () => {
  const [turned, setTurned] = useState<string | null>(null);
  return (
    <section className="overflow-hidden bg-canvas pb-20 text-fg lg:pb-28">
      <ul className="m-0 flex list-none snap-x gap-6 overflow-x-auto px-5 pb-10 sm:justify-center sm:px-12 lg:gap-9">
        {team.map((p) => {
          const back = turned === p.name;
          return (
            <li key={p.name} className="flex w-56 shrink-0 snap-center flex-col items-center">
              <span aria-hidden="true" className={cn("w-5", p.tone, p.drop)} />
              <span aria-hidden="true" className="-mb-3 h-6 w-9 rounded-[8px] border-4 border-fg-muted" />
              <button type="button" aria-expanded={back} aria-label={`${p.name}, ${p.job}`} onClick={() => setTurned(back ? null : p.name)} className="group relative h-72 w-56 rounded-[22px] outline-none [perspective:900px] focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus">
                <span className={cn("absolute inset-0 transition-transform duration-600 ease-settle [transform-style:preserve-3d] motion-reduce:transition-none", back && "[transform:rotateY(180deg)]")}>
                  <span className="absolute inset-0 flex flex-col overflow-hidden rounded-[22px] border-(length:--yay-edge-width) border-edge bg-surface text-start shadow-sticker [backface-visibility:hidden]">
                    <span className={cn("grid flex-1 place-items-end justify-center", p.tone)}>
                      <svg aria-hidden="true" viewBox="0 0 102 110" className="h-40"><path d="M8 110c2-22 18-30 43-30s41 8 43 30Z" fill="var(--yay-color-canvas)" /><rect x="40" y="62" width="22" height="26" rx="10" fill={p.skin[1]} /><circle cx="51" cy="46" r="24" fill={p.skin[0]} /><path d={p.hair} fill="#2b2023" /></svg>
                    </span>
                    <span className="flex flex-col px-5 py-4"><strong className="font-display text-xl font-extrabold leading-tight">{p.name}</strong><span className="text-fg-muted">{p.job}</span></span>
                  </span>
                  <span className={cn("absolute inset-0 grid content-center rounded-[22px] border-(length:--yay-edge-width) border-edge p-6 text-start font-display text-xl font-bold leading-snug [backface-visibility:hidden] [transform:rotateY(180deg)]", p.tone)}>{p.ask}</span>
                </span>
              </button>
              <p role="status" className="sr-only">{back ? p.ask : ""}</p>
            </li>
          );
        })}
      </ul>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-5 text-center">
        <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Four people and a kettle</h2>
        <p className="m-0 text-xl text-fg-muted">Turn a badge over. That&apos;s who picks up when you call.</p>
      </div>
    </section>
  );
};

export default NameBadges;
