"use client";

import { useState } from "react";
import { Button, Chart, RollingNumber } from "@yaykit/ui";

/* A shop's day. Sales print on the till roll, and everything else adds up from it. */
interface Sale { time: string; what: string; count: number; price: number }
const morning: Sale[] = [
  { time: "09:04", what: "Sourdough", count: 2, price: 6 },
  { time: "09:31", what: "Cinnamon bun", count: 6, price: 3.5 },
  { time: "10:12", what: "Flat white", count: 3, price: 4 },
  { time: "10:40", what: "Birthday cake", count: 1, price: 42 },
  { time: "11:08", what: "Sourdough", count: 3, price: 6 },
  { time: "11:55", what: "Cheese toastie", count: 4, price: 8.5 },
  { time: "12:16", what: "Cheese toastie", count: 5, price: 8.5 },
  { time: "12:48", what: "Flat white", count: 4, price: 4 },
];
const next: Sale[] = [
  { time: "13:05", what: "Cinnamon bun", count: 4, price: 3.5 },
  { time: "13:22", what: "Sourdough", count: 1, price: 6 },
  { time: "14:10", what: "Birthday cake", count: 1, price: 42 },
  { time: "14:37", what: "Flat white", count: 2, price: 4 },
  { time: "15:02", what: "Cinnamon bun", count: 8, price: 3.5 },
];
const usual = 260;
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
const cost = (s: Sale) => s.count * s.price;
const sum = (list: Sale[]) => list.reduce((n, s) => n + cost(s), 0);

const TillRoll = () => {
  const [sales, setSales] = useState(morning);
  const waiting = next[sales.length - morning.length];
  const total = sum(sales);
  const hours = Array.from({ length: 7 }, (_, i) => String(9 + i).padStart(2, "0"));
  const items = [...new Set(sales.map((s) => s.what))].map((what) => ({ what, made: sum(sales.filter((s) => s.what === what)) })).sort((a, b) => b.made - a.made);
  return (
    <div className="min-h-dvh bg-sunken px-5 py-8 text-fg sm:px-10 lg:py-12">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-16">
        <div className="flex min-w-0 flex-col gap-9">
          <header className="flex flex-col gap-1">
            <h1 className="m-0 font-display text-xl font-extrabold">Taken today</h1>
            <p className="m-0 font-display text-[clamp(3.5rem,10vw,7rem)] font-extrabold leading-none tracking-[-0.055em]"><RollingNumber value={total} format={{ style: "currency", currency: "USD" }} /></p>
            <p className="m-0 text-lg text-fg-muted">{total >= usual ? `${money(total - usual)} more than a usual Friday, and it isn't over.` : `${money(usual - total)} short of a usual Friday.`}</p>
          </header>
          <Chart type="bar" title="By the hour" xKey="hour" height={220} series={[{ key: "taken", label: "Taken" }]} valueFormat={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} data={hours.map((h) => ({ hour: `${h}:00`, taken: sum(sales.filter((s) => s.time.startsWith(h))) }))} />
          <section aria-labelledby="best" className="flex flex-col gap-4">
            <h2 id="best" className="m-0 font-display text-xl font-extrabold">What sold</h2>
            <ol className="m-0 flex list-none flex-col gap-3 p-0">
              {items.map((i) => (
                <li key={i.what} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 sm:grid-cols-[11rem_1fr_auto]">
                  <span className="font-semibold">{i.what}</span>
                  <span aria-hidden="true" className="h-4"><span className="block h-full rounded-[4px] bg-primary transition-[width] duration-500 ease-settle motion-reduce:transition-none" style={{ width: `${(i.made / items[0]!.made) * 100}%` }} /></span>
                  <span className="text-end tabular-nums">{money(i.made)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
        <section aria-labelledby="roll" className="mx-auto flex w-full max-w-sm flex-col lg:mx-0">
          <div className="relative z-1 flex items-center justify-between gap-3 rounded-[20px] bg-fg p-4 text-canvas shadow-sticker-lift">
            <h2 id="roll" className="m-0 font-display text-lg font-extrabold">Till roll</h2>
            <Button variant="sunny" size="sm" disabled={!waiting} onClick={() => waiting && setSales([...sales, waiting])}>{waiting ? "Ring up a sale" : "Closed"}</Button>
          </div>
          <div className="mx-4 bg-surface px-5 pb-10 pt-6 font-mono text-sm" style={{ maskImage: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg)", maskSize: "16px 100%", maskPosition: "50%" }}>
            <ol reversed className="m-0 flex list-none flex-col p-0">
              {[...sales].reverse().map((s) => (
                <li key={s.time} className="grid grid-cols-[auto_1fr_auto] gap-x-3 border-b border-dashed border-line py-2.5 transition-[opacity,translate] duration-500 ease-settle starting:-translate-y-4 starting:opacity-0 motion-reduce:transition-none">
                  <span className="text-fg-muted">{s.time}</span>
                  <span>{s.count} × {s.what}</span>
                  <span className="text-end tabular-nums">{money(cost(s))}</span>
                </li>
              ))}
            </ol>
            <p role="status" className="m-0 flex justify-between pt-4 text-base font-bold"><span>{sales.length} sales</span><span className="tabular-nums">{money(total)}</span></p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default TillRoll;
