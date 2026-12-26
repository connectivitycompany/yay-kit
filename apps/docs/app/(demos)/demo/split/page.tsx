"use client";

import { useEffect, useState } from "react";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTrigger,
  Button,
  Card,
  CheckboxCard,
  ClientOnly,
  ExpenseSplit,
  Field,
  Input,
  NativeSelect,
  NumberInput,
  Skeleton,
  toast,
} from "@yaykit/ui";
import { KEY, currency, groupName, people, seed, type Expense } from "./_lib/group";

const EMOJI = [["🍽️", "Food"], ["🚕", "Transport"], ["🏠", "Stay"], ["🎟️", "Fun"], ["🛒", "Shopping"], ["💸", "Other"]] as const;

const AddExpense = ({ onAdd }: { onAdd: (e: Expense) => void }) => {
  const [open, setOpen] = useState(false);
  const [what, setWhat] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [paidBy, setPaidBy] = useState(people[0]!.id);
  const [kind, setKind] = useState("🍽️");
  const [split, setSplit] = useState<string[]>(people.map((p) => p.id));
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
  return (
    <BottomSheet open={open} onOpenChange={setOpen}>
      <BottomSheetTrigger asChild><Button>+ Add expense</Button></BottomSheetTrigger>
      <BottomSheetContent title="Add an expense" snapPoints={[0.85, 1]}>
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!what.trim() || !amount || !split.length) {
              toast.danger(!split.length ? "Pick at least one person to split with." : "Add what it was and how much.");
              return;
            }
            onAdd({ id: `e${Date.now()}`, emoji: kind, what: what.trim(), amount, paidBy, split: split.length === people.length ? undefined : split, when: "Today" });
            setOpen(false);
            setWhat("");
            setAmount(null);
            toast.success("Expense added");
          }}
        >
          <Field label="What was it?">
            <Input value={what} onChange={(e) => setWhat(e.target.value)} placeholder="Pizza, tickets, petrol…" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={`How much (${currency})`}>
              <NumberInput value={amount} onValueChange={setAmount} min={0} step={0.5} formatOptions={{ style: "currency", currency }} />
            </Field>
            <Field label="Kind">
              <NativeSelect value={kind} onChange={(e) => setKind(e.target.value)}>
                {EMOJI.map(([e, l]) => <option key={l} value={e}>{e} {l}</option>)}
              </NativeSelect>
            </Field>
          </div>
          <Field label="Who paid?">
            <NativeSelect value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
              {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </NativeSelect>
          </Field>
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-2 text-sm font-semibold">Split between {amount && split.length ? `(${money(amount / split.length)} each)` : ""}</legend>
            <div className="grid grid-cols-2 gap-2">
              {people.map((p) => (
                <CheckboxCard key={p.id} title={p.name} checked={split.includes(p.id)} onCheckedChange={(c) => setSplit((s) => (c ? [...s, p.id] : s.filter((x) => x !== p.id)))} />
              ))}
            </div>
          </fieldset>
          <Button type="submit" size="lg">Add expense</Button>
        </form>
      </BottomSheetContent>
    </BottomSheet>
  );
};

const FairShare = () => {
  const [expenses, setExpenses] = useState<Expense[]>(seed);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const saved = raw ? (JSON.parse(raw) as Expense[]) : [];
      // an older visit may have saved people who are no longer in the group
      const known = (id: string) => people.some((p) => p.id === id);
      if (raw && saved.every((e) => known(e.paidBy) && (e.split ?? []).every(known))) setExpenses(saved);
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(expenses));
    } catch {}
  }, [expenses, loaded]);
  const money = (n: number) => new Intl.NumberFormat(undefined, { style: "currency", currency }).format(n);
  const name = (id: string) => people.find((p) => p.id === id)!.name;

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="m-0 flex items-center gap-2 text-sm font-semibold text-fg-muted"><span aria-hidden="true">⚖️</span>Fair Share</p>
          <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.03em]">{groupName}</h1>
        </div>
        <AddExpense onAdd={(e) => setExpenses((x) => [e, ...x])} />
      </header>

      <Card className="p-5">
        <h2 className="sr-only">Who owes whom</h2>
        <ExpenseSplit
          people={people}
          expenses={expenses}
          currency={currency}
          onSettle={(s) => {
            setExpenses((x) => [{ id: `p${Date.now()}`, emoji: "✅", what: `${name(s.from)} paid ${name(s.to)} back`, amount: s.amount, paidBy: s.from, split: [s.to], kind: "payment", when: "Today" }, ...x]);
            toast.success(`${name(s.from)} → ${name(s.to)}: ${money(s.amount)} settled`);
          }}
        />
      </Card>

      <section aria-labelledby="activity" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="activity" className="m-0 font-display text-xl font-extrabold">Activity</h2>
          <Button variant="ghost" size="sm" onClick={() => setExpenses(seed)}>Reset demo</Button>
        </div>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {expenses.map((e) => (
            <li key={e.id} className="flex items-center gap-3 rounded-card border-2 border-line bg-surface px-4 py-3">
              <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-sunken text-xl">{e.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{e.what}</span>
                <span className="text-sm text-fg-muted">{name(e.paidBy)} paid · {e.kind === "payment" ? "payment" : e.split ? `split with ${e.split.filter((x) => x !== e.paidBy).map(name).join(", ") || "nobody"}` : "split by everyone"} · {e.when}</span>
              </span>
              <span className="shrink-0 font-display font-extrabold tabular-nums">{money(e.amount)}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
};

export default function Page() {
  return <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-3xl rounded-card" />}><FairShare /></ClientOnly>;
}
