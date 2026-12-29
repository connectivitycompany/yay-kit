"use client";

import { useState } from "react";
import { Button, Slider, Switch } from "@yaykit/ui";

/* One price instead of three plans: move the slider and the receipt adds up. */
const tiers = [{ upTo: 100, each: 0.9 }, { upTo: 500, each: 0.75 }, { upTo: Infinity, each: 0.7 }];
const extras = [{ id: "foil", label: "Foil finish", each: 0.12 }, { id: "rush", label: "Print it tomorrow", flat: 25 }, { id: "wrap", label: "Pack in tens", each: 0.05 }];
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

const LiveReceipt = () => {
  const [count, setCount] = useState(250);
  const [on, setOn] = useState<string[]>([]);
  const each = tiers.find((t) => count <= t.upTo)!.each;
  const rows = [
    { label: `${count} stickers at ${money(each)}`, cost: count * each },
    ...extras.filter((x) => on.includes(x.id)).map((x) => ({ label: x.label, cost: x.flat ?? count * x.each! })),
    { label: "Postage", cost: 0 },
  ];
  const total = rows.reduce((n, r) => n + r.cost, 0);
  return (
    <section className="grid items-center gap-14 bg-success px-5 py-20 text-on-success sm:px-12 lg:grid-cols-2 lg:gap-24 lg:px-20 lg:py-28">
      <div className="flex max-w-xl flex-col gap-9">
        <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">No plans. Just a bill you can read.</h2>
        <div className="flex flex-col gap-4 rounded-card bg-surface p-6 text-fg">
          <p className="m-0 flex items-baseline justify-between gap-4 font-display text-lg font-bold"><span>How many?</span><span className="text-3xl font-extrabold tabular-nums">{count}</span></p>
          <Slider value={[count]} onValueChange={([v]) => setCount(v!)} min={50} max={1000} step={50} thumbLabels={["How many stickers"]} getValueText={(v) => `${v} stickers`} />
          <ul className="m-0 mt-2 flex list-none flex-col gap-1 border-t-2 border-dashed border-line p-0 pt-3">
            {extras.map((x) => (
              <li key={x.id}>
                <label className="flex cursor-pointer items-center justify-between gap-4 py-2 font-semibold">
                  {x.label}
                  <Switch checked={on.includes(x.id)} onCheckedChange={(v) => setOn((o) => (v ? [...o, x.id] : o.filter((i) => i !== x.id)))} />
                </label>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="w-full max-w-sm justify-self-center drop-shadow-xl lg:rotate-2">
        <div
          className="flex flex-col gap-5 bg-surface px-7 pb-12 pt-9 font-mono text-sm text-fg"
          style={{ maskImage: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg)", maskSize: "20px 100%", maskPosition: "50%" }}
        >
          <p className="m-0 text-center font-display text-2xl font-extrabold">Your order</p>
          <dl className="m-0 flex flex-col gap-2.5 border-y-2 border-dashed border-line py-4">
            {rows.map((r) => (
              <div key={r.label} className="flex items-end justify-between gap-3">
                <dt>{r.label}</dt>
                <dd className="m-0 tabular-nums">{r.cost ? money(r.cost) : "free"}</dd>
              </div>
            ))}
          </dl>
          <p className="m-0 flex items-baseline justify-between font-display text-xl font-extrabold" aria-live="polite"><span>Total</span><span className="text-3xl tabular-nums">{money(total)}</span></p>
          <Button className="font-display" asChild><a href="#order">Order these</a></Button>
        </div>
      </div>
    </section>
  );
};

export default LiveReceipt;
