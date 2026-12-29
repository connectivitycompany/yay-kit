"use client";

import { useState } from "react";
import { cn } from "@yaykit/ui";

/* What you're made of, as a table of elements. */
const kinds = { fast: ["Speed", "bg-primary text-on-primary"], safe: ["Safety", "bg-success text-on-success"], kind: ["Care", "bg-accent text-on-accent"] } as const;
const elements: { id: string; name: string; kind: keyof typeof kinds; text: string }[] = [
  { id: "Qk", name: "Quick", kind: "fast", text: "Pages open in under a second, on a bad phone, on a train." },
  { id: "Of", name: "Offline", kind: "fast", text: "Lose the signal and carry on. It catches up when you're back." },
  { id: "Un", name: "Undo", kind: "safe", text: "Thirty days to change your mind about anything." },
  { id: "Bk", name: "Backups", kind: "safe", text: "Every hour, in two countries, and we practise getting them back." },
  { id: "Hu", name: "Humans", kind: "kind", text: "A person answers, usually before lunch." },
  { id: "Sc", name: "Shortcuts", kind: "fast", text: "Everything has a key. You'll learn four and use them forever." },
  { id: "Ex", name: "Export", kind: "safe", text: "Take all of it with you, in files that open anywhere." },
  { id: "Pl", name: "Plain words", kind: "kind", text: "No dashboards that need a course." },
  { id: "Pr", name: "Private", kind: "safe", text: "We can't read your notes, so we don't have opinions on them." },
  { id: "Qt", name: "Quiet", kind: "kind", text: "One email a month. You can turn that off as well." },
];

const ElementTable = () => {
  const [at, setAt] = useState(0);
  const e = elements[at]!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div className="flex flex-col gap-8">
          <h2 className="m-0 max-w-[12ch] text-balance font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">What it&apos;s made of</h2>
          <div aria-live="polite" className="flex min-h-40 items-start gap-5">
            <span aria-hidden="true" className={cn("grid size-24 shrink-0 place-items-center font-display text-5xl font-extrabold tracking-[-0.04em]", kinds[e.kind][1])}>{e.id}</span>
            <div><h3 className="m-0 font-display text-2xl font-extrabold">{e.name}</h3><p className="m-0 text-fg-muted">{kinds[e.kind][0]}</p><p className="m-0 mt-3 max-w-[32ch] text-xl">{e.text}</p></div>
          </div>
        </div>
        <div>
          <div role="group" aria-label="Elements" className="grid grid-cols-4 gap-1.5 sm:grid-cols-5 sm:gap-2">
            {elements.map((x, i) => (
              <button key={x.id} type="button" aria-pressed={at === i} aria-label={x.name} onClick={() => setAt(i)} className={cn("flex aspect-square min-w-0 cursor-pointer flex-col justify-between border-0 p-2 text-start outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-dashed focus-visible:outline-focus sm:p-3", kinds[x.kind][1], at === i && "ring-4 ring-fg", i === 5 && "sm:col-start-1")}>
                <span aria-hidden="true" className="text-sm tabular-nums">{i + 1}</span>
                <span aria-hidden="true" className="font-display text-[clamp(1.6rem,6vw,2.75rem)] font-extrabold leading-none tracking-[-0.04em]">{x.id}</span>
                <span aria-hidden="true" className="hidden truncate text-sm font-semibold sm:block">{x.name}</span>
              </button>
            ))}
          </div>
          <ul className="m-0 mt-6 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">{Object.values(kinds).map(([name, tone]) => <li key={name} className="flex items-center gap-2 font-semibold"><span aria-hidden="true" className={cn("size-4", tone)} />{name}</li>)}</ul>
        </div>
      </div>
    </section>
  );
};

export default ElementTable;
