"use client";

import { useState } from "react";

/* The company's history as the rings of a tree. Good years are wide, dry ones thin. */
const years = [
  { year: 2009, grew: 26, title: "One bench in a garage", body: "Two saws, borrowed. The first table went to somebody's aunt." },
  { year: 2012, grew: 15, title: "The dry years", body: "Eleven orders all winter. We repaired chairs and learned a lot about chairs." },
  { year: 2016, grew: 30, title: "A real roof", body: "We moved into the old ferry shed. It still smells faintly of boats." },
  { year: 2020, grew: 13, title: "Everyone at home", body: "The shed closed. Kits went out by post, with a phone number inside." },
  { year: 2023, grew: 34, title: "Our own forest", body: "Forty hectares, one forester, and a promise to plant four for every tree we fell." },
  { year: 2026, grew: 20, title: "Nineteen people", body: "Including somebody's aunt, who runs the paint room." },
];
const radii = years.map((_, i) => 22 + years.slice(0, i + 1).reduce((n, y) => n + y.grew, 0));
/** A ring that isn't quite round, the same way every time. */
const ring = (r: number, seed: number) => {
  const p = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, d = r * (1 + 0.025 * Math.sin(a * 3 + seed) + 0.018 * Math.sin(a * 5 + seed * 2)); return `${(200 + Math.cos(a) * d).toFixed(1)},${(200 + Math.sin(a) * d).toFixed(1)}`; });
  return `M${p.join("L")}Z`;
};

const TreeRings = () => {
  const [at, setAt] = useState(years.length - 1);
  const now = years[at]!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <svg aria-hidden="true" viewBox="0 0 400 400" className="mx-auto w-full max-w-lg">
          <path d={ring(190, 6)} fill="#6d4528" />
          <path d={ring(180, 6)} fill="#edc894" />
          {[...years.keys()].reverse().map((i) => (
            <path key={i} d={ring(radii[i]!, i)} onPointerEnter={() => setAt(i)} onClick={() => setAt(i)} fill={i % 2 ? "#e2b67c" : "#edc894"} stroke="#a87442" strokeWidth="2.5" className="cursor-pointer" style={{ transition: "fill 250ms" }} />
          ))}
          <path d={at ? ring(radii[at]!, at) + ring(radii[at - 1]!, at - 1) : ring(radii[0]!, 0)} fill="var(--yay-color-primary)" fillRule="evenodd" className="pointer-events-none" />
          <circle cx="200" cy="200" r="7" fill="#a87442" />
        </svg>
        <div className="flex flex-col gap-8">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">You can count the winters</h2>
          <div role="group" aria-label="Year" className="flex flex-wrap gap-2">
            {years.map((y, i) => <button key={y.year} type="button" aria-pressed={at === i} onClick={() => setAt(i)} className="min-h-11 rounded-full border-2 border-line bg-surface px-4 font-display text-lg font-bold tabular-nums outline-none hover:border-fg focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary transition-colors">{y.year}</button>)}
          </div>
          <div aria-live="polite" className="flex min-h-[9rem] flex-col gap-2">
            <h3 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{now.title}</h3>
            <p className="m-0 max-w-[40ch] text-xl text-fg-muted">{now.body}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TreeRings;
