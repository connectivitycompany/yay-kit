"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Button, Citation, ClientOnly, Drawer, DrawerContent, DrawerHeader, DrawerTitle, Message, MessageScroller, PromptInput,
  Skeleton, SourcePassage, StreamingText, SuggestionChips, Switch, toast,
} from "@yaykit/ui";
import { docs, find, suggestions, type Answer, type Cite } from "./_lib/kb";

type Msg =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "bot"; answer: Answer | null; blockedBy?: string; shown: number; done: boolean; vote: "up" | "down" | null };

const wordsOf = (a: Answer) => a.parts.filter((p): p is string => typeof p === "string").join("").split(/(?<=\s)/).length;

const Kb = () => {
  const [enabled, setEnabled] = useState(docs.map((d) => d.id));
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<{ cite: Cite; n: number } | null>(null);
  const [sheet, setSheet] = useState(false);
  const [srcOpen, setSrcOpen] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  const timers = useRef<number[]>([]);
  const nextId = useRef(1);
  const busy = msgs.some((m) => m.role === "bot" && !m.done);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const ask = (text: string) => {
    if (!text.trim() || busy) return;
    const res = find(text, enabled);
    const uid = nextId.current++;
    const bid = nextId.current++;
    setMsgs((m) => [...m, { id: uid, role: "user", text }, { id: bid, role: "bot", answer: res.answer, blockedBy: res.blockedBy, shown: 0, done: false, vote: null }]);
    setQ("");
    const total = res.answer ? wordsOf(res.answer) : 1;
    for (let i = 1; i <= total; i++) {
      timers.current.push(window.setTimeout(() => setMsgs((m) => m.map((x) => (x.id === bid && x.role === "bot" ? { ...x, shown: i, done: i === total } : x))), 500 + i * 45));
    }
  };
  const stop = () => {
    timers.current.forEach(clearTimeout);
    setMsgs((m) => m.map((x) => (x.role === "bot" && !x.done ? { ...x, done: true } : x)));
  };

  const showSource = (cite: Cite, n: number) => {
    setOpen({ cite, n });
    if (window.matchMedia("(max-width: 1023px)").matches) setSheet(true);
  };

  /** Renders the answer text up to `shown` words, with citation chips in place. */
  const renderAnswer = (a: Answer, shown: number, done: boolean) => {
    let left = shown;
    const out: ReactNode[] = [];
    a.parts.forEach((p, i) => {
      if (typeof p === "number") {
        if (left > 0 || done) {
          const c = a.cites[p - 1]!;
          const d = docs.find((x) => x.id === c.doc)!;
          out.push(<Citation key={i} index={p} source={{ title: d.title, site: d.sections[c.section]!.heading, snippet: c.quote }} />);
        }
        return;
      }
      const words = p.split(/(?<=\s)/);
      const take = done ? words.length : Math.min(words.length, Math.max(0, left));
      left -= words.length;
      if (take > 0) out.push(<span key={i}>{words.slice(0, take).join("")}</span>);
    });
    return out;
  };

  const source = open ? docs.find((d) => d.id === open.cite.doc)! : null;
  const passage = source && open ? (
    <SourcePassage
      index={open.n}
      icon={source.icon}
      title={source.title}
      location={`${source.sections[open.cite.section]!.heading} · updated ${source.updated}`}
      text={source.sections.map((s) => s.text).join("\n\n")}
      quote={open.cite.quote}
      onOpen={() => toast("Opens the full article in your help centre (demo)")}
      openLabel="Open article"
    />
  ) : null;

  return (
    <div className="grid h-dvh grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)_22rem] lg:grid-rows-1">
      <aside aria-label="Sources" className="flex flex-col gap-3 overflow-y-auto border-b border-line bg-surface p-4 lg:border-b-0 lg:border-e">
        <p className="m-0 font-display text-lg font-extrabold">Ask Lemon <span aria-hidden="true">🍋</span></p>
        <details open={srcOpen} onToggle={(e) => setSrcOpen(e.currentTarget.open)}>
          <summary className="cursor-pointer text-sm font-bold">Sources the assistant can use <span className="text-fg-muted">({enabled.length}/{docs.length})</span></summary>
          <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-2 rounded-[12px] p-2 text-sm hover:bg-sunken transition-colors">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-sunken">{d.icon}</span>
                <label htmlFor={`src-${d.id}`} className="flex min-w-0 flex-1 flex-col"><span className="truncate font-semibold">{d.title}</span><span className="text-xs text-fg-muted">Updated {d.updated}</span></label>
                <Switch id={`src-${d.id}`} checked={enabled.includes(d.id)} onCheckedChange={(c) => setEnabled((e) => (c ? [...e, d.id] : e.filter((x) => x !== d.id)))} />
              </li>
            ))}
          </ul>
          <Button size="sm" variant="ghost" className="mt-2" onClick={() => toast("Upload a PDF, a web page or a Notion export (demo)")}>＋ Add a source</Button>
        </details>
      </aside>

      <main className="flex min-h-0 flex-col">
        <MessageScroller label="Conversation" className="min-h-0 flex-1 px-4 py-4">
          {msgs.length === 0 ? (
            <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-10 text-center">
              <span aria-hidden="true" className="text-5xl">🍋</span>
              <h1 className="m-0 font-display text-2xl font-extrabold">How can we help?</h1>
              <p className="m-0 text-fg-muted">Answers come only from Lemon Studio's help articles, with the source for every claim. If it's not in there, we'll say so.</p>
              <SuggestionChips suggestions={suggestions} onSelect={ask} label="Try asking" />
            </div>
          ) : null}
          {msgs.map((m) =>
            m.role === "user" ? (
              <Message key={m.id} side="end" author="You" className="mb-3">{m.text}</Message>
            ) : (
              <Message key={m.id} author="Ask Lemon" avatar={<span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-accent">🍋</span>} className="mb-3">
                {m.answer ? (
                  <div className="flex flex-col gap-3">
                    <div aria-busy={!m.done || undefined} className="whitespace-pre-line">{renderAnswer(m.answer, m.shown, m.done)}{!m.done ? <span aria-hidden="true" className="ms-0.5 inline-block h-4 w-1.5 animate-pulse bg-fg align-middle motion-reduce:animate-none" /> : null}</div>
                    {m.done ? (
                      <>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="font-semibold text-fg-muted">Sources:</span>
                          {m.answer.cites.map((c, i) => {
                            const d = docs.find((x) => x.id === c.doc)!;
                            const on = open?.cite === c;
                            return (
                              <button key={i} type="button" aria-pressed={on} onClick={() => showSource(c, i + 1)} className="rounded-pill border-2 border-line px-2 py-0.5 font-semibold outline-none hover:border-fg aria-pressed:border-fg aria-pressed:bg-fg aria-pressed:text-canvas focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                                {i + 1} · {d.title}<span className="sr-only">, {d.sections[c.section]!.heading}</span>
                              </button>
                            );
                          })}
                        </div>
                        <div role="group" aria-label="Was this helpful?" className="flex items-center gap-1 text-xs text-fg-muted">
                          Helpful?
                          {(["up", "down"] as const).map((v) => (
                            <button key={v} type="button" aria-pressed={m.vote === v} onClick={() => { setMsgs((ms) => ms.map((x) => (x.id === m.id && x.role === "bot" ? { ...x, vote: x.vote === v ? null : v } : x))); if (v === "down") toast("Thanks — we'll improve this article"); }} className="grid size-8 place-items-center rounded-full outline-none hover:bg-sunken aria-pressed:bg-sunken focus-visible:outline-2 focus-visible:outline-focus transition-colors">
                              <span aria-hidden="true">{v === "up" ? "👍" : "👎"}</span><span className="sr-only">{v === "up" ? "Yes" : "No"}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <StreamingText text={m.blockedBy ? `The answer is in “${m.blockedBy}”, but that source is switched off, so I can't use it.` : "I couldn't find that in our help articles, so I won't guess."} streaming={!m.done} />
                    {m.done ? (
                      <div className="flex flex-wrap gap-2">
                        {m.blockedBy ? <Button size="sm" variant="paper" onClick={() => setEnabled(docs.map((d) => d.id))}>Turn all sources on</Button> : null}
                        <Button size="sm" variant="ghost" onClick={() => toast("A person will reply by email within a day (demo)")}>Ask a person</Button>
                      </div>
                    ) : null}
                  </div>
                )}
              </Message>
            ),
          )}
        </MessageScroller>
        <div className="border-t border-line p-3">
          <PromptInput label="Ask a question" placeholder="Ask about refunds, shipping, files…" value={q} onValueChange={setQ} onSubmit={ask} busy={busy} onStop={stop} />
          <p className="m-0 mt-1.5 text-center text-xs text-fg-muted">Answers can be wrong — check the source. (Demo: answers are scripted.)</p>
        </div>
      </main>

      <aside aria-label="Source" className="hidden min-h-0 flex-col gap-3 overflow-y-auto border-s border-line bg-surface p-4 lg:flex">
        {passage ?? <p className="m-0 text-sm text-fg-muted">Press a source under an answer to see the exact passage it came from.</p>}
      </aside>

      <Drawer open={sheet} onOpenChange={setSheet}>
        <DrawerContent side="bottom">
          <DrawerHeader><DrawerTitle>Source</DrawerTitle></DrawerHeader>
          <div className="max-h-[60dvh] overflow-y-auto p-4 pt-0">{passage}</div>
        </DrawerContent>
      </Drawer>
    </div>
  );
};

const KbPage = () => <ClientOnly fallback={<Skeleton className="m-4 h-[80dvh] rounded-card" />}><Kb /></ClientOnly>;

export default KbPage;
