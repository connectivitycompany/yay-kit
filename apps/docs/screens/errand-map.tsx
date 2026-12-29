"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* A town on a grid. One block is two minutes on foot. */
const minutesPerBlock = 2;
const home: Spot = { id: "home", name: "Home", x: 0, y: 5 };
const places: Spot[] = [
  { id: "bakery", name: "Bakery", x: 1, y: 1 },
  { id: "post", name: "Post office", x: 4, y: 0 },
  { id: "keys", name: "Key cutter", x: 3, y: 3 },
  { id: "library", name: "Library", x: 5, y: 2 },
  { id: "florist", name: "Florist", x: 1, y: 3 },
  { id: "vet", name: "Vet", x: 4, y: 5 },
];
type Spot = { id: string; name: string; x: number; y: number };

const cell = 60;
const at = (n: number) => 30 + n * cell;
const blocks = (a: Spot, b: Spot) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const length = (stops: Spot[]) => [home, ...stops, home].reduce((sum, s, i, all) => (i ? sum + blocks(all[i - 1]!, s) : 0), 0);
const orders = (list: Spot[]): Spot[][] => (list.length < 2 ? [list] : list.flatMap((s, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [s, ...rest])));

const ErrandMap = () => {
  const [stops, setStops] = useState<Spot[]>([places[1]!, places[4]!]);
  const walk = length(stops);
  const best = orders(stops).reduce((a, b) => (length(b) < length(a) ? b : a));
  const saves = (walk - length(best)) * minutesPerBlock;
  const toggle = (p: Spot) => setStops((s) => (s.includes(p) ? s.filter((x) => x !== p) : [...s, p]));
  const line = [home, ...stops, home].map((s, i) => (i ? `H${at(s.x)}V${at(s.y)}` : `M${at(s.x)} ${at(s.y)}`)).join("");

  return (
    <div className="min-h-dvh bg-canvas px-5 py-7 text-fg">
      <div className="mx-auto flex max-w-md flex-col gap-5">
        <header className="flex items-end justify-between gap-4">
          <h1 className="m-0 font-display text-3xl font-extrabold leading-none tracking-[-0.04em]">Today's errands</h1>
          <p role="status" className="m-0 shrink-0 text-end leading-tight"><span className="font-display text-3xl font-extrabold tabular-nums">{walk * minutesPerBlock}</span> min walk</p>
        </header>

        <div className="relative aspect-square w-full overflow-hidden rounded-card bg-sunken">
          <svg viewBox="0 0 360 360" aria-hidden="true" className="absolute inset-0 size-full">
            <path d={[0, 1, 2, 3, 4, 5].map((n) => `M0 ${at(n)}H360M${at(n)} 0V360`).join("")} className="stroke-surface" strokeWidth="15" />
            <path d="M-10 250C70 215 110 285 190 262S300 180 370 212" className="fill-none stroke-success/45" strokeWidth="20" />
            <rect x="160" y="100" width="40" height="40" rx="9" className="fill-success/45" />
            {stops.length ? <path key={line} d={line} pathLength="1" className="animate-[walk_1.1s_ease-out] fill-none stroke-primary motion-reduce:animate-none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" /> : null}
          </svg>
          <span className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[12px] bg-fg text-canvas" style={{ left: `${(at(home.x) / 360) * 100}%`, top: `${(at(home.y) / 360) * 100}%` }}>
            <svg viewBox="0 0 24 24" role="img" aria-label="Home" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round"><path d="M4 11 12 4l8 7v9H4Z" /></svg>
          </span>
          {places.map((p) => {
            const n = stops.indexOf(p) + 1;
            return (
              <button key={p.id} type="button" aria-pressed={n > 0} aria-label={n ? `${p.name}, stop ${n}` : p.name} onClick={() => toggle(p)} className="absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-3 border-primary bg-surface font-display text-lg font-extrabold text-primary outline-none transition-colors aria-pressed:bg-primary aria-pressed:text-on-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus" style={{ left: `${(at(p.x) / 360) * 100}%`, top: `${(at(p.y) / 360) * 100}%` }}>
                {n || p.name[0]}
              </button>
            );
          })}
        </div>

        <div className="flex min-h-14 items-center justify-between gap-3">
          <p className="m-0 text-fg-muted">{!stops.length ? "Tap a place to add it." : saves ? `Another order saves ${saves} minutes.` : "That's the shortest way round."}</p>
          {saves ? <Button size="sm" onClick={() => setStops(best)}>Shorten it</Button> : null}
        </div>

        <ul className="m-0 grid list-none grid-cols-2 gap-x-5 p-0">
          {places.map((p) => {
            const n = stops.indexOf(p) + 1;
            return (
              <li key={p.id} className="flex items-center gap-3 border-t-2 border-line py-2.5">
                <span aria-hidden="true" className={`w-5 font-display text-lg font-extrabold ${n ? "text-primary" : "text-fg-muted"}`}>{n || p.name[0]}</span>
                <span className={n ? "font-semibold" : "text-fg-muted"}>{p.name}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <style>{"@keyframes walk{from{stroke-dashoffset:1}}"}</style>
    </div>
  );
};

export default ErrandMap;
