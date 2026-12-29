"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button, Card, OrderTracker, toast } from "@yaykit/ui";
import { useCart } from "../_lib/cart";
import { BASE, cafe, money } from "../_lib/config";

const steps = [
  { id: "got", label: "Order received", description: "The kitchen has your order." },
  { id: "making", label: "Being made", description: "Your barista and cook are on it." },
  { id: "ready", label: "On its way", description: "Coming to your table now." },
  { id: "served", label: "Enjoy!", description: "Served at your table." },
];
const STEP_SECONDS = 8; // demo pace; a real app listens to the kitchen

const OrderPage = () => {
  const { order } = useCart();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!order) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-16 sm:px-6">
        <h1 className="m-0 font-display text-3xl font-extrabold">No order yet</h1>
        <Button asChild className="self-start"><Link href={BASE}>See the menu</Link></Button>
      </main>
    );
  }

  const elapsed = Math.max(0, (now - order.placedAt) / 1000);
  const current = Math.min(steps.length - 1, Math.floor(elapsed / STEP_SECONDS));
  const done = current === steps.length - 1;
  const minutes = (steps.length - 1 - current) * 4; // a rough estimate: ~4 minutes per step
  const time = (i: number) => (i <= current ? new Intl.DateTimeFormat(cafe.locale, { hour: "numeric", minute: "2-digit" }).format(order.placedAt + i * STEP_SECONDS * 1000) : undefined);

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6">
      <div>
        <p className="m-0 text-sm font-semibold text-fg-muted">{cafe.name} · Table {cafe.table}</p>
        <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">Order {order.id}</h1>
      </div>
      <Card className="p-6">
        <OrderTracker
          steps={steps.map((s, i) => ({ ...s, time: time(i) }))}
          current={current}
          status={done ? "done" : "active"}
          headline={done ? "Served — enjoy!" : `About ${minutes} min`}
        />
      </Card>
      <Card className="p-5">
        <h2 className="m-0 mb-2 font-display text-lg font-extrabold">What you ordered</h2>
        <ul className="m-0 flex list-none flex-col p-0">
          {order.lines.map((l) => (
            <li key={l.key} className="flex justify-between gap-3 border-b-2 border-dashed border-line py-2 last:border-0">
              <span>{l.quantity} × {l.name}{l.summary ? <span className="text-fg-muted"> · {l.summary}</span> : null}</span>
              <span className="tabular-nums">{money.format(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-3 flex justify-between font-semibold"><span>Total</span><span className="tabular-nums">{money.format(order.total)}</span></p>
      </Card>
      <div className="flex flex-wrap gap-3">
        <Button variant="paper" onClick={() => toast("A waiter is on the way to table " + cafe.table)}>Call a waiter</Button>
        <Button asChild variant="ghost"><Link href={BASE}>Order something else</Link></Button>
      </div>
    </main>
  );
};

export default OrderPage;
