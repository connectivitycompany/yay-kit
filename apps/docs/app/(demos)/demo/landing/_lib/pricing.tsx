"use client";

import { useState } from "react";
import { Badge, Button, Card, SegmentedControl } from "@yaykit/ui";
import { plans } from "./content";

export const Pricing = () => {
  const [period, setPeriod] = useState("monthly");
  const yearly = period === "yearly";
  const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return (
    <div className="flex flex-col items-center gap-8">
      <SegmentedControl
        aria-label="Billing period"
        value={period}
        onValueChange={setPeriod}
        options={[
          { value: "monthly", label: "Monthly" },
          { value: "yearly", label: "Yearly −17%" },
        ]}
      />
      <ul className="m-0 grid w-full list-none gap-6 p-0 md:grid-cols-3">
        {plans.map((p) => (
          <li key={p.name} className="flex">
            <Card tilt={p.popular ? "left" : "none"} className={`w-full ${p.popular ? "md:-translate-y-3" : ""}`}>
              <div className="flex items-center justify-between">
                <h3 className="m-0 font-display text-xl font-extrabold">{p.name}</h3>
                {p.popular ? <Badge variant="tomato" tilt="right">Most loved</Badge> : null}
              </div>
              <p className="m-0 text-sm text-fg-muted">{p.blurb}</p>
              <p className="m-0 flex items-baseline gap-1">
                <span className="font-display text-5xl font-extrabold tracking-[-0.04em]">{fmt.format(yearly ? Math.round((p.price * 10) / 12) : p.price)}</span>
                <span className="text-sm text-fg-muted">/ month</span>
              </p>
              <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-0 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-success text-[11px] font-bold text-on-success">✓</span>
                    {f}
                  </li>
                ))}
              </ul>
              <Button variant={p.popular ? "solid" : "paper"} className="w-full">{p.cta}</Button>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  );
};
