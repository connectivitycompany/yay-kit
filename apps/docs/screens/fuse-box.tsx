"use client";

import { useState } from "react";

/* A smart home as its fuse box. Switch on too much and the last breaker trips. */
const LIMIT = 6000;
const circuits = [
  { id: "oven", name: "Oven", watts: 2400 },
  { id: "kettle", name: "Kettle", watts: 2000 },
  { id: "heat", name: "Bathroom heater", watts: 1500 },
  { id: "wash", name: "Washing machine", watts: 1100 },
  { id: "desk", name: "Desk", watts: 300 },
  { id: "tv", name: "Television", watts: 150 },
  { id: "lights", name: "Living room lights", watts: 90 },
  { id: "porch", name: "Porch light", watts: 20 },
];
const kw = (w: number) => (w >= 1000 ? `${(w / 1000).toFixed(1)} kW` : `${w} W`);

const FuseBox = () => {
  const [on, setOn] = useState(["heat", "desk", "lights"]);
  const [tripped, setTripped] = useState<string | null>(null);
  const load = circuits.filter((c) => on.includes(c.id)).reduce((n, c) => n + c.watts, 0);

  const flip = (id: string) => {
    if (on.includes(id)) {
      setOn(on.filter((x) => x !== id));
      setTripped(null);
    } else if (load + circuits.find((c) => c.id === id)!.watts > LIMIT) setTripped(id);
    else {
      setOn([...on, id]);
      setTripped(null);
    }
  };

  const trip = circuits.find((c) => c.id === tripped);
  return (
    <div className="min-h-dvh bg-sunken px-5 py-8 text-fg sm:px-10 sm:py-12">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="grid gap-6 sm:grid-cols-[1fr_16rem] sm:items-end">
          <div className="flex flex-col gap-1">
            <h1 className="m-0 font-display text-xl font-extrabold">The house is using</h1>
            <p className="m-0 font-display text-7xl font-extrabold tracking-[-0.05em] tabular-nums">{kw(load)}</p>
          </div>
          <div className="flex flex-col gap-2">
            <div aria-hidden="true" className="flex h-9 gap-1">
              {Array.from({ length: 20 }, (_, i) => <span key={i} className={`flex-1 rounded-[3px] transition-colors duration-300 ${i < Math.ceil((load / LIMIT) * 20) ? (i > 15 ? "bg-accent" : "bg-primary") : "bg-fg/12"}`} />)}
            </div>
            <p className="m-0 text-sm text-fg-muted">It trips at {kw(LIMIT)}</p>
          </div>
        </header>
        <p role="status" className="m-0 min-h-[3em] sm:min-h-[1.5em]">
          {trip ? <><strong>{trip.name} tripped.</strong> It needs {kw(trip.watts)} and there&apos;s only {kw(LIMIT - load)} spare. Switch something off first.</> : `${on.length} of ${circuits.length} are on.`}
        </p>
        <ul className="m-0 grid list-none grid-cols-2 gap-3 rounded-[28px] bg-fg p-3 text-canvas shadow-sticker-lift sm:grid-cols-4 sm:p-4">
          {circuits.map((c) => {
            const live = on.includes(c.id);
            return (
              <li key={c.id} className="flex flex-col">
                <button
                  type="button"
                  role="switch"
                  aria-checked={live}
                  aria-label={`${c.name}, ${kw(c.watts)}`}
                  onClick={() => flip(c.id)}
                  className="flex flex-1 cursor-pointer flex-col items-center gap-3 rounded-[18px] bg-canvas px-3 py-4 text-fg outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-canvas"
                >
                  <span aria-hidden="true" className="relative block h-24 w-14 rounded-[12px] bg-fg/14 p-1.5">
                    <span className={`flex h-11 w-full items-center justify-center rounded-[8px] shadow-sticker transition-[translate,background-color] duration-300 ease-pop motion-reduce:transition-none ${live ? "bg-primary text-on-primary" : tripped === c.id ? "translate-y-5 bg-accent text-on-accent" : "translate-y-10 bg-surface text-fg"}`}>
                      <span className={live ? "h-5 w-1 rounded-full bg-current" : "size-4 rounded-full border-3 border-current"} />
                    </span>
                  </span>
                  <span className="text-center font-semibold leading-tight">{c.name}</span>
                  <span className="mt-auto text-sm text-fg-muted tabular-nums">{kw(c.watts)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default FuseBox;
