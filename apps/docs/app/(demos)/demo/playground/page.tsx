"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Button, Checkbox, ClientOnly, CodeBlock, TokenMeter, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
  Input, Kbd, NativeSelect, ResponsePanel, Skeleton, Slider, Textarea, toast, type ResponseStats,
} from "@yaykit/ui";
import { answer, models, presets, tokens } from "./_lib/models";

type Result = { text: string; streaming: boolean; stats?: ResponseStats; verdict: "up" | "down" | null; error?: string };
type Run = { id: number; at: Date; prompt: string; best: string | null; picked: string[] };

const Playground = () => {
  const [system, setSystem] = useState(presets[0]!.system);
  const [prompt, setPrompt] = useState(presets[0]!.prompt);
  const [vars, setVars] = useState<Record<string, string>>({ product: "our new oat latte", audience: "busy office workers" });
  const [picked, setPicked] = useState<string[]>(["swift", "balanced", "deep"]);
  const [temp, setTemp] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(300);
  const [results, setResults] = useState<Record<string, Result>>({});
  const [best, setBest] = useState<string | null>(null);
  const [history, setHistory] = useState<Run[]>([]);
  const [codeOpen, setCodeOpen] = useState(false);
  const timers = useRef<number[]>([]);
  const runId = useRef(0);

  const names = useMemo(() => [...new Set([...prompt.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]!))], [prompt]);
  const filled = prompt.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => vars[k] || `{{${k}}}`);
  const missing = names.filter((n) => !vars[n]?.trim());
  const running = Object.values(results).some((r) => r.streaming);
  const smallest = Math.min(...models.filter((m) => picked.includes(m.id)).map((m) => m.context), 128000);

  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setResults((rs) => Object.fromEntries(Object.entries(rs).map(([k, r]) => [k, { ...r, streaming: false }])));
  };

  const run = () => {
    if (!picked.length || missing.length || running) return;
    stop();
    setBest(null);
    const id = ++runId.current;
    setHistory((h) => [{ id, at: new Date(), prompt: filled, best: null, picked }, ...h].slice(0, 8));
    const inTok = tokens(system) + tokens(filled);
    setResults(Object.fromEntries(picked.map((m) => [m, { text: "", streaming: true, verdict: null }])));
    for (const m of models.filter((x) => picked.includes(x.id))) {
      let full = answer(m, filled, vars, temp);
      const words = full.split(/(?<=\s)/);
      const cap = Math.floor(maxTokens / 1.3);
      const cut = words.length > cap;
      if (cut) full = words.slice(0, cap).join("") + "…";
      const shown = full.split(/(?<=\s)/);
      const step = 1000 / m.wordsPerSec;
      shown.forEach((_, i) => {
        timers.current.push(window.setTimeout(() => {
          const done = i === shown.length - 1;
          setResults((rs) => ({
            ...rs,
            [m.id]: {
              ...rs[m.id]!,
              text: shown.slice(0, i + 1).join(""),
              streaming: !done,
              error: done && cut ? undefined : rs[m.id]?.error,
              stats: done
                ? { firstTokenMs: m.firstMs, totalMs: Math.round(m.firstMs + step * shown.length), tokensIn: inTok, tokensOut: tokens(full), cost: (inTok * m.priceIn + tokens(full) * m.priceOut) / 1_000_000 }
                : { firstTokenMs: m.firstMs },
            },
          }));
          if (done && cut) toast(`${m.name} hit the ${maxTokens}-token limit — the answer was cut off`);
        }, m.firstMs + step * i));
      });
    }
  };

  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); run(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const pickBest = (m: string) => {
    setBest(m);
    setHistory((h) => h.map((r, i) => (i === 0 ? { ...r, best: m } : r)));
    toast.success(`${models.find((x) => x.id === m)!.name} marked as best for this prompt`);
  };

  const code = `const res = await fetch("https://api.example.com/v1/generate", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: \`Bearer \${process.env.API_KEY}\` },
  body: JSON.stringify({
    model: "${best ?? picked[0] ?? "swift"}",
    temperature: ${temp},
    max_tokens: ${maxTokens},
    messages: [
      { role: "system", content: ${JSON.stringify(system)} },
      { role: "user", content: ${JSON.stringify(filled)} },
    ],
  }),
});`;

  return (
    <div className="grid min-h-dvh lg:grid-cols-[24rem_minmax(0,1fr)]">
      <aside aria-label="Prompt" className="flex flex-col gap-4 border-b border-line bg-surface p-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-b-0 lg:border-e">
        <div className="flex items-center gap-2">
          <p className="m-0 font-display text-lg font-extrabold">bench<span className="text-primary">/</span></p>
          <label htmlFor="preset" className="sr-only">Start from</label>
          <NativeSelect id="preset" className="ms-auto w-40" defaultValue="" onChange={(e) => { const p = presets.find((x) => x.name === e.target.value); if (p) { setSystem(p.system); setPrompt(p.prompt); setResults({}); } }}>
            <option value="" disabled>Start from…</option>
            {presets.map((p) => <option key={p.name}>{p.name}</option>)}
          </NativeSelect>
        </div>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">System prompt<Textarea value={system} onChange={(e) => setSystem(e.target.value)} rows={3} className="font-normal" /></label>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Prompt
          <Textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={4} className="font-mono text-sm font-normal" aria-describedby="vars-hint" />
          <span id="vars-hint" className="text-xs font-normal text-fg-muted">Use {"{{name}}"} for variables.</span>
        </label>
        {names.length ? (
          <fieldset className="m-0 flex flex-col gap-2 rounded-card border-2 border-line p-3">
            <legend className="px-1 text-sm font-semibold">Variables</legend>
            {names.map((n) => (
              <label key={n} className="flex items-center gap-2 text-sm">
                <code className="w-24 shrink-0 truncate text-xs">{n}</code>
                <Input value={vars[n] ?? ""} onChange={(e) => setVars((v) => ({ ...v, [n]: e.target.value }))} aria-invalid={!vars[n]?.trim() || undefined} />
              </label>
            ))}
          </fieldset>
        ) : null}
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="pb-1 text-sm font-semibold">Models</legend>
          {models.map((m) => (
            <label key={m.id} className="flex items-center gap-2.5 rounded-[12px] border-2 border-line px-3 py-2 text-sm has-[:checked]:border-fg">
              <Checkbox checked={picked.includes(m.id)} onCheckedChange={(c) => setPicked((p) => (c ? [...p, m.id] : p.filter((x) => x !== m.id)))} />
              <span className="flex flex-col"><strong>{m.name}</strong><span className="text-xs text-fg-muted">{m.blurb} · ${m.priceIn} / ${m.priceOut} per 1M tokens</span></span>
            </label>
          ))}
        </fieldset>
        <div className="flex flex-col gap-1.5 text-sm">
          <span id="temp-l" className="flex justify-between font-semibold">Temperature <span className="tabular-nums text-fg-muted">{temp.toFixed(1)}</span></span>
          <Slider aria-labelledby="temp-l" min={0} max={2} step={0.1} value={[temp]} onValueChange={(v) => setTemp(v[0]!)} getValueText={(v) => `${v.toFixed(1)}${v > 1 ? ", more random" : v < 0.4 ? ", more predictable" : ""}`} />
        </div>
        <label className="flex items-center justify-between gap-2 text-sm font-semibold">Max answer tokens<Input type="number" min={20} max={4000} step={20} value={maxTokens} onChange={(e) => setMaxTokens(Math.max(20, Number(e.target.value) || 20))} className="w-24" /></label>
        <TokenMeter limit={smallest} parts={[{ label: "System", tokens: tokens(system) }, { label: "Prompt", tokens: tokens(filled) }, { label: "Answer room", tokens: maxTokens }]} label={`Context (smallest model: ${new Intl.NumberFormat().format(smallest)})`} />
        <div className="flex flex-wrap items-center gap-2">
          {running ? <Button variant="paper" onClick={stop}>■ Stop</Button> : <Button onClick={run} disabled={!picked.length || missing.length > 0}>▶ Run {picked.length > 1 ? `${picked.length} models` : ""}</Button>}
          <span className="text-xs text-fg-muted"><Kbd>⌘</Kbd> <Kbd>Enter</Kbd></span>
          <Button variant="ghost" className="ms-auto" onClick={() => setCodeOpen(true)}>{"</>"} Code</Button>
        </div>
        {missing.length ? <p role="alert" className="m-0 text-sm font-semibold text-danger">Fill in: {missing.join(", ")}</p> : null}
      </aside>

      <main className="flex min-w-0 flex-col gap-4 p-5">
        <div className="flex flex-wrap items-baseline gap-2">
          <h1 className="m-0 text-xl font-bold">Compare answers</h1>
          <p className="m-0 min-w-0 truncate text-sm text-fg-muted">“{filled}”</p>
        </div>
        {Object.keys(results).length === 0 ? (
          <div className="grid flex-1 place-items-center rounded-card border-2 border-dashed border-line p-10 text-center text-fg-muted">
            <p className="m-0">Pick models, then <strong>Run</strong> to see their answers side by side.</p>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-3 md:grid-cols-2">
            {models.filter((m) => results[m.id]).map((m) => {
              const r = results[m.id]!;
              return (
                <ResponsePanel
                  key={m.id}
                  model={m.name}
                  settings={`temp ${temp.toFixed(1)} · max ${maxTokens}`}
                  text={r.text}
                  streaming={r.streaming}
                  error={r.error}
                  stats={r.stats}
                  verdict={r.verdict}
                  onVerdict={(v) => setResults((rs) => ({ ...rs, [m.id]: { ...rs[m.id]!, verdict: v } }))}
                  best={best === m.id}
                  onBest={() => pickBest(m.id)}
                  className="whitespace-pre-line"
                />
              );
            })}
          </div>
        )}
        {history.length ? (
          <section aria-labelledby="hist" className="flex flex-col gap-2">
            <h2 id="hist" className="m-0 text-sm font-bold">Runs</h2>
            <ol className="m-0 flex list-none flex-col gap-1 p-0 text-sm">
              {history.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-[12px] bg-surface px-3 py-2">
                  <span className="tabular-nums text-fg-muted">{new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(h.at)}</span>
                  <span className="min-w-0 flex-1 truncate">{h.prompt}</span>
                  <span className="text-fg-muted">{h.best ? `★ ${models.find((m) => m.id === h.best)!.name}` : `${h.picked.length} models`}</span>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
      </main>

      <p role="status" className="sr-only">{running ? "Running…" : Object.keys(results).length ? "All answers are in." : ""}</p>

      <Dialog open={codeOpen} onOpenChange={setCodeOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Use this prompt in code</DialogTitle>
            <DialogDescription>A generic example — point it at your provider and model. Keep your key on the server.</DialogDescription>
          </DialogHeader>
          <CodeBlock code={code} language="ts" />
        </DialogContent>
      </Dialog>
    </div>
  );
};

const PlaygroundPage = () => <ClientOnly fallback={<Skeleton className="m-4 h-[80dvh] rounded-card" />}><Playground /></ClientOnly>;

export default PlaygroundPage;
