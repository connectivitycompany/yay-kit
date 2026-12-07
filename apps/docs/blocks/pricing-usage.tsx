"use client";

import { useState } from "react";
import { Button, Card, RollingNumber, Slider } from "@yaykit/ui";

const price = (n: number) => (n <= 100 ? 0.6 : n <= 500 ? 0.45 : n <= 2000 ? 0.32 : 0.24);

export default function PricingUsageBlock() {
  const [qty, setQty] = useState(250);
  const unit = price(qty);
  return (
    <section aria-labelledby="pu-title" className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <h2 id="pu-title" className="m-0 text-center font-display text-4xl font-extrabold tracking-[-0.04em]">Pay for what you print</h2>
      <Card className="gap-6 p-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="m-0 text-sm text-fg-muted">Stickers</p>
            <p className="m-0 font-display text-4xl font-extrabold tabular-nums">{qty.toLocaleString("en-US")}</p>
          </div>
          <div className="text-end">
            <p className="m-0 text-sm text-fg-muted">Total</p>
            <RollingNumber key={qty} value={Math.round(qty * unit)} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="font-display text-4xl font-extrabold text-primary" />
          </div>
        </div>
        <Slider aria-label="How many stickers" min={50} max={5000} step={50} value={[qty]} onValueChange={(v) => setQty(v[0] ?? 50)} />
        <p className="m-0 text-sm text-fg-muted">${unit.toFixed(2)} each — the more you print, the less each costs.</p>
        <Button size="lg">Order {qty.toLocaleString("en-US")} stickers</Button>
      </Card>
    </section>
  );
}
