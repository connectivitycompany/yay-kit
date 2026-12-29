"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* A month's money in paper envelopes. Tap one to take a note out, tap another to put it in. */
const NOTE = 20;
const start = [
  { id: "food", name: "Groceries", left: 180, of: 420, tone: "bg-primary text-on-primary" },
  { id: "rent", name: "Bills", left: 60, of: 240, tone: "bg-surface text-fg" },
  { id: "out", name: "Eating out", left: 20, of: 120, tone: "bg-accent text-on-accent" },
  { id: "bus", name: "Transport", left: 40, of: 80, tone: "bg-surface text-fg" },
  { id: "fun", name: "Weekend", left: 100, of: 160, tone: "bg-success text-on-success" },
  { id: "rain", name: "Rainy day", left: 200, of: 200, tone: "bg-surface text-fg" },
];

const EnvelopeBudget = () => {
  const [envelopes, setEnvelopes] = useState(start);
  const [from, setFrom] = useState<string | null>(null);
  const [said, setSaid] = useState("Twelve days left in May.");
  const name = (id: string) => envelopes.find((e) => e.id === id)!.name;
  const total = envelopes.reduce((n, e) => n + e.left, 0);

  const tap = (id: string) => {
    if (!from) {
      setFrom(id);
      setSaid(`$${NOTE} out of ${name(id)}. Where does it go?`);
    } else {
      if (from !== id) setEnvelopes((all) => all.map((e) => (e.id === from ? { ...e, left: e.left - NOTE } : e.id === id ? { ...e, left: e.left + NOTE } : e)));
      setSaid(from === id ? "Put back. Nothing changed." : `$${NOTE} moved from ${name(from)} to ${name(id)}.`);
      setFrom(null);
    }
  };

  return (
    <div className="min-h-dvh bg-sunken px-5 py-8 text-fg sm:px-10 sm:py-12">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-2">
          <h1 className="m-0 font-display text-xl font-extrabold">What&apos;s left this month</h1>
          <p className="m-0 font-display text-7xl font-extrabold tracking-[-0.05em] tabular-nums">${total}</p>
          <div className="flex min-h-11 flex-wrap items-center gap-x-3">
            <p className="m-0 text-fg-muted" role="status">{said}</p>
            {from ? <Button size="sm" variant="ghost" onClick={() => tap(from)}>Put it back</Button> : null}
          </div>
        </header>
        <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-10 p-0 pt-6 sm:grid-cols-3 sm:gap-x-6 sm:[&_[data-envelope]]:aspect-[4/3]">
          {envelopes.map((e) => {
            const held = from === e.id;
            const shown = e.left - (held ? NOTE : 0);
            const peek = Math.min(1, shown / e.of);
            return (
              <li key={e.id}>
                <button
                  type="button"
                  aria-pressed={held}
                  aria-disabled={!from && e.left < NOTE}
                  onClick={() => (from || e.left >= NOTE ? tap(e.id) : setSaid(`${e.name} is empty.`))}
                  className="group relative block w-full cursor-pointer rounded-[14px] text-start outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus"
                >
                  <span aria-hidden="true" className="absolute inset-x-3 top-0 h-24 rounded-[8px] border-2 border-fg/20 bg-canvas transition-[translate] duration-500 ease-pop motion-reduce:transition-none" style={{ translate: `0 ${shown > 0 ? -8 - peek * 26 : 6}px` }} />
                  <span aria-hidden="true" className={`absolute inset-x-6 top-0 grid h-20 place-items-start rounded-[8px] bg-fg p-2 font-display text-sm font-extrabold text-canvas transition-[translate,opacity] duration-300 ease-pop motion-reduce:transition-none ${held ? "" : "opacity-0"}`} style={{ translate: `0 ${held ? -34 : 0}px` }}>${NOTE}</span>
                  <span data-envelope="" className={`relative flex aspect-square flex-col justify-end gap-0.5 overflow-hidden rounded-[14px] p-4 shadow-sticker ${e.tone}`}>
                    <svg aria-hidden="true" viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-1/3 w-full opacity-30"><path d="M0 0 L50 38 L100 0" fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>
                    <span className="font-semibold">{e.name}</span>
                    <span className="font-display text-3xl font-extrabold leading-none tracking-[-0.04em] tabular-nums">${shown}</span>
                    <span className="text-sm">of ${e.of}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default EnvelopeBudget;
