"use client";

import { useState } from "react";
import { SegmentedControl } from "@yaykit/ui";

/* What it connects to, drawn as a metro map. Pick a line to follow it. */
const lines = [
  { id: "sell", name: "Selling", tone: "var(--yay-chart-1)", path: "M30 80H210L300 170H560", ride: "An order comes in anywhere and the stock count drops everywhere.", stops: [{ x: 70, y: 80, name: "Web shop" }, { x: 170, y: 80, name: "Market till" }, { x: 390, y: 170, name: "Instagram", low: true }, { x: 510, y: 170, name: "Wholesale", low: true }] },
  { id: "send", name: "Sending", tone: "var(--yay-chart-2)", path: "M30 260H210L300 170L400 70H560", ride: "Labels print in the order you packed the shelf.", stops: [{ x: 70, y: 260, name: "Post office", low: true }, { x: 175, y: 260, name: "Courier", low: true }, { x: 430, y: 70, name: "Label printer" }, { x: 535, y: 70, name: "Tracking", low: true }] },
  { id: "count", name: "Counting", tone: "var(--yay-chart-4)", path: "M300 30V290H560", ride: "Every sale and every stamp ends up in the books by itself.", stops: [{ x: 300, y: 60, name: "Bank", side: true }, { x: 300, y: 245, name: "Tax", side: true }, { x: 420, y: 290, name: "Accountant" }, { x: 520, y: 290, name: "Reports" }] },
];

const MetroMap = () => {
  const [on, setOn] = useState("all");
  const line = lines.find((l) => l.id === on);
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="m-0 max-w-[11em] font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em] text-balance">Every tool you use, one change away</h2>
          <SegmentedControl aria-label="Line" value={on} onValueChange={setOn} options={[{ value: "all", label: "All" }, ...lines.map((l) => ({ value: l.id, label: l.name }))]} />
        </div>
        <div tabIndex={0} role="group" aria-label="The map" className="overflow-x-auto rounded-[28px] border-2 border-line bg-surface p-4 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus sm:p-8">
          <svg aria-hidden="true" viewBox="0 0 590 320" className="block w-full min-w-[34rem]" fill="none">
            {lines.map((l) => (
              <g key={l.id} opacity={on === "all" || on === l.id ? 1 : 0.18} style={{ transition: "opacity 300ms" }}>
                <path d={l.path} stroke={l.tone} strokeWidth="13" strokeLinejoin="round" strokeLinecap="round" />
                {l.stops.map((s) => (
                  <g key={s.name}>
                    <circle cx={s.x} cy={s.y} r="7.5" className="fill-surface stroke-fg" strokeWidth="3.5" />
                    <text x={s.x + ("side" in s ? 20 : 0)} y={s.y + ("side" in s ? 6 : "low" in s ? 33 : -20)} textAnchor={"side" in s ? "start" : "middle"} className="fill-fg text-[16px] font-bold">{s.name}</text>
                  </g>
                ))}
              </g>
            ))}
            <circle cx="300" cy="170" r="19" className="fill-surface stroke-fg" strokeWidth="6" />
            <text x="272" y="176" textAnchor="end" className="fill-fg font-display text-[20px] font-extrabold">You</text>
          </svg>
        </div>
        <p role="status" className="m-0 min-h-[3.5rem] text-xl">{line ? line.ride : "Three lines, twelve stops, and you're where they all meet."}</p>
        <ul className="sr-only">{lines.map((l) => <li key={l.id}>{l.name}: {l.stops.map((s) => s.name).join(", ")}</li>)}</ul>
      </div>
    </section>
  );
};

export default MetroMap;
