"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Services priced like a dinner: three, five or seven courses. */
const courses = [
  { name: "A warm hello", what: "An hour on your sofa, or ours", from: 3 },
  { name: "Clear broth of ideas", what: "One page that says what you do", from: 3 },
  { name: "Sorbet", what: "A week off, so we both forget it", from: 5 },
  { name: "The main site", what: "Five pages, written and built", from: 3 },
  { name: "Pictures, lightly smoked", what: "A photographer for a day", from: 7 },
  { name: "Cheese", what: "Words for your shop, forty products", from: 7 },
  { name: "Something sweet", what: "Three months of small changes", from: 5 },
];
const sets = [{ n: 3, price: "2,900" }, { n: 5, price: "4,600" }, { n: 7, price: "7,200" }] as const;

const TastingMenu = () => {
  const [pick, setPick] = useState<3 | 5 | 7>(5);
  const set = sets.find((s) => s.n === pick)!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-3xl flex-col items-center bg-surface px-6 py-14 text-center shadow-sticker-lift ring-1 ring-line sm:px-16 sm:py-20">
        <h2 className="m-0 font-display text-[clamp(2.5rem,7vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Tonight&apos;s menu</h2>
        <div role="group" aria-label="How many courses" className="mt-9 flex gap-2">
          {sets.map((s) => <button key={s.n} type="button" aria-pressed={pick === s.n} onClick={() => setPick(s.n)} className={cn("min-h-12 rounded-pill px-4 font-display text-lg font-bold outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-dashed focus-visible:outline-focus sm:px-6", pick === s.n ? "bg-primary text-on-primary" : "bg-sunken hover:bg-line/70")}>{{ 3: "Three", 5: "Five", 7: "Seven" }[s.n]}</button>)}
        </div>
        <ol className="m-0 mt-12 flex list-none flex-col gap-7 p-0">
          {courses.map((c) => {
            const on = c.from <= pick;
            return (
              <li key={c.name} className={cn("transition-colors duration-300", !on && "text-fg-muted")}>
                <strong className={cn("font-display text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl", !on && "line-through decoration-2")}>{c.name}</strong>
                <p className="m-0 mt-1 text-lg text-fg-muted">{c.what}</p>
                {on ? null : <span className="sr-only">Not in {pick} courses</span>}
              </li>
            );
          })}
        </ol>
        <p aria-live="polite" className="m-0 mt-12 font-display text-5xl font-extrabold tracking-[-0.05em] tabular-nums sm:text-6xl">€{set.price}</p>
        <p className="m-0 mb-8 mt-2 text-lg text-fg-muted">For the whole table. Service is included.</p>
        <Button size="lg" asChild><a href="#book">Reserve {pick} courses</a></Button>
      </div>
    </section>
  );
};

export default TastingMenu;
