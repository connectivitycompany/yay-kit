"use client";

import { useState } from "react";
import { Badge, Button, Card, SegmentedControl } from "@yaykit/ui";

const plans = [
  { name: "Doodle", monthly: 0, blurb: "For trying things out.", features: ["10 designs", "Matte finish", "Community help"], cta: "Start free" },
  { name: "Holo", monthly: 12, blurb: "For small shops.", features: ["Unlimited designs", "Holo + matte", "Priority printing", "Order tracking"], cta: "Go Holo", popular: true },
  { name: "Studio", monthly: 39, blurb: "For teams and brands.", features: ["Everything in Holo", "Custom shapes", "5 team seats", "Brand kit"], cta: "Talk to us" },
];

export default function PricingBlock() {
  const [period, setPeriod] = useState("monthly");
  const yearly = period === "yearly";
  const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  return (
    <section aria-labelledby="pricing-title" className="flex w-full flex-col items-center gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <h2 id="pricing-title" className="m-0 font-display text-4xl font-extrabold tracking-[-0.04em]">Pick your pack</h2>
        <p className="m-0 max-w-md text-fg-muted">Simple prices. Cancel any time. Yearly plans get 2 months free.</p>
        <SegmentedControl
          aria-label="Billing period"
          value={period}
          onValueChange={setPeriod}
          options={[
            { value: "monthly", label: "Monthly" },
            { value: "yearly", label: "Yearly −17%" },
          ]}
        />
      </div>
      <ul className="m-0 grid w-full list-none gap-6 p-0 md:grid-cols-3">
        {plans.map((p) => {
          const price = yearly ? Math.round((p.monthly * 10) / 12) : p.monthly;
          return (
            <li key={p.name} className="flex">
              <Card tilt={p.popular ? "left" : "none"} className={`w-full ${p.popular ? "border-primary md:-translate-y-3" : ""}`}>
                <div className="flex items-center justify-between">
                  <h3 className="m-0 font-display text-xl font-extrabold">{p.name}</h3>
                  {p.popular ? <Badge variant="tomato" tilt="right">Most loved</Badge> : null}
                </div>
                <p className="m-0 text-sm text-fg-muted">{p.blurb}</p>
                <p className="m-0 flex items-baseline gap-1">
                  <span className="font-display text-5xl font-extrabold tracking-[-0.04em]">{fmt.format(price)}</span>
                  <span className="text-sm text-fg-muted">/ month{yearly && p.monthly ? ", billed yearly" : ""}</span>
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
          );
        })}
      </ul>
    </section>
  );
}
