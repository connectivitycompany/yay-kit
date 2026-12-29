"use client";

import { useState } from "react";
import {
  Button,
  ClientOnly,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Field,
  Input,
  NativeSelect,
  Rating,
  Skeleton,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from "@yaykit/ui";

type QType = "short" | "long" | "choice" | "checks" | "rating" | "email" | "date";
interface Q { id: string; type: QType; label: string; required: boolean; options?: string[] }
type Answer = string | string[] | number;

const TYPES: { type: QType; name: string; icon: string }[] = [
  { type: "short", name: "Short answer", icon: "—" },
  { type: "long", name: "Paragraph", icon: "¶" },
  { type: "choice", name: "One choice", icon: "◉" },
  { type: "checks", name: "Checkboxes", icon: "☑" },
  { type: "rating", name: "Rating (1–5)", icon: "★" },
  { type: "email", name: "Email", icon: "@" },
  { type: "date", name: "Date", icon: "📅" },
];

const seedQs: Q[] = [
  { id: "q1", type: "short", label: "What's your name?", required: true },
  { id: "q2", type: "rating", label: "How happy are you with your stickers?", required: true },
  { id: "q3", type: "choice", label: "Which finish do you like best?", required: true, options: ["Matte", "Glossy", "Holo"] },
  { id: "q4", type: "checks", label: "Where do you put stickers?", required: false, options: ["Laptop", "Water bottle", "Notebook", "Phone"] },
  { id: "q5", type: "long", label: "Anything we could do better?", required: false },
];
const seedResponses: Record<string, Answer>[] = [
  { q1: "Mia", q2: 5, q3: "Holo", q4: ["Laptop", "Notebook"], q5: "More cat designs please!" },
  { q1: "Sam", q2: 4, q3: "Matte", q4: ["Water bottle"], q5: "" },
  { q1: "Nora", q2: 5, q3: "Holo", q4: ["Laptop", "Phone"], q5: "Faster shipping to Gyumri." },
  { q1: "Leo", q2: 3, q3: "Glossy", q4: ["Laptop"], q5: "The glossy ones scratch a bit." },
  { q1: "Kenji", q2: 4, q3: "Holo", q4: ["Notebook", "Phone"], q5: "" },
];

const Answering = ({ qs, onSubmit }: { qs: Q[]; onSubmit: (a: Record<string, Answer>) => void }) => {
  const [a, setA] = useState<Record<string, Answer>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (id: string, v: Answer) => setA((x) => ({ ...x, [id]: v }));
  return (
    <form
      noValidate
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        const errs: Record<string, string> = {};
        for (const q of qs) {
          const v = a[q.id];
          const empty = v === undefined || v === "" || (Array.isArray(v) && !v.length);
          if (q.required && empty) errs[q.id] = "Please answer this one.";
          else if (q.type === "email" && v && !/\S+@\S+\.\S+/.test(String(v))) errs[q.id] = "That email doesn't look right.";
        }
        setErrors(errs);
        if (Object.keys(errs).length) {
          toast.danger(`${Object.keys(errs).length} question${Object.keys(errs).length > 1 ? "s need" : " needs"} an answer`);
          document.getElementById(`ans-${Object.keys(errs)[0]}`)?.focus();
          return;
        }
        onSubmit(a);
        setA({});
      }}
    >
      {qs.map((q, n) => {
        const label = `${n + 1}. ${q.label}${q.required ? "" : " (optional)"}`;
        if (q.type === "choice" || q.type === "checks")
          return (
            <fieldset key={q.id} className="m-0 flex flex-col gap-2 rounded-card border-2 border-line bg-surface p-4" aria-describedby={errors[q.id] ? `err-${q.id}` : undefined}>
              <legend className="px-1 font-semibold">{label}{q.required ? <span aria-hidden="true" className="text-danger"> *</span> : null}</legend>
              {q.options?.map((o, k) => {
                const checked = q.type === "choice" ? a[q.id] === o : ((a[q.id] as string[] | undefined) ?? []).includes(o);
                return (
                  <label key={o} className="flex items-center gap-2">
                    <input
                      id={k === 0 ? `ans-${q.id}` : undefined}
                      type={q.type === "choice" ? "radio" : "checkbox"}
                      name={q.id}
                      checked={checked}
                      onChange={() => set(q.id, q.type === "choice" ? o : checked ? ((a[q.id] as string[]) ?? []).filter((x) => x !== o) : [...((a[q.id] as string[]) ?? []), o])}
                      className="size-4 accent-[var(--yay-color-primary)]"
                    />
                    {o}
                  </label>
                );
              })}
              {errors[q.id] ? <p id={`err-${q.id}`} className="m-0 text-sm font-semibold text-danger">! {errors[q.id]}</p> : null}
            </fieldset>
          );
        if (q.type === "rating")
          return (
            <div key={q.id} className="flex flex-col gap-2 rounded-card border-2 border-line bg-surface p-4">
              <span id={`lbl-${q.id}`} className="font-semibold">{label}{q.required ? <span aria-hidden="true" className="text-danger"> *</span> : null}</span>
              <Rating id={`ans-${q.id}`} aria-labelledby={`lbl-${q.id}`} value={(a[q.id] as number) ?? 0} onValueChange={(v: number) => set(q.id, v)} />
              {errors[q.id] ? <p className="m-0 text-sm font-semibold text-danger">! {errors[q.id]}</p> : null}
            </div>
          );
        return (
          <div key={q.id} className="rounded-card border-2 border-line bg-surface p-4">
            <Field label={label} required={q.required} error={errors[q.id]}>
              {q.type === "long" ? (
                <Textarea id={`ans-${q.id}`} rows={3} value={(a[q.id] as string) ?? ""} onChange={(e) => set(q.id, e.target.value)} />
              ) : (
                <Input id={`ans-${q.id}`} type={q.type === "email" ? "email" : q.type === "date" ? "date" : "text"} value={(a[q.id] as string) ?? ""} onChange={(e) => set(q.id, e.target.value)} />
              )}
            </Field>
          </div>
        );
      })}
      <Button type="submit" size="lg" className="self-start">Send answers</Button>
    </form>
  );
};

const Formly = () => {
  const [title, setTitle] = useState("Sticker survey");
  const [qs, setQs] = useState<Q[]>(seedQs);
  const [sel, setSel] = useState("q3");
  const [tab, setTab] = useState("build");
  const [responses, setResponses] = useState(seedResponses);
  const q = qs.find((x) => x.id === sel);
  const patch = (p: Partial<Q>) => setQs((xs) => xs.map((x) => (x.id === sel ? { ...x, ...p } : x)));
  const move = (id: string, d: number) => setQs((xs) => {
    const i = xs.findIndex((x) => x.id === id);
    const j = i + d;
    if (j < 0 || j >= xs.length) return xs;
    const n = [...xs];
    [n[i], n[j]] = [n[j]!, n[i]!];
    return n;
  });

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-8 sm:px-6">
      <h1 className="sr-only">Formly form builder</h1>
      <header className="flex flex-wrap items-center gap-3">
        <span aria-hidden="true" className="grid size-9 place-items-center rounded-[10px] bg-accent text-on-accent">✎</span>
        <label htmlFor="form-title" className="sr-only">Form title</label>
        <input id="form-title" value={title} onChange={(e) => setTitle(e.target.value)} className="min-w-0 flex-1 bg-transparent font-display text-3xl font-extrabold tracking-[-0.03em] outline-none focus-visible:underline" />
        <Button size="sm" variant="paper" onClick={() => { navigator.clipboard?.writeText(`${location.origin}/demo/forms#answer`); toast.success("Share link copied"); }}>🔗 Share</Button>
      </header>
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label="Form">
          <TabsTrigger value="build">Build</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="results">Results ({responses.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="build" className="grid gap-5 pt-5 md:grid-cols-[1fr_20rem] md:items-start">
          <section aria-label="Questions" className="flex min-w-0 flex-col gap-2">
            <ol className="m-0 flex list-none flex-col gap-2 p-0">
              {qs.map((x, i) => (
                <li key={x.id} className={`flex min-w-0 items-center gap-2 rounded-card border-2 bg-surface p-3 ${sel === x.id ? "border-fg" : "border-line"}`}>
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-sunken text-sm font-bold">{TYPES.find((t) => t.type === x.type)!.icon}</span>
                  <button type="button" aria-pressed={sel === x.id} onClick={() => setSel(x.id)} className="min-w-0 flex-1 truncate rounded-[6px] text-start font-semibold outline-none focus-visible:outline-2 focus-visible:outline-focus">
                    {i + 1}. {x.label || "Untitled question"}{x.required ? <span className="text-danger" aria-label="required"> *</span> : null}
                  </button>
                  <span className="hidden text-xs text-fg-muted sm:inline">{TYPES.find((t) => t.type === x.type)!.name}</span>
                  <button type="button" aria-label={`Move “${x.label}” up`} disabled={i === 0} onClick={() => move(x.id, -1)} className="grid size-7 place-items-center rounded-full outline-none hover:bg-sunken disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-focus transition">↑</button>
                  <button type="button" aria-label={`Move “${x.label}” down`} disabled={i === qs.length - 1} onClick={() => move(x.id, 1)} className="grid size-7 place-items-center rounded-full outline-none hover:bg-sunken disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-focus transition">↓</button>
                  <button type="button" aria-label={`Delete “${x.label}”`} onClick={() => { setQs((xs) => xs.filter((y) => y.id !== x.id)); toast("Question deleted"); }} className="grid size-7 place-items-center rounded-full outline-none hover:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">🗑</button>
                </li>
              ))}
            </ol>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="paper" className="self-start">+ Add question</Button></DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {TYPES.map((t) => (
                  <DropdownMenuItem key={t.type} onSelect={() => { const n: Q = { id: `q${Date.now()}`, type: t.type, label: "", required: false, options: t.type === "choice" || t.type === "checks" ? ["Option 1", "Option 2"] : undefined }; setQs((xs) => [...xs, n]); setSel(n.id); requestAnimationFrame(() => document.getElementById("q-label")?.focus()); }}>
                    <span aria-hidden="true" className="me-2">{t.icon}</span>{t.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </section>

          {q ? (
            <section aria-label="Edit question" className="flex min-w-0 flex-col gap-4 rounded-card border-2 border-line bg-surface p-5 md:sticky md:top-6">
              <h2 className="m-0 text-base font-bold">Edit question</h2>
              <Field label="Question"><Input id="q-label" value={q.label} onChange={(e) => patch({ label: e.target.value })} placeholder="Ask something" /></Field>
              <Field label="Type">
                <NativeSelect value={q.type} onChange={(e) => { const type = e.target.value as QType; patch({ type, options: type === "choice" || type === "checks" ? q.options ?? ["Option 1", "Option 2"] : undefined }); }}>
                  {TYPES.map((t) => <option key={t.type} value={t.type}>{t.name}</option>)}
                </NativeSelect>
              </Field>
              <label className="flex items-center justify-between gap-2 text-sm font-semibold">
                Required
                <Switch checked={q.required} onCheckedChange={(v) => patch({ required: v })} aria-label="Required" />
              </label>
              {q.options ? (
                <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
                  <legend className="mb-1 text-sm font-semibold">Options</legend>
                  {q.options.map((o, k) => (
                    <span key={k} className="flex gap-2">
                      <Input aria-label={`Option ${k + 1}`} value={o} onChange={(e) => patch({ options: q.options!.map((x, j) => (j === k ? e.target.value : x)) })} className="flex-1" />
                      <button type="button" aria-label={`Remove option ${k + 1}`} disabled={q.options!.length <= 2} onClick={() => patch({ options: q.options!.filter((_, j) => j !== k) })} className="grid size-10 place-items-center rounded-full outline-none hover:bg-sunken disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-focus transition">✕</button>
                    </span>
                  ))}
                  <Button size="sm" variant="ghost" className="self-start" onClick={() => patch({ options: [...q.options!, `Option ${q.options!.length + 1}`] })}>+ Add option</Button>
                </fieldset>
              ) : null}
            </section>
          ) : null}
        </TabsContent>

        <TabsContent value="preview" className="max-w-2xl pt-5">
          <Answering qs={qs} onSubmit={(a) => { setResponses((r) => [...r, a]); toast.success("Thanks! Your answers were sent"); setTab("results"); }} />
        </TabsContent>

        <TabsContent value="results" className="flex flex-col gap-4 pt-5">
          {qs.map((x, i) => {
            const answers = responses.map((r) => r[x.id]).filter((v) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length));
            return (
              <section key={x.id} aria-labelledby={`res-${x.id}`} className="flex flex-col gap-3 rounded-card border-2 border-line bg-surface p-5">
                <h2 id={`res-${x.id}`} className="m-0 text-base font-bold">{i + 1}. {x.label || "Untitled question"} <span className="font-normal text-fg-muted">· {answers.length} answers</span></h2>
                {x.options ? (
                  <ul className="m-0 flex list-none flex-col gap-2 p-0">
                    {x.options.map((o) => {
                      const c = answers.filter((v) => (Array.isArray(v) ? v.includes(o) : v === o)).length;
                      const pct = answers.length ? Math.round((c / answers.length) * 100) : 0;
                      return (
                        <li key={o} className="flex items-center gap-3 text-sm">
                          <span className="w-28 shrink-0 truncate">{o}</span>
                          <span className="h-3 flex-1 overflow-hidden rounded-pill bg-sunken" role="img" aria-label={`${o}: ${c} answers, ${pct}%`}><span className="block h-full rounded-pill bg-primary" style={{ width: `${pct}%` }} /></span>
                          <span aria-hidden="true" className="w-16 text-end tabular-nums text-fg-muted">{c} · {pct}%</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : x.type === "rating" ? (
                  <p className="m-0 text-2xl font-extrabold">
                    {answers.length ? (answers.reduce((s: number, v) => s + Number(v), 0) / answers.length).toFixed(1) : "—"}
                    <span className="text-base font-normal text-fg-muted"> out of 5 on average</span>
                  </p>
                ) : (
                  <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
                    {answers.slice(-5).reverse().map((v, k) => <li key={k} className="rounded-[10px] bg-sunken px-3 py-2">{String(v)}</li>)}
                    {answers.length === 0 ? <li className="text-fg-muted">No answers yet.</li> : null}
                  </ul>
                )}
              </section>
            );
          })}
        </TabsContent>
      </Tabs>
    </main>
  );
};

const FormsPage = () => <ClientOnly fallback={<Skeleton className="mx-auto mt-8 h-[80dvh] max-w-5xl rounded-card" />}><Formly /></ClientOnly>;

export default FormsPage;
