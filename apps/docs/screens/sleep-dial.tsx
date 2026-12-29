"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Slider } from "@yaykit/ui";

/* Tonight's sleep on a 24-hour clock. Drag the moon and the sun, or use the sliders. */
const DAY = 1440;
const limits = { bed: [1140, 1740], wake: [240, 720] } as const;
const week = [{ d: "Mon", h: 7.25 }, { d: "Tue", h: 6.5 }, { d: "Wed", h: 7.75 }, { d: "Thu", h: 5.75 }, { d: "Fri", h: 8.25 }, { d: "Sat", h: 8.75 }, { d: "Sun", h: 7.5 }];
const target = 8;
const clock = (m: number) => `${Math.floor((m % DAY) / 60)}:${String(m % 60).padStart(2, "0")}`;
const long = (m: number) => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}`;
const at = (m: number, r: number) => {
  const a = ((m % DAY) / DAY) * 2 * Math.PI;
  return { x: Number((150 + Math.sin(a) * r).toFixed(2)), y: Number((150 - Math.cos(a) * r).toFixed(2)) };
};

const SleepDial = () => {
  const [bed, setBed] = useState(1365);
  const [wake, setWake] = useState(420);
  const dial = useRef<SVGSVGElement>(null);
  const asleep = wake + DAY - bed;
  const a = at(bed, 112);
  const b = at(wake, 112);

  const drag = (which: "bed" | "wake") => (e: ReactPointerEvent) => {
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = dial.current!.getBoundingClientRect();
    const turn = Math.atan2(e.clientX - box.x - box.width / 2, box.y + box.height / 2 - e.clientY) / (2 * Math.PI);
    let m = Math.round((((turn + 1) % 1) * DAY) / 15) * 15;
    if (which === "bed" && m < 720) m += DAY;
    const [min, max] = limits[which];
    (which === "bed" ? setBed : setWake)(Math.max(min, Math.min(max, m)));
  };

  return (
    <div className="min-h-dvh bg-canvas px-5 py-8 text-fg sm:px-10 sm:py-12">
      <div className="mx-auto grid max-w-md gap-8 lg:max-w-4xl lg:grid-cols-[1fr_20rem] lg:items-center lg:gap-16">
        <div className="relative">
          <svg ref={dial} viewBox="0 0 300 300" className="mx-auto block w-full max-w-md select-none" aria-hidden="true">
            <circle cx="150" cy="150" r="112" fill="none" className="stroke-sunken" strokeWidth="44" />
            <path d={`M${a.x} ${a.y} A112 112 0 ${asleep > 720 ? 1 : 0} 1 ${b.x} ${b.y}`} fill="none" className="stroke-primary" strokeWidth="44" strokeLinecap="round" />
            {Array.from({ length: 24 }, (_, h) => {
              const p = at(h * 60, 78);
              return h % 6 ? <circle key={h} cx={p.x} cy={p.y} r="1.6" className="fill-fg-muted" /> : <text key={h} x={p.x} y={p.y + 4} textAnchor="middle" className="fill-fg font-display text-[12px] font-bold">{h}</text>;
            })}
            {([["bed", a], ["wake", b]] as const).map(([id, p]) => (
              <g key={id} transform={`translate(${p.x} ${p.y})`} className="cursor-grab touch-none active:cursor-grabbing" onPointerDown={drag(id)} onPointerMove={drag(id)}>
                <circle r="19" className="fill-surface" />
                {id === "bed" ? <path d="M6 5.5A8.5 8.5 0 1 1 1-8.5 7 7 0 0 0 6 5.5Z" className="fill-primary" /> : <g className="stroke-primary" strokeWidth="2.6" strokeLinecap="round"><circle r="4" className="fill-primary" />{[0, 45, 90, 135].map((r) => <path key={r} d="M0-10v1M0 9v1" transform={`rotate(${r})`} />)}</g>}
              </g>
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <h1 className="m-0 text-base font-semibold text-fg-muted">Tonight</h1>
            <p className="m-0 font-display text-2xl font-extrabold leading-tight sm:text-4xl tracking-[-0.04em] tabular-nums">{long(asleep)}</p>
          </div>
        </div>
        <div className="flex flex-col gap-8">
          {([["Lights out", bed, setBed, limits.bed], ["Up", wake, setWake, limits.wake]] as const).map(([label, value, set, [min, max]]) => (
            <div key={label} className="flex flex-col gap-3">
              <p className="m-0 flex items-baseline justify-between font-semibold">{label}<span className="font-display text-3xl font-extrabold tabular-nums">{clock(value)}</span></p>
              <Slider value={[value]} min={min} max={max} step={15} onValueChange={([v]) => set(v!)} thumbLabels={[label]} getValueText={clock} />
            </div>
          ))}
          <section aria-labelledby="week" className="flex flex-col gap-3 border-t-2 border-dashed border-line pt-6">
            <h2 id="week" className="m-0 font-display text-lg font-extrabold">Last seven nights</h2>
            <ul className="relative m-0 flex h-32 list-none items-end gap-2 p-0">
              <span aria-hidden="true" className="absolute inset-x-0 border-t-2 border-dashed border-fg-muted" style={{ bottom: `calc(1.5rem + ${(target / 10) * 6.5}rem)` }} />
              {week.map((n) => (
                <li key={n.d} className="flex flex-1 flex-col items-center">
                  <span className="sr-only">{n.d}: {long(n.h * 60)}</span>
                  <span aria-hidden="true" className={`w-full rounded-t-[6px] ${n.h >= 7 ? "bg-primary" : "bg-accent"}`} style={{ height: `${(n.h / 10) * 6.5}rem` }} />
                  <span aria-hidden="true" className="h-6 text-sm leading-6 text-fg-muted">{n.d}</span>
                </li>
              ))}
            </ul>
            <p className="m-0 text-fg-muted">The line is your {target} hours. Tuesday and Thursday ran short.</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default SleepDial;
