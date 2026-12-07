"use client";

import { useMemo, useState } from "react";
import { Badge, Card, PowerSearch, type PowerSearchQuery } from "@yaykit/ui";

const txns = [
  { id: "1", date: "Nov 27", what: "Shop payout", category: "income", amount: 640 },
  { id: "2", date: "Nov 27", what: "Green Grocer", category: "food", amount: -42.5 },
  { id: "3", date: "Nov 26", what: "Metro card", category: "transport", amount: -30 },
  { id: "4", date: "Nov 26", what: "Paper & Vinyl Co.", category: "supplies", amount: -186 },
  { id: "5", date: "Nov 25", what: "Cinema", category: "fun", amount: -24 },
  { id: "6", date: "Nov 24", what: "Rent", category: "rent", amount: -1600 },
];
const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" }).format(n);

export default function TransactionsListBlock() {
  const [q, setQ] = useState<PowerSearchQuery>({ text: "", filters: [] });
  const rows = useMemo(
    () =>
      txns.filter((t) => {
        const cats = q.filters.filter((f) => f.key === "category").map((f) => f.value);
        return (!cats.length || cats.includes(t.category)) && t.what.toLowerCase().includes(q.text.toLowerCase());
      }),
    [q],
  );
  return (
    <Card className="w-full max-w-2xl gap-4 p-5">
      <PowerSearch label="Search transactions" onQueryChange={setQ} filters={[{ key: "category", label: "Category", values: [...new Set(txns.map((t) => t.category))] }]} />
      <ul className="m-0 flex list-none flex-col p-0" aria-live="polite">
        {rows.map((t) => (
          <li key={t.id} className="flex items-center gap-3 border-b-2 border-dashed border-line py-3 last:border-0">
            <span className="w-14 shrink-0 text-sm text-fg-muted">{t.date}</span>
            <span className="min-w-0 flex-1 truncate font-semibold">{t.what}</span>
            <Badge variant="paper" className="hidden sm:inline-flex">{t.category}</Badge>
            <span className="w-24 shrink-0 text-end font-mono font-bold tabular-nums">{money(t.amount)}</span>
          </li>
        ))}
        {!rows.length ? <li className="py-6 text-center text-fg-muted">Nothing matches.</li> : null}
      </ul>
    </Card>
  );
}
