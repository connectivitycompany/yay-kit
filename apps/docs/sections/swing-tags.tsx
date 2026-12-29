"use client";

import { useState } from "react";
import { Button, RollingNumber, SegmentedControl } from "@yaykit/ui";

/* Three prices on swing tags, hung from one rail. */
const plans = [
  { name: "Market stall", month: 0, year: 0, line: "One shop, up to 20 orders a month.", points: ["Order page", "Packing slips", "Email help"], cta: "Start free", tone: "bg-surface text-fg", hang: "-rotate-2", string: "h-16", button: "solid" as const },
  { name: "Corner shop", month: 18, year: 15, line: "Everything a full-time shop needs.", points: ["Unlimited orders", "Labels and tracking", "Stock in three places"], cta: "Try it for 14 days", tone: "bg-primary text-on-primary", hang: "rotate-1", string: "h-16 md:h-28", button: "sunny" as const },
  { name: "High street", month: 52, year: 44, line: "For a team with keys and opinions.", points: ["Ten logins", "Your own domain", "A person who picks up"], cta: "Try it for 14 days", tone: "bg-surface text-fg", hang: "-rotate-1", string: "h-16 md:h-20", button: "solid" as const },
];

const SwingTags = () => {
  const [billing, setBilling] = useState("month");
  return (
    <section className="overflow-hidden bg-canvas px-5 pb-20 pt-16 text-fg sm:px-12 lg:pb-28 lg:pt-20">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <h2 className="m-0 max-w-[10em] font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">Turn the tag over, it&apos;s the same price</h2>
          <SegmentedControl aria-label="Pay by" className="self-start md:self-auto" value={billing} onValueChange={setBilling} options={[{ value: "month", label: "Monthly" }, { value: "year", label: "Yearly" }]} />
        </div>
        <div>
          <div aria-hidden="true" className="h-3 rounded-full bg-fg" />
          <ul className="m-0 grid list-none gap-10 p-0 md:grid-cols-3 md:gap-6">
            {plans.map((p) => (
              <li key={p.name} className={`flex origin-top flex-col items-center transition-[rotate] duration-500 ease-pop hover:rotate-0 motion-reduce:transition-none ${p.hang}`}>
                <span aria-hidden="true" className={`-mb-6 w-0.5 bg-fg-muted ${p.string}`} />
                <div className={`flex w-full flex-1 flex-col gap-5 rounded-b-[24px] rounded-t-[64px] border-(length:--yay-edge-width) border-edge p-7 pt-4 shadow-sticker ${p.tone}`}>
                  <span aria-hidden="true" className="size-6 self-center rounded-full border-4 border-current bg-canvas" />
                  <div className="flex flex-col gap-1">
                    <h3 className="m-0 font-display text-2xl font-extrabold">{p.name}</h3>
                    <p className="m-0">{p.line}</p>
                  </div>
                  <p className="m-0 flex items-baseline gap-1.5">
                    <RollingNumber className="font-display text-6xl font-extrabold tracking-[-0.05em]" value={billing === "year" ? p.year : p.month} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} locale="en-US" />
                    <span>a month</span>
                  </p>
                  <ul className="m-0 flex list-none flex-col gap-2 border-t-2 border-dashed border-current/40 p-0 pt-4">
                    {p.points.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                  <Button variant={p.button} className="mt-auto" asChild><a href="#start">{p.cta}<span className="sr-only">, {p.name}</span></a></Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default SwingTags;
