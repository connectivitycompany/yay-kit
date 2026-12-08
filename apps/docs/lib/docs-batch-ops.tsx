"use client";

import { useEffect, useState } from "react";
import { LogViewer, OrderTicket, type LogLine, type TicketItem } from "@yaykit/ui";
import type { ComponentDoc } from "./doc-types";

const base = new Date(2026, 11, 7, 9, 41, 0);
const seed: LogLine[] = [
  { id: "1", at: new Date(base.getTime()), level: "info", source: "GET /v1/menu", message: "200 OK · 38 ms" },
  { id: "2", at: new Date(base.getTime() + 1200), level: "debug", source: "worker", message: "cache hit menu:v42" },
  { id: "3", at: new Date(base.getTime() + 2600), level: "warn", source: "POST /v1/orders", message: "429 Rate limited · key sk_test_…9f2c", meta: { limit: "100/min", remaining: 0 } },
  { id: "4", at: new Date(base.getTime() + 4100), level: "info", source: "POST /v1/orders", message: "201 Created · 112 ms" },
  { id: "5", at: new Date(base.getTime() + 5300), level: "error", source: "POST /v1/payments", message: "500 Internal error · 1004 ms", meta: { requestId: "req_8k2", error: "ConnectionTimeout" } },
];

const LogDemo = () => {
  const [lines, setLines] = useState(seed);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setLines((ls) => [...ls, { id: String(ls.length + 1), at: new Date(), level: Math.random() > 0.85 ? "warn" : "info", source: "GET /v1/orders", message: `200 OK · ${Math.round(30 + Math.random() * 90)} ms` }]), 1000);
    return () => clearInterval(t);
  }, [paused]);
  return <LogViewer className="h-72 w-full" title="Requests" live paused={paused} onPausedChange={setPaused} lines={lines} locale="en-GB" />;
};

const TicketDemo = () => {
  const [items, setItems] = useState<TicketItem[]>([
    { qty: 2, name: "Lahmajo", mods: ["No onion"] },
    { qty: 1, name: "Flat white", mods: ["Oat milk"], done: true },
    { qty: 1, name: "Gata" },
  ]);
  const now = new Date(2026, 11, 7, 12, 0);
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <OrderTicket number="42" where="Dine in · Table 7" note="Birthday — candle on the gata" placed={new Date(now.getTime() - 6 * 60_000)} now={now} items={items} onToggleItem={(i) => setItems((it) => it.map((x, j) => (j === i ? { ...x, done: !x.done } : x)))} onBump={() => {}} />
      <OrderTicket number="39" where="Takeaway" placed={new Date(now.getTime() - 17 * 60_000)} now={now} items={[{ qty: 3, name: "Khachapuri" }]} onBump={() => {}} />
    </div>
  );
};

export const opsDocs: Record<string, ComponentDoc> = {
  "log-viewer": {
    importLine: `import { LogViewer, type LogLine } from "@yaykit/ui";`,
    sections: [{ id: "live", title: "Live logs", description: "Press Resume to stream. Filter levels, search, open a line for its details.", code: `<LogViewer title="Requests" live paused={paused} onPausedChange={setPaused} lines={lines} />`, render: () => <LogDemo />, align: "start" }],
    a11y: [
      "role=\"log\" with aria-live off — new lines are never read out one by one; a status line gives the count and errors.",
      "It follows new lines only while you're at the bottom, so scrolling up to read isn't interrupted.",
      "Levels are shown as words (Info, Warning, Error), not colour alone; the level filters are toggle buttons.",
      "Lines with details are buttons with aria-expanded.",
    ],
    props: [
      { name: "lines", type: "LogLine[]", description: "{ id, at, level, message, source?, meta? }." },
      { name: "live / paused / onPausedChange", type: "boolean", description: "Shows Live and a Pause / Resume button." },
      { name: "title", type: "string", description: "Default “Logs”." },
      { name: "max", type: "number", description: "Most lines drawn (newest kept). Default 500." },
    ],
  },
  "order-ticket": {
    importLine: `import { OrderTicket } from "@yaykit/ui";`,
    sections: [{ id: "kds", title: "Kitchen display", description: "Tap an item to cross it off. Green, then amber at 8 minutes, red and “Late” at 15.", code: `<OrderTicket number="42" where="Dine in · Table 7" placed={placedAt} now={now} items={items} onToggleItem={toggle} onBump={bump} />`, render: () => <TicketDemo />, align: "start" }],
    a11y: [
      "An article named “Order 42, Dine in · Table 7, 6 minutes” — and “late” when it is.",
      "Late is said in words (⚠ Late) as well as red.",
      "Items are toggle buttons (aria-pressed); changes to an item are listed under it.",
    ],
    props: [
      { name: "number / where / note", type: "string", description: "What the cook reads first." },
      { name: "items", type: "{ qty, name, mods?, done? }[]", description: "The lines on the ticket." },
      { name: "placed / now", type: "Date", description: "Pass one ticking now to all tickets so they share a clock." },
      { name: "warnAfter / lateAfter", type: "number", description: "Minutes. Default 8 and 15." },
      { name: "onToggleItem / onBump", type: "function", description: "Cross off an item; clear the ticket." },
    ],
  },
};
