"use client";

import { useMemo, useState } from "react";
import {
  AmountInput, Avatar, AvatarFallback, Button, Chart, ClientOnly, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
  Drawer, DrawerContent, DrawerHeader, DrawerTitle, Input, Progress, Skeleton, Switch, TransactionList, toast, type Transaction,
} from "@yaykit/ui";
import { contacts, pots, seedTx } from "./_lib/data";

const eur = (n: number, digits = 2) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);

const Bank = () => {
  const [tx, setTx] = useState<Transaction[]>(seedTx);
  const [hidden, setHidden] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [filter, setFilter] = useState<"all" | "in" | "out">("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Transaction | null>(null);
  const [send, setSend] = useState<null | { step: 1 | 2 | 3; to?: string; amount: number | null; note: string }>(null);

  const balance = 3240.55 + tx.filter((t) => !seedTx.includes(t) && !t.declined).reduce((a, t) => a + t.amount, 0);
  const shown = tx.filter((t) => (filter === "all" || (filter === "in" ? t.amount > 0 : t.amount < 0)) && (!q || `${t.merchant} ${t.category}`.toLowerCase().includes(q.toLowerCase())));
  const spend = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of tx) if (t.amount < 0 && !t.declined && t.category !== "Transfer") m.set(t.category ?? "Other", (m.get(t.category ?? "Other") ?? 0) + -t.amount);
    return [...m].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([category, amount]) => ({ category, amount: Math.round(amount * 100) / 100 }));
  }, [tx]);
  const to = contacts.find((c) => c.id === send?.to);
  const money = (n: number) => (hidden ? "••••" : eur(n));

  const finishSend = () => {
    if (!send?.amount || !to) return;
    setTx((x) => [{ id: `t${Date.now()}`, at: new Date(), merchant: to.name, amount: -send.amount!, category: "Transfer", icon: "↗" }, ...x]);
    setSend({ ...send, step: 3 });
  };

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-4 pb-12">
      <header className="flex items-center gap-3">
        <p className="m-0 font-display text-xl font-extrabold">penny<span className="text-primary">.</span></p>
        <span className="ms-auto text-sm text-fg-muted">Good evening, Gor</span>
        <Avatar><AvatarFallback>GM</AvatarFallback></Avatar>
      </header>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section aria-labelledby="bal" className="flex flex-col gap-4 rounded-card bg-fg p-6 text-canvas">
          <div className="flex items-center gap-2">
            <h1 id="bal" className="m-0 text-sm font-semibold opacity-80">Main account · EUR</h1>
            <button type="button" aria-pressed={hidden} onClick={() => setHidden((h) => !h)} className="ms-auto rounded-pill px-2 py-0.5 text-xs font-semibold opacity-80 outline-none hover:opacity-100 focus-visible:outline-2 focus-visible:outline-canvas transition">
              {hidden ? "Show" : "Hide"} balance
            </button>
          </div>
          <p className="m-0 font-display text-5xl font-extrabold tabular-nums">{hidden ? <><span aria-hidden="true">€ ••••</span><span className="sr-only">Balance hidden</span></> : eur(balance)}</p>
          <p className="m-0 text-sm opacity-80">IBAN AM•• •••• •••• 4821</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="sunny" onClick={() => setSend({ step: 1, amount: null, note: "" })}>↗ Send</Button>
            <Button variant="paper" onClick={() => { void navigator.clipboard?.writeText("https://penny.example/pay/gor"); toast.success("Payment link copied"); }}>↙ Request</Button>
            <Button variant="paper" onClick={() => { setTx((x) => [{ id: `t${Date.now()}`, at: new Date(), merchant: "Top up · Visa ••42", amount: 50, category: "Top up", icon: "＋" }, ...x]); toast.success("€50.00 added (demo)"); }}>＋ Top up</Button>
          </div>
        </section>

        <section aria-labelledby="card" className="flex flex-col gap-3">
          <h2 id="card" className="sr-only">Your card</h2>
          <div className={`relative flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-[20px] p-5 text-white shadow-lg transition-[filter] ${frozen ? "grayscale" : ""}`} style={{ background: "linear-gradient(135deg, #3f6b55, #1f3a2e 60%, #b9d77a 160%)" }}>
            <div className="flex justify-between"><span className="font-display font-extrabold">penny</span><span className="text-sm opacity-80">Debit</span></div>
            {frozen ? <span className="absolute inset-0 grid place-items-center bg-white/20 text-lg font-bold backdrop-blur-[2px]"><span>❄ Frozen</span></span> : null}
            <div className="flex items-end justify-between font-mono text-sm">
              <span>•••• •••• •••• 4821</span>
              <span>09/29</span>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-card border-2 border-line bg-surface px-4 py-3">
            <label htmlFor="freeze" className="flex-1 text-sm"><strong className="block">Freeze card</strong><span className="text-fg-muted">Stops new payments. Unfreeze any time.</span></label>
            <Switch id="freeze" checked={frozen} onCheckedChange={(v) => { setFrozen(v); toast(v ? "Card frozen" : "Card unfrozen"); }} />
          </div>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby="spend" className="rounded-card border-2 border-line bg-surface p-4">
          <h2 id="spend" className="sr-only">Spending</h2>
          <Chart type="bar" title="Spent this week, by category" xKey="category" data={spend} series={[{ key: "amount", label: "Spent" }]} valueFormat={{ style: "currency", currency: "EUR", maximumFractionDigits: 0 }} locale="en-IE" height={220} showTableToggle />
        </section>
        <section aria-labelledby="pots" className="flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-4">
          <h2 id="pots" className="m-0 text-base font-bold">Savings pots</h2>
          {pots.map((p) => {
            const pct = Math.round((p.saved / p.goal) * 100);
            return (
              <div key={p.id} className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between gap-2"><span className="font-semibold"><span aria-hidden="true">{p.emoji} </span>{p.name}</span><span className="tabular-nums text-fg-muted">{money(p.saved)} of {money(p.goal)}</span></div>
                <Progress value={pct} aria-label={p.name} aria-valuetext={`${pct}% of goal`} />
              </div>
            );
          })}
        </section>
      </div>

      <section aria-labelledby="activity" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="activity" className="m-0 text-lg font-bold">Activity</h2>
          <div role="radiogroup" aria-label="Show" className="flex gap-1">
            {(["all", "in", "out"] as const).map((f) => (
              <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)} className="rounded-pill border-2 border-line px-3 py-1 text-sm font-semibold outline-none aria-checked:border-fg aria-checked:bg-fg aria-checked:text-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                {{ all: "All", in: "Money in", out: "Money out" }[f]}
              </button>
            ))}
          </div>
          <Input type="search" aria-label="Search activity" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} className="ms-auto w-full sm:w-56" />
        </div>
        <TransactionList label="Activity" locale="en-IE" dayTotals transactions={shown} onSelect={(id) => setOpen(tx.find((t) => t.id === id) ?? null)} className="rounded-card border-2 border-line bg-surface p-2" />
      </section>

      <Drawer open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DrawerContent side="right">
          {open ? (
            <>
              <DrawerHeader><DrawerTitle>{open.merchant}</DrawerTitle></DrawerHeader>
              <div className="flex flex-col gap-4 p-4 pt-0">
                <p className={`m-0 font-display text-4xl font-extrabold tabular-nums ${open.amount > 0 ? "text-success" : ""}`}>{open.amount < 0 ? "−" : "+"}{eur(Math.abs(open.amount))}</p>
                <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                  <dt className="text-fg-muted">When</dt><dd className="m-0">{new Intl.DateTimeFormat("en-IE", { dateStyle: "full", timeStyle: "short" }).format(open.at)}</dd>
                  <dt className="text-fg-muted">Category</dt><dd className="m-0">{open.category}</dd>
                  <dt className="text-fg-muted">Status</dt><dd className="m-0">{open.declined ? "Declined — not enough money in the account at the time" : open.pending ? "Pending — usually clears in 1–2 days" : "Completed"}</dd>
                  <dt className="text-fg-muted">Card</dt><dd className="m-0">•••• 4821</dd>
                </dl>
                <div className="flex flex-wrap gap-2">
                  {open.amount < 0 && !open.declined ? <Button variant="paper" onClick={() => toast("Split request sent to Leo and Sam (demo)")}>Split bill</Button> : null}
                  <Button variant="ghost" onClick={() => toast("We'll look into it within a day (demo)")}>Report a problem</Button>
                </div>
              </div>
            </>
          ) : null}
        </DrawerContent>
      </Drawer>

      <Dialog open={!!send} onOpenChange={(o) => !o && setSend(null)}>
        <DialogContent>
          {send?.step === 1 ? (
            <>
              <DialogHeader><DialogTitle>Send money to…</DialogTitle><DialogDescription>Pick someone. Payments to Penny friends are instant and free.</DialogDescription></DialogHeader>
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {contacts.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => setSend({ ...send, to: c.id, step: 2 })} className="flex w-full items-center gap-3 rounded-[12px] p-2 text-start outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                      <Avatar><AvatarFallback>{c.initials}</AvatarFallback></Avatar>
                      <span className="flex flex-col text-sm"><strong>{c.name}</strong><span className="text-fg-muted">{c.handle}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : send?.step === 2 && to ? (
            <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); if (send.amount && send.amount <= balance) finishSend(); }}>
              <DialogHeader><DialogTitle>Send to {to.name}</DialogTitle><DialogDescription>Check the name — sent money can't be pulled back.</DialogDescription></DialogHeader>
              <AmountInput label="Amount" currency="EUR" locale="en-IE" max={Math.round(balance * 100) / 100} quick={[10, 25, 50]} value={send.amount} onValueChange={(v) => setSend({ ...send, amount: v })} />
              <label className="flex flex-col gap-1 text-sm font-semibold">What's it for? (optional)<Input value={send.note} onChange={(e) => setSend({ ...send, note: e.target.value })} placeholder="Dinner 🍕" /></label>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setSend({ ...send, step: 1 })}>Back</Button>
                <Button type="submit" disabled={!send.amount || send.amount > balance}>Send {send.amount ? eur(send.amount) : ""}</Button>
              </DialogFooter>
            </form>
          ) : send?.step === 3 && to ? (
            <div className="flex flex-col items-center gap-3 py-4 text-center">
              <span aria-hidden="true" className="grid size-16 place-items-center rounded-full bg-success text-3xl text-on-success">✓</span>
              <DialogTitle>Sent {eur(send.amount ?? 0)}</DialogTitle>
              <DialogDescription>{to.name} has it now.{send.note ? ` “${send.note}”` : ""}</DialogDescription>
              <Button onClick={() => setSend(null)}>Done</Button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </main>
  );
};

const BankPage = () => <ClientOnly fallback={<Skeleton className="m-4 h-[80dvh] rounded-card" />}><Bank /></ClientOnly>;

export default BankPage;
