"use client";

import { useState } from "react";
import { Button } from "@yaykit/ui";

/* Plants that droop when they're thirsty. Tap one to water it. */
const start = [
  { id: "fern", name: "Kitchen fern", every: 3, dry: 3, pot: "fill-primary", leaves: 7 },
  { id: "aloe", name: "Aloe", every: 14, dry: 4, pot: "fill-accent", leaves: 5 },
  { id: "basil", name: "Basil", every: 2, dry: 1, pot: "fill-success", leaves: 6 },
  { id: "peace", name: "Peace lily", every: 5, dry: 6, pot: "fill-accent", leaves: 5 },
  { id: "rubber", name: "Rubber plant", every: 9, dry: 2, pot: "fill-success", leaves: 6 },
  { id: "snake", name: "Snake plant", every: 16, dry: 11, pot: "fill-primary", leaves: 4 },
];
const when = (n: number) => (n <= 0 ? "Thirsty" : n === 1 ? "Water tomorrow" : `Water in ${n} days`);

function Plant({ droop, leaves, pot }: { droop: number; leaves: number; pot: string }) {
  return (
    <svg viewBox="0 0 120 130" aria-hidden="true" className="w-full overflow-visible">
      {Array.from({ length: leaves }, (_, i) => {
        const side = leaves === 1 ? 0 : (i / (leaves - 1)) * 2 - 1;
        const angle = side * (34 + droop * 74);
        const size = 1 - Math.abs(side) * 0.18;
        return (
          <g key={i} className="transition-transform duration-1000 ease-settle motion-reduce:transition-none" style={{ transformOrigin: "60px 88px", transform: `rotate(${angle.toFixed(1)}deg) scale(${size.toFixed(2)})` }}>
            <path d="M60 90 C46 66 48 34 60 12 C72 34 74 66 60 90Z" className="fill-success stroke-canvas" strokeWidth="2.5" />
            <path d="M60 84V30" className="stroke-on-success" strokeWidth="1.5" opacity=".5" />
          </g>
        );
      })}
      <path d="M34 84h52l-7 42a5 5 0 0 1-5 4H46a5 5 0 0 1-5-4Z" className={pot} />
      <rect x="30" y="80" width="60" height="13" rx="4" className={`${pot} stroke-canvas`} strokeWidth="2.5" />
    </svg>
  );
}

export default function PlantShelf() {
  const [plants, setPlants] = useState(start);
  const thirsty = plants.filter((p) => p.dry >= p.every);
  return (
    <div className="min-h-dvh bg-canvas px-5 py-8 text-fg sm:px-10 sm:py-12">
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="m-0 font-display text-4xl font-extrabold leading-none tracking-[-0.04em] sm:text-5xl">{thirsty.length ? `${thirsty.length} could use a drink` : "Everyone's had a drink"}</h1>
            <p className="m-0 text-fg-muted" role="status">{thirsty.length ? thirsty.map((p) => p.name).join(", ") : "Nothing to do. Say something nice to the aloe."}</p>
          </div>
          <Button variant="paper" onClick={() => setPlants((all) => all.map((p) => ({ ...p, dry: p.dry + 1 })))}>Skip to tomorrow</Button>
        </header>
        <ul className="m-0 grid list-none grid-cols-2 gap-y-10 p-0 sm:grid-cols-3">
          {plants.map((p) => {
            const left = p.every - p.dry;
            const droop = Math.max(0, Math.min(1, (p.dry - p.every * 0.6) / (p.every * 0.6)));
            return (
              <li key={p.id} className="flex flex-col">
                <button type="button" onClick={() => setPlants((all) => all.map((x) => (x.id === p.id ? { ...x, dry: 0 } : x)))} className="group flex cursor-pointer flex-col items-center rounded-[18px] outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-2 focus-visible:outline-focus">
                  <span className="w-3/5 max-w-36"><Plant droop={droop} leaves={p.leaves} pot={p.pot} /></span>
                  <span aria-hidden="true" className="h-3.5 w-full bg-fg" />
                  <span className="mt-3 font-display text-lg font-extrabold"><span className="sr-only">Water </span>{p.name}</span>
                  <span className={left <= 0 ? "rounded-pill bg-accent px-3 font-semibold text-on-accent" : "text-fg-muted"}>{when(left)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
