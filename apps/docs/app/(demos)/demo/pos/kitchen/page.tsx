"use client";

import { useEffect, useState } from "react";
import { Button, ClientOnly, OrderTicket, Skeleton, toast } from "@yaykit/ui";
import { KITCHEN_KEY, readOrders, writeOrders, type KitchenOrder } from "../_lib/store";

const Kitchen = () => {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [now, setNow] = useState(() => new Date());
  const [bumped, setBumped] = useState<KitchenOrder[]>([]);

  useEffect(() => {
    setOrders(readOrders());
    const onStorage = (e: StorageEvent) => {
      if (e.key === KITCHEN_KEY) {
        setOrders(readOrders());
        toast("🔔 New order");
      }
    };
    window.addEventListener("storage", onStorage);
    const t = setInterval(() => setNow(new Date()), 10_000);
    return () => { window.removeEventListener("storage", onStorage); clearInterval(t); };
  }, []);
  const save = (o: KitchenOrder[]) => { setOrders(o); writeOrders(o); };

  return (
    <main className="flex min-h-dvh flex-col gap-4 bg-[#111312] p-4 text-white">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="m-0 font-display text-2xl font-extrabold">Kitchen · {orders.length} open</h1>
        <div className="flex items-center gap-3">
          <span className="font-mono text-xl tabular-nums" aria-label="Time now">{new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit" }).format(now)}</span>
          <Button size="sm" variant="paper" disabled={!bumped.length} onClick={() => { const last = bumped.at(-1)!; setBumped((b) => b.slice(0, -1)); save([...orders, last]); }}>↶ Recall last</Button>
        </div>
      </header>
      {orders.length === 0 ? <p className="m-0 py-20 text-center text-xl text-white/60">All caught up 🎉</p> : null}
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] items-start gap-4 p-0">
        {[...orders].sort((a, b) => +new Date(a.placed) - +new Date(b.placed)).map((o) => (
          <li key={o.id}>
            <OrderTicket
              number={o.number}
              where={o.where}
              note={o.note}
              placed={new Date(o.placed)}
              now={now}
              items={o.items}
              onToggleItem={(i) => save(orders.map((x) => (x.id === o.id ? { ...x, items: x.items.map((it, k) => (k === i ? { ...it, done: !it.done } : it)) } : x)))}
              onBump={() => { setBumped((b) => [...b, o]); save(orders.filter((x) => x.id !== o.id)); toast.success(`#${o.number} is ready`); }}
            />
          </li>
        ))}
      </ul>
    </main>
  );
};

const KitchenPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Kitchen /></ClientOnly>;

export default KitchenPage;
