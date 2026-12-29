"use client";

import { useEffect, useRef, useState } from "react";
import { Button, useCalm } from "@yaykit/ui";

/* A station board that flips between the places you could go. */
const width = 12;
const trips = [
  { to: "Lisbon", time: "08:15", from: "€39" },
  { to: "Copenhagen", time: "09:40", from: "€52" },
  { to: "Ljubljana", time: "11:05", from: "€28" },
  { to: "Edinburgh", time: "13:30", from: "€61" },
  { to: "Valencia", time: "16:50", from: "€44" },
];
const letters = " ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const DepartureBoard = () => {
  const root = useRef<HTMLElement>(null);
  const calm = useCalm(root);
  const [trip, setTrip] = useState(0);
  const goal = trips[trip]!.to.toUpperCase().padEnd(width);
  const [shown, setShown] = useState(goal);

  // each flap turns a few letters at a time until it lands on its own
  useEffect(() => {
    if (shown === goal) return;
    const next = setTimeout(() => setShown(calm ? goal : [...goal].map((g, i) => {
      const at = letters.indexOf(shown[i] ?? " "), to = letters.indexOf(g), left = (to - at + letters.length) % letters.length;
      return letters[(at + Math.min(left, 1 + (i % 3))) % letters.length];
    }).join("")), calm ? 0 : 45);
    return () => clearTimeout(next);
  }, [shown, goal, calm]);

  return (
    <section ref={root} className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <h1 className="m-0 max-w-[12em] font-display text-[clamp(2.5rem,6.5vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">The night train still runs. Pick a morning.</h1>
        <div className="rounded-[24px] bg-fg p-4 text-canvas shadow-sticker-lift sm:p-7">
          <p className="sr-only" role="status">{`${trips[trip]!.to}, arrives ${trips[trip]!.time}, from ${trips[trip]!.from}`}</p>
          <div aria-hidden="true" className="grid grid-cols-12 gap-[3px] font-display text-[clamp(1.1rem,5.2vw,3.6rem)] font-extrabold sm:gap-1.5">
            {[...shown].map((c, i) => (
              <span key={i} className="relative grid aspect-[3/4] place-items-center overflow-hidden rounded-[5px] bg-canvas/12 leading-none after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-fg sm:after:h-0.5 sm:rounded-[9px]">{c}</span>
            ))}
          </div>
          <ul className="m-0 mt-5 flex list-none flex-col p-0">
            {trips.map((t, i) => (
              <li key={t.to}>
                <button type="button" aria-pressed={trip === i} onClick={() => setTrip(i)} className="grid w-full grid-cols-[4.5rem_1fr_auto] items-center rounded-[12px] px-3 py-2.5 text-start sm:text-lg font-semibold tabular-nums outline-none hover:bg-canvas/10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-dashed focus-visible:outline-canvas aria-pressed:bg-accent aria-pressed:text-on-accent transition-colors">
                  <span>{t.time}</span><span>{t.to}</span><span>from {t.from}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Button size="lg" asChild><a href="#book">Book a bed to {trips[trip]!.to}</a></Button>
          <p className="m-0 text-lg text-fg-muted">Breakfast is on the tray when you wake up.</p>
        </div>
      </div>
    </section>
  );
};

export default DepartureBoard;
