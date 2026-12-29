"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Button,
  ClientOnly,
  DataGrid,
  Input,
  Kanban,
  NativeSelect,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Skeleton,
  Tabs,
  TabsList,
  TabsTrigger,
  type GridColumn,
  type GridRow,
  type KanbanColumn,
} from "@yaykit/ui";

const KEY = "tables-workspace";
const STATUSES = ["New", "Printing", "Shipped", "Delivered"];

const tables: Record<string, { name: string; icon: string; columns: GridColumn[]; rows: GridRow[] }> = {
  orders: {
    name: "Orders",
    icon: "📦",
    columns: [
      { id: "order", label: "Order", width: "7rem" },
      { id: "customer", label: "Customer", width: "minmax(10rem,1.4fr)" },
      { id: "item", label: "Item", width: "minmax(10rem,1.4fr)" },
      { id: "qty", label: "Qty", type: "number", width: "6rem" },
      { id: "total", label: "Total ($)", type: "number", width: "8rem" },
      { id: "status", label: "Status", type: "select", options: STATUSES, width: "9rem" },
      { id: "due", label: "Ship by", type: "date", width: "9rem" },
      { id: "paid", label: "Paid", type: "checkbox", width: "5rem" },
    ],
    rows: [
      { id: "o1", order: "#1042", customer: "Café Lavash", item: "Round menu stickers", qty: 300, total: 180, status: "Printing", due: "2026-12-11", paid: true },
      { id: "o2", order: "#1043", customer: "Mia Chen", item: "Holo fox pack", qty: 4, total: 48, status: "New", due: "2026-12-12", paid: false },
      { id: "o3", order: "#1044", customer: "Fern Ceramics", item: "Logo labels", qty: 500, total: 210, status: "Shipped", due: "2026-12-08", paid: true },
      { id: "o4", order: "#1045", customer: "Sam Lee", item: "Moon cat", qty: 2, total: 9, status: "Delivered", due: "2026-12-04", paid: true },
      { id: "o5", order: "#1046", customer: "Crumb & Co", item: "Bakery box seals", qty: 1000, total: 320, status: "New", due: "2026-12-15", paid: false },
      { id: "o6", order: "#1047", customer: "Nora S.", item: "Sketch sticker set", qty: 10, total: 60, status: "Printing", due: "2026-12-10", paid: true },
    ],
  },
  customers: {
    name: "Customers",
    icon: "👥",
    columns: [
      { id: "name", label: "Name", width: "minmax(10rem,1.4fr)" },
      { id: "email", label: "Email", width: "minmax(12rem,1.6fr)" },
      { id: "city", label: "City", width: "9rem" },
      { id: "orders", label: "Orders", type: "number", width: "7rem" },
      { id: "type", label: "Type", type: "select", options: ["Business", "Person"], width: "8rem" },
      { id: "vip", label: "VIP", type: "checkbox", width: "5rem" },
    ],
    rows: [
      { id: "c1", name: "Café Lavash", email: "orders@cafelavash.am", city: "Yerevan", orders: 12, type: "Business", vip: true },
      { id: "c2", name: "Mia Chen", email: "mia@printhouse.am", city: "Gyumri", orders: 3, type: "Person", vip: false },
      { id: "c3", name: "Fern Ceramics", email: "hello@fern.am", city: "Dilijan", orders: 7, type: "Business", vip: true },
      { id: "c4", name: "Crumb & Co", email: "team@crumb.co", city: "Tbilisi", orders: 2, type: "Business", vip: false },
    ],
  },
};

const Tables = () => {
  const [data, setData] = useState(() => Object.fromEntries(Object.entries(tables).map(([k, t]) => [k, t.rows])) as Record<string, GridRow[]>);
  const [loaded, setLoaded] = useState(false);
  const [table, setTable] = useState("orders");
  const [view, setView] = useState("grid");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [hidden, setHidden] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setData(JSON.parse(raw));
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {}
  }, [data, loaded]);

  const t = tables[table]!;
  const rows = data[table]!;
  const shown = useMemo(() => rows.filter((r) => (!q || Object.values(r).some((v) => String(v ?? "").toLowerCase().includes(q.toLowerCase()))) && (!status || r.status === status)), [rows, q, status]);
  const cols = t.columns.filter((c) => !hidden.includes(c.id));
  // edits come back for the shown rows only; merge them into the full table
  const update = (next: GridRow[]) => setData((d) => ({ ...d, [table]: d[table]!.map((r) => next.find((n) => n.id === r.id) ?? r).concat(next.filter((n) => !d[table]!.some((r) => r.id === n.id))) }));
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
  const totals = table === "orders" ? { total: shown.reduce((a, r) => a + (Number(r.total) || 0), 0), unpaid: shown.filter((r) => !r.paid).reduce((a, r) => a + (Number(r.total) || 0), 0) } : null;

  const board: KanbanColumn[] = STATUSES.map((s) => ({ id: s, title: s, cards: shown.filter((r) => r.status === s).map((r) => ({ id: r.id, title: `${r.order} · ${r.customer}` })) }));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
        <p className="m-0 flex items-center gap-2 font-display text-lg font-extrabold"><span aria-hidden="true" className="grid size-8 place-items-center rounded-[10px] bg-success text-on-success">▦</span>Tables</p>
        <nav aria-label="Tables" className="flex gap-1">
          {Object.entries(tables).map(([k, x]) => (
            <button key={k} type="button" aria-current={table === k ? "page" : undefined} onClick={() => { setTable(k); setStatus(""); setHidden([]); setView("grid"); }} className="rounded-pill px-3 py-1.5 text-sm font-semibold outline-none hover:bg-sunken aria-[current=page]:bg-fg aria-[current=page]:text-surface focus-visible:outline-2 focus-visible:outline-focus transition-colors">
              <span aria-hidden="true">{x.icon} </span>{x.name}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex flex-1 flex-col gap-3 p-4 sm:p-6">
        <h1 className="sr-only">Tables</h1>
        <div className="flex flex-wrap items-center gap-2">
          {table === "orders" ? (
            <Tabs value={view} onValueChange={setView} className="min-w-0">
              <TabsList aria-label="View"><TabsTrigger value="grid" aria-controls="orders-view">Grid</TabsTrigger><TabsTrigger value="board" aria-controls="orders-view">Board</TabsTrigger></TabsList>
            </Tabs>
          ) : null}
          <Input type="search" aria-label={`Search ${t.name.toLowerCase()}`} placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="w-48" />
          {table === "orders" ? (
            <NativeSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
              <option value="">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </NativeSelect>
          ) : null}
          {view === "grid" ? (
            <Popover>
              <PopoverTrigger asChild><Button size="sm" variant="paper">Fields{hidden.length ? ` (${hidden.length} hidden)` : ""}</Button></PopoverTrigger>
              <PopoverContent align="start" className="w-56">
                <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                  <legend className="mb-2 text-sm font-bold">Show fields</legend>
                  {t.columns.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={!hidden.includes(c.id)} onChange={() => setHidden((h) => (h.includes(c.id) ? h.filter((x) => x !== c.id) : [...h, c.id]))} className="size-4 accent-[var(--yay-color-primary)]" />
                      {c.label}
                    </label>
                  ))}
                </fieldset>
              </PopoverContent>
            </Popover>
          ) : null}
          <span className="ms-auto text-sm text-fg-muted" role="status">{shown.length} of {rows.length} {t.name.toLowerCase()}</span>
        </div>

        <div id="orders-view" className="contents">
        {view === "grid" ? (
          <DataGrid
            label={t.name}
            columns={cols}
            rows={shown}
            onRowsChange={update}
            onAddRow={() => setData((d) => ({ ...d, [table]: [...d[table]!, { id: `r${Date.now()}`, ...(table === "orders" ? { order: `#${1042 + d[table]!.length}`, status: "New", paid: false } : {}) }] }))}
          />
        ) : (
          <Kanban
            label="Orders by status"
            columns={board}
            onColumnsChange={(cs) => {
              const where = new Map<string, string>();
              cs.forEach((c) => c.cards.forEach((k) => where.set(k.id, c.id)));
              setData((d) => ({ ...d, orders: d.orders!.map((r) => (where.has(r.id) ? { ...r, status: where.get(r.id)! } : r)) }));
            }}
          />
        )}
        </div>

        {totals ? (
          <dl className="m-0 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-1.5"><dt className="text-fg-muted">Total</dt><dd className="m-0 font-semibold tabular-nums">{money(totals.total)}</dd></div>
            <div className="flex gap-1.5"><dt className="text-fg-muted">Not paid yet</dt><dd className="m-0 font-semibold tabular-nums">{money(totals.unpaid)}</dd></div>
          </dl>
        ) : null}
        <p className="m-0 text-xs text-fg-muted">Tip: click a cell and start typing to edit. Enter saves and moves down, Tab moves right, Esc cancels.</p>
      </main>
    </div>
  );
};

const TablesPage = () => <ClientOnly fallback={<Skeleton className="m-6 h-[70dvh] rounded-card" />}><Tables /></ClientOnly>;

export default TablesPage;
