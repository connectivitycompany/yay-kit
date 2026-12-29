"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* An opening the visitor finishes themselves. The promise changes to match. */
const shops = { bakery: "bakery", studio: "yoga studio", garage: "bike garage", clinic: "vet clinic" };
const wishes = {
  queue: { label: "shorter queues", promise: "Customers order ahead and walk past the line.", action: "Set up ordering" },
  noshow: { label: "fewer no-shows", promise: "A text the day before, and one tap to move the time.", action: "Set up reminders" },
  regulars: { label: "more regulars", promise: "The tenth visit is free, and nobody needs a paper card.", action: "Set up loyalty" },
};

const Blank = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) => (
  <span className="relative inline-flex max-w-full items-baseline rounded-[0.18em] bg-accent text-on-accent has-focus-visible:outline-3 has-focus-visible:outline-dashed has-focus-visible:outline-offset-4 has-focus-visible:outline-focus">
    {/* the visible words size the box; the real select sits on top */}
    <span aria-hidden="true" className="pe-[0.9em] ps-[0.18em]">{options.find(([v]) => v === value)![1]}</span>
    <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute end-[0.18em] top-1/2 size-[0.5em] -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 9l7 7 7-7" /></svg>
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="absolute inset-0 w-full cursor-pointer text-base opacity-0">
      {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
    </select>
  </span>
);

const FillInTheBlank = () => {
  const [shop, setShop] = useState("bakery");
  const [wish, setWish] = useState<keyof typeof wishes>("queue");
  const { promise, action } = wishes[wish];
  return (
    <section className="flex min-h-[40rem] flex-col justify-center gap-10 bg-canvas px-5 py-20 text-fg sm:px-12 lg:px-20">
      <h1 className="m-0 max-w-[15em] font-display text-[clamp(2.5rem,7vw,5.75rem)] font-extrabold leading-[1.12] tracking-[-0.045em]">
        I run a <Blank label="Your business" value={shop} onChange={setShop} options={Object.entries(shops)} /> and I want <Blank label="What you want" value={wish} onChange={(v) => setWish(v as keyof typeof wishes)} options={Object.entries(wishes).map(([k, w]) => [k, w.label])} />.
      </h1>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
        <Button size="lg" className="self-start" asChild><a href="#start">{action}</a></Button>
        <p className="m-0 max-w-[34ch] text-xl text-fg-muted" aria-live="polite">{promise}</p>
      </div>
    </section>
  );
};

export default FillInTheBlank;
