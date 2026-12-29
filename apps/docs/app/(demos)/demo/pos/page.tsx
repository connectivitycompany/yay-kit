"use client";

import { useState } from "react";
import { Button, ClientOnly, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Skeleton, toast } from "@yaykit/ui";
import { TAX, products, readOrders, writeOrders, type Product } from "./_lib/store";

interface Line { key: string; product: Product; qty: number; mods: string[] }
const money = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency: "EUR" }).format(n);

const Till = () => {
  const [cat, setCat] = useState("Coffee");
  const [lines, setLines] = useState<Line[]>([]);
  const [type, setType] = useState<"Dine in" | "Takeaway">("Dine in");
  const [table, setTable] = useState("7");
  const [modsFor, setModsFor] = useState<Product | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [pay, setPay] = useState<null | "choose" | "card" | "cash" | "done">(null);
  const [tendered, setTendered] = useState("");
  const [number, setNumber] = useState(41);

  const sub = lines.reduce((a, l) => a + l.product.price * l.qty, 0);
  const tax = sub * TAX;
  const total = sub + tax;
  const cats = [...new Set(products.map((p) => p.cat))];
  const add = (p: Product, mods: string[] = []) => {
    const key = `${p.id}|${mods.sort().join(",")}`;
    setLines((ls) => (ls.some((l) => l.key === key) ? ls.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { key, product: p, qty: 1, mods }]));
  };
  const change = (key: string, d: number) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0));

  const send = (method: string) => {
    const order = { id: `o${Date.now()}`, number: String(number), where: type === "Dine in" ? `Dine in · Table ${table}` : "Takeaway", placed: new Date().toISOString(), items: lines.map((l) => ({ qty: l.qty, name: l.product.name, mods: l.mods.length ? l.mods : undefined })) };
    writeOrders([...readOrders(), order]);
    setPay("done");
    toast.success(`Order #${number} paid by ${method} and sent to the kitchen`);
  };
  const newOrder = () => { setLines([]); setPay(null); setTendered(""); setNumber((n) => n + 1); };

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:flex-row">
      <main className="flex min-w-0 flex-1 flex-col gap-4 p-4 lg:overflow-y-auto">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 flex items-center gap-2 font-display text-xl font-extrabold"><span aria-hidden="true">🍋</span>Lemon Café · Till</p>
          <a href="/demo/pos/kitchen" target="_blank" rel="noreferrer" className="rounded-pill border-2 border-line px-3 py-1.5 text-sm font-semibold no-underline hover:border-fg transition-colors">Open kitchen screen ↗</a>
        </header>
        <div role="tablist" aria-label="Menu" className="flex gap-2">
          {cats.map((c) => (
            <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className="rounded-pill border-2 border-line px-4 py-2 font-semibold outline-none aria-selected:border-fg aria-selected:bg-fg aria-selected:text-surface focus-visible:outline-2 focus-visible:outline-focus">{c}</button>
          ))}
        </div>
        <div role="tabpanel" aria-label={cat}>
        <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-3 p-0">
          {products.filter((p) => p.cat === cat).map((p) => (
            <li key={p.id} className="flex flex-col rounded-card border-2 border-line bg-surface">
              <button type="button" onClick={() => add(p)} className="flex flex-1 flex-col items-center gap-1 rounded-t-[inherit] p-4 outline-none hover:bg-sunken focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-focus transition-colors">
                <span aria-hidden="true" className="text-4xl">{p.emoji}</span>
                <span className="font-semibold">{p.name}</span>
                <span className="text-sm text-fg-muted tabular-nums">{money(p.price)}</span>
              </button>
              {p.mods ? <button type="button" onClick={() => { setModsFor(p); setPicked([]); }} className="border-t border-line py-1.5 text-xs font-semibold text-fg-muted outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">Options…<span className="sr-only"> for {p.name}</span></button> : null}
            </li>
          ))}
        </ul>
        </div>
      </main>

      <aside aria-label={`Order #${number}`} className="flex w-full flex-col gap-3 border-t border-line bg-surface p-4 lg:w-[24rem] lg:border-s lg:border-t-0">
        <div className="flex items-center justify-between gap-2">
          <h1 className="m-0 font-display text-xl font-extrabold">Order #{number}</h1>
          <div role="radiogroup" aria-label="Order type" className="flex rounded-pill bg-sunken p-1">
            {(["Dine in", "Takeaway"] as const).map((t) => <button key={t} type="button" role="radio" aria-checked={type === t} onClick={() => setType(t)} className="rounded-pill px-3 py-1 text-sm font-semibold outline-none aria-checked:bg-surface aria-checked:shadow-sticker focus-visible:outline-2 focus-visible:outline-focus">{t}</button>)}
          </div>
        </div>
        {type === "Dine in" ? (
          <label className="flex items-center gap-2 text-sm font-semibold">Table
            <input value={table} onChange={(e) => setTable(e.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" className="h-9 w-16 rounded-[10px] border-2 border-line bg-canvas px-2 text-center" />
          </label>
        ) : null}
        <ul className="m-0 flex min-h-24 flex-1 list-none flex-col gap-1 overflow-y-auto p-0">
          {lines.length === 0 ? <li className="py-6 text-center text-fg-muted">Tap items to add them.</li> : null}
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-2 rounded-[12px] px-2 py-2 hover:bg-sunken/60 transition-colors">
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{l.product.name}</span>
                {l.mods.length ? <span className="block text-xs text-fg-muted">{l.mods.join(", ")}</span> : null}
              </span>
              <button type="button" aria-label={`One less ${l.product.name}`} onClick={() => change(l.key, -1)} className="grid size-8 place-items-center rounded-full border-2 border-line font-bold outline-none hover:border-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">−</button>
              <span className="w-6 text-center font-semibold tabular-nums" aria-label={`${l.qty} ${l.product.name}`}>{l.qty}</span>
              <button type="button" aria-label={`One more ${l.product.name}`} onClick={() => change(l.key, 1)} className="grid size-8 place-items-center rounded-full border-2 border-line font-bold outline-none hover:border-fg focus-visible:outline-2 focus-visible:outline-focus transition-colors">+</button>
              <span className="w-16 text-end tabular-nums">{money(l.product.price * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="m-0 grid grid-cols-[1fr_auto] gap-1 border-t border-line pt-3 text-sm">
          <dt className="text-fg-muted">Subtotal</dt><dd className="m-0 tabular-nums">{money(sub)}</dd>
          <dt className="text-fg-muted">VAT 20%</dt><dd className="m-0 tabular-nums">{money(tax)}</dd>
          <dt className="text-lg font-bold">Total</dt><dd className="m-0 text-lg font-bold tabular-nums">{money(total)}</dd>
        </dl>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!lines.length} onClick={() => setLines([])}>Clear</Button>
          <Button size="lg" className="flex-1" disabled={!lines.length} onClick={() => setPay("choose")}>Pay {lines.length ? money(total) : ""}</Button>
        </div>
      </aside>

      <Dialog open={!!modsFor} onOpenChange={(o) => !o && setModsFor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{modsFor?.name}</DialogTitle><DialogDescription>Pick any changes.</DialogDescription></DialogHeader>
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="sr-only">Options</legend>
            {modsFor?.mods?.map((m) => (
              <label key={m} className="flex items-center gap-2 rounded-[12px] border-2 border-line px-3 py-2 has-[:checked]:border-fg">
                <input type="checkbox" checked={picked.includes(m)} onChange={() => setPicked((p) => (p.includes(m) ? p.filter((x) => x !== m) : [...p, m]))} className="size-4 accent-[var(--yay-color-primary)]" />{m}
              </label>
            ))}
          </fieldset>
          <DialogFooter><Button onClick={() => { add(modsFor!, picked); setModsFor(null); }}>Add to order</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!pay} onOpenChange={(o) => { if (!o) { if (pay === "done") newOrder(); else setPay(null); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pay === "done" ? "Paid ✓" : `Pay ${money(total)}`}</DialogTitle>
            <DialogDescription>{pay === "done" ? `Order #${number} is on its way to the kitchen.` : "Demo only — no real payment is taken."}</DialogDescription>
          </DialogHeader>
          {pay === "choose" ? (
            <div className="grid grid-cols-2 gap-3">
              <Button size="lg" variant="paper" onClick={() => { setPay("card"); setTimeout(() => send("card"), 1600); }}>💳 Card</Button>
              <Button size="lg" variant="paper" onClick={() => setPay("cash")}>💶 Cash</Button>
            </div>
          ) : pay === "card" ? (
            <p role="status" className="m-0 flex items-center gap-3 py-4 text-lg font-semibold"><span aria-hidden="true" className="animate-pulse text-3xl motion-reduce:animate-none">💳</span>Waiting for the card reader…</p>
          ) : pay === "cash" ? (
            <div className="flex flex-col gap-3">
              <label className="text-sm font-semibold" htmlFor="tendered">Cash received</label>
              <input id="tendered" inputMode="decimal" value={tendered} onChange={(e) => setTendered(e.target.value.replace(/[^\d.,]/g, ""))} className="h-12 rounded-[12px] border-2 border-line bg-canvas px-3 text-2xl font-bold tabular-nums" />
              <div className="flex flex-wrap gap-2">{[Math.ceil(total), 10, 20, 50].filter((v, i, a) => v >= total && a.indexOf(v) === i).map((v) => <Button key={v} size="sm" variant="paper" onClick={() => setTendered(String(v))}>{money(v)}</Button>)}</div>
              <p className="m-0 text-lg" aria-live="polite">Change: <strong className="tabular-nums">{money(Math.max(0, (parseFloat(tendered.replace(",", ".")) || 0) - total))}</strong></p>
              <Button size="lg" disabled={(parseFloat(tendered.replace(",", ".")) || 0) < total} onClick={() => send("cash")}>Take cash</Button>
            </div>
          ) : pay === "done" ? (
            <DialogFooter><Button onClick={newOrder}>New order</Button></DialogFooter>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const PosPage = () => <ClientOnly fallback={<Skeleton className="h-dvh w-full" />}><Till /></ClientOnly>;

export default PosPage;
