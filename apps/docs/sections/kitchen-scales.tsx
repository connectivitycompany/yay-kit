"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* Us against the old way, on a pair of scales. Visitors add what matters to them. */
const reasons = [
  { label: "I want to own my work", us: 3, them: 0 },
  { label: "Someone should answer the phone", us: 3, them: 1 },
  { label: "It has to be cheap this month", us: 1, them: 2 },
  { label: "I'll still need it in ten years", us: 3, them: 0 },
  { label: "I like a big logo", us: 0, them: 3 },
];

const KitchenScales = () => {
  const [picked, setPicked] = useState<number[]>([0]);
  const sum = (side: "us" | "them") => picked.reduce((n, i) => n + reasons[i]![side], 0);
  const us = sum("us"), them = sum("them");
  const tilt = Math.max(-13, Math.min(13, (them - us) * 2.6)); // left side down when we weigh more
  const pan = (who: "us" | "them", name: string) => (
    <div className="relative flex w-32 origin-top flex-col items-center transition-[rotate] duration-700 ease-pop motion-reduce:transition-none sm:w-44" style={{ rotate: `${-tilt}deg` }}>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[calc(100%-2.75rem)] w-full text-fg-muted" fill="none" stroke="currentColor" strokeWidth="2"><path vectorEffect="non-scaling-stroke" d="M50 0 4 100M50 0l46 100" /></svg>
      <div className="relative flex min-h-40 w-full flex-wrap-reverse content-start justify-center gap-1 px-4">
        {Array.from({ length: who === "us" ? us : them }, (_, i) => <span key={i} aria-hidden="true" className={cn("size-5 rounded-[6px] sm:size-6", who === "us" ? "bg-primary" : "bg-fg-muted")} />)}
      </div>
      <div className={cn("w-full rounded-b-[40px] rounded-t-[8px] py-3 text-center font-display text-lg font-extrabold sm:text-xl", who === "us" ? "bg-primary text-on-primary" : "bg-fg text-canvas")}>{name}</div>
    </div>
  );
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
        <div className="flex flex-col gap-7">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Weigh it up yourself</h2>
          <div role="group" aria-label="What matters to you" className="flex flex-col items-start gap-2.5">
            {reasons.map((r, i) => (
              <button key={r.label} type="button" aria-pressed={picked.includes(i)} onClick={() => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i])} className="min-h-11 rounded-full border-2 border-line bg-surface px-5 py-2 text-start text-lg font-semibold outline-none hover:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-canvas transition-colors">{r.label}</button>
            ))}
          </div>
          <p role="status" className="m-0 text-xl font-semibold">{!picked.length ? "Put something on the scales." : us > them ? "That's us, then." : us < them ? "Honestly? Go with the big ones." : "Dead even. Come and have a coffee."}</p>
        </div>
        <div className="flex flex-col items-center">
          <div className="relative h-[21rem] w-full max-w-xl sm:h-[24rem]">
            <span aria-hidden="true" className="absolute inset-y-6 left-1/2 w-4 -translate-x-1/2 rounded-full bg-fg" />
            <div className="absolute inset-x-0 top-8 flex justify-between transition-[rotate] duration-700 ease-pop motion-reduce:transition-none" style={{ rotate: `${tilt}deg` }}>
              <span aria-hidden="true" className="absolute inset-x-14 -top-1.5 h-3 rounded-full bg-fg sm:inset-x-20" />
              {pan("us", "Workshop")}
              {pan("them", "Big brand")}
            </div>
            <span aria-hidden="true" className="absolute left-1/2 top-4 size-9 -translate-x-1/2 rounded-full border-4 border-canvas bg-accent" />
            <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-7 w-48 -translate-x-1/2 rounded-t-[28px] bg-fg" />
          </div>
        </div>
      </div>
    </section>
  );
};

export default KitchenScales;
