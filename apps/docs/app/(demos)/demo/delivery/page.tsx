"use client";

import { useEffect, useRef, useState } from "react";
import { Avatar, AvatarFallback, Button, ClientOnly, OrderTracker, PinMap, Rating, Skeleton, toast } from "@yaykit/ui";

const route = [{ x: 18, y: 24 }, { x: 30, y: 26 }, { x: 34, y: 44 }, { x: 52, y: 47 }, { x: 58, y: 66 }, { x: 76, y: 70 }, { x: 82, y: 82 }];
const steps = [
  { id: "placed", label: "Order placed", description: "Lemon Café has your order." },
  { id: "cooking", label: "Being made", description: "2 lahmajo, 1 flat white." },
  { id: "pickup", label: "Picked up", description: "David is on a scooter." },
  { id: "near", label: "Nearly there", description: "Two minutes away." },
  { id: "done", label: "Delivered", description: "Left at the door, as you asked." },
];
const TOTAL = 90; // demo seconds for the whole trip

const Tracking = () => {
  const [t, setT] = useState(0);
  const [fast, setFast] = useState(false);
  const [rated, setRated] = useState<number | null>(null);
  const [tip, setTip] = useState<number | null>(null);
  const start = useRef(new Date());

  useEffect(() => {
    if (t >= TOTAL) return;
    const id = setInterval(() => setT((x) => Math.min(TOTAL, x + (fast ? 6 : 1))), 1000);
    return () => clearInterval(id);
  }, [t, fast]);

  const step = t < 8 ? 0 : t < 25 ? 1 : t < 70 ? 2 : t < TOTAL ? 3 : 4;
  const ride = Math.max(0, Math.min(1, (t - 25) / (TOTAL - 25)));
  const minsLeft = Math.max(0, Math.ceil(((TOTAL - t) / TOTAL) * 24));
  const eta = new Date(start.current.getTime() + 24 * 60_000);
  const hhmm = (d: Date) => new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(d);
  const delivered = step === 4;
  const courier = (() => {
    const pts = route;
    const segs = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i]!.x, p.y - pts[i]!.y));
    let d = segs.reduce((a, b) => a + b, 0) * ride;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i]!) { const k = d / segs[i]!; return { x: pts[i]!.x + (pts[i + 1]!.x - pts[i]!.x) * k, y: pts[i]!.y + (pts[i + 1]!.y - pts[i]!.y) * k }; }
      d -= segs[i]!;
    }
    return pts[pts.length - 1]!;
  })();

  return (
    <main className="mx-auto grid max-w-6xl gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <h1 className="sr-only">Track your order</h1>
      <section aria-label="Map" className="relative">
        <PinMap
          label="Delivery map"
          className="h-[45dvh] lg:h-[calc(100dvh-2rem)]"
          seed={3}
          route={route}
          routeProgress={ride}
          pins={[
            { id: "shop", x: route[0]!.x, y: route[0]!.y, label: "🍋", name: "Lemon Café, where your order is from", tone: "place" },
            { id: "home", x: route[route.length - 1]!.x, y: route[route.length - 1]!.y, label: "🏠", name: "Your address, 12 Abovyan St", tone: "home" },
            ...(step >= 2 && !delivered ? [{ id: "courier", x: courier.x, y: courier.y, label: "🛵", name: `David, your courier, ${minsLeft} minutes away`, tone: "courier" as const }] : []),
          ]}
        />
        <Button variant="paper" size="sm" className="absolute end-3 top-3" aria-pressed={fast} onClick={() => setFast((f) => !f)}>{fast ? "Normal speed" : "⏩ Speed up demo"}</Button>
      </section>

      <aside aria-label="Your order" className="flex flex-col gap-4">
        <OrderTracker
          steps={steps.map((s, i) => ({ ...s, time: i <= step ? hhmm(new Date(start.current.getTime() + [0, 1, 6, 20, 24][i]! * 60_000)) : undefined }))}
          current={step}
          status={delivered ? "done" : "active"}
          headline={delivered ? "Delivered — enjoy!" : step >= 2 ? `Arriving in about ${minsLeft} min` : `Arriving around ${hhmm(eta)}`}
          className="rounded-card border-2 border-line bg-surface p-4"
        />

        {step >= 2 ? (
          <section aria-label="Your courier" className="flex items-center gap-3 rounded-card border-2 border-line bg-surface p-4">
            <Avatar><AvatarFallback>DM</AvatarFallback></Avatar>
            <div className="flex min-w-0 flex-1 flex-col text-sm">
              <strong>David M.</strong>
              <span className="text-fg-muted">★ 4.9 · Blue scooter · 34 AB 512</span>
            </div>
            <Button size="icon" variant="paper" onClick={() => toast("Calling David… (demo)")}><span aria-hidden="true">📞</span><span className="sr-only">Call David</span></Button>
            <Button size="icon" variant="paper" onClick={() => toast("Message sent: “Code 1234 for the gate”")}><span aria-hidden="true">💬</span><span className="sr-only">Message David</span></Button>
          </section>
        ) : null}

        {delivered ? (
          <section aria-labelledby="rate" className="flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-4">
            <h2 id="rate" className="m-0 text-base font-bold">How was it?</h2>
            <Rating aria-label="Rate your delivery" value={rated ?? 0} onValueChange={setRated} />
            <div role="group" aria-label="Tip David" className="flex flex-wrap gap-2">
              {[0, 1, 2, 3].map((v) => (
                <button key={v} type="button" aria-pressed={tip === v} onClick={() => setTip(v)} className="rounded-pill border-2 border-line px-3 py-1 text-sm font-semibold outline-none aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-canvas focus-visible:outline-2 focus-visible:outline-focus">{v === 0 ? "No tip" : `€${v}`}</button>
              ))}
            </div>
            <Button disabled={rated === null} onClick={() => toast.success(tip ? `Thanks! David gets the whole €${tip}.` : "Thanks for rating!")}>Send</Button>
          </section>
        ) : null}

        <section aria-labelledby="sum" className="flex flex-col gap-2 rounded-card border-2 border-line bg-surface p-4 text-sm">
          <h2 id="sum" className="m-0 text-base font-bold">Lemon Café · #4821</h2>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            <li className="flex justify-between"><span>2× Lahmajo</span><span className="tabular-nums">€9.00</span></li>
            <li className="flex justify-between"><span>1× Flat white · oat</span><span className="tabular-nums">€3.80</span></li>
            <li className="flex justify-between text-fg-muted"><span>Delivery</span><span className="tabular-nums">€1.90</span></li>
            <li className="flex justify-between border-t border-line pt-1 font-bold"><span>Paid</span><span className="tabular-nums">€14.70</span></li>
          </ul>
          <p className="m-0 text-fg-muted">To 12 Abovyan St, flat 7 · “Leave at the door”</p>
          {!delivered && step < 2 ? <Button variant="ghost" className="self-start" onClick={() => toast("Cancel requests go to the café first (demo)")}>Cancel order</Button> : null}
          <Button variant="ghost" className="self-start" onClick={() => toast("Help chat opened (demo)")}>Get help</Button>
        </section>
      </aside>
    </main>
  );
};

const DeliveryPage = () => <ClientOnly fallback={<Skeleton className="m-4 h-[80dvh] rounded-card" />}><Tracking /></ClientOnly>;

export default DeliveryPage;
