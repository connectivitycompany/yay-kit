"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* A week of medicine in a pill box. A lid that's open is a dose that's taken. */
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const times = [{ name: "Morning", at: "8:00", pills: 3 }, { name: "Evening", at: "21:00", pills: 1 }];
const now = { day: 3, time: 1 };
const key = (d: number, t: number) => `${d}-${t}`;
const order = (d: number, t: number) => d * times.length + t;

const PillBox = () => {
  const [taken, setTaken] = useState(["0-0", "0-1", "1-0", "2-0", "2-1", "3-0"]);
  const toggle = (k: string) => setTaken((all) => (all.includes(k) ? all.filter((x) => x !== k) : [...all, k]));
  const next = key(now.day, now.time);
  const done = taken.includes(next);
  const missed = days.flatMap((d, i) => times.filter((_, t) => order(i, t) < order(now.day, now.time) && !taken.includes(key(i, t))).map((t) => `${d} ${t.name.toLowerCase()}`));
  return (
    <div className="min-h-dvh bg-canvas px-5 py-8 text-fg sm:py-12">
      <div className="mx-auto flex max-w-md flex-col gap-7">
        <header className="flex flex-col gap-3">
          <h1 className="m-0 font-display text-4xl font-extrabold leading-none tracking-[-0.04em]">{done ? "That's today done" : "One pill at 21:00"}</h1>
          <p className="m-0 text-fg-muted" role="status">{missed.length ? `Not opened: ${missed.join(", ")}.` : "Every lid so far is open."}</p>
          <Button size="lg" variant={done ? "ghost" : "solid"} onClick={() => toggle(next)}>{done ? "Undo" : "I've taken it"}</Button>
        </header>
        <div className="rounded-[28px] bg-primary p-3 text-on-primary shadow-sticker-lift">
          <div aria-hidden="true" className="grid grid-cols-[3rem_1fr_1fr] gap-2 px-1 pb-2 font-semibold">
            <span />
            {times.map((t) => <span key={t.name} className="text-center">{t.name}</span>)}
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {days.map((d, i) => (
              <li key={d} className="grid grid-cols-[3rem_1fr_1fr] items-center gap-2">
                <span className={`grid h-9 place-items-center rounded-pill font-display font-extrabold ${i === now.day ? "bg-surface text-fg" : ""}`}><span aria-hidden="true">{d.slice(0, 3)}</span><span className="sr-only">{d}</span></span>
                {times.map((t, j) => {
                  const k = key(i, j);
                  const open = taken.includes(k);
                  const later = order(i, j) > order(now.day, now.time);
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={open}
                      aria-label={`${d} ${t.name.toLowerCase()}, taken`}
                      disabled={later}
                      onClick={() => toggle(k)}
                      className="relative h-13 cursor-pointer rounded-[12px] bg-fg/35 outline-none perspective-near focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-on-primary disabled:cursor-default"
                    >
                      <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-on-primary">
                        <svg viewBox="0 0 24 24" className={`size-6 transition-opacity duration-300 ${open ? "" : "opacity-0"}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                      </span>
                      <span aria-hidden="true" className={`absolute inset-0 flex origin-top items-center justify-center gap-1.5 rounded-[12px] bg-surface transition-[transform,opacity] duration-500 ease-settle motion-reduce:transition-none ${open ? "opacity-0" : ""}`} style={{ transform: open ? "rotateX(112deg)" : "none" }}>
                        {Array.from({ length: t.pills }, (_, p) => <span key={p} className={`h-3 rounded-full ${p === 1 ? "w-3 bg-success" : "w-6 bg-accent"}`} />)}
                      </span>
                    </button>
                  );
                })}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PillBox;
