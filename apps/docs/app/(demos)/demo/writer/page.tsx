"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button, ClientOnly, InlineSuggestion, Skeleton, StreamingText, toast } from "@yaykit/ui";
import { actions, continuations, rewrite, seedDoc, type Action } from "./_lib/rewrite";

const KEY = "writer-doc";
type Pending = { action: Action; start: number; end: number; original: string; suggestion: string; attempt: number; busy: boolean };

const stats = (text: string) => {
  const words = text.match(/\b[\w'’-]+\b/g) ?? [];
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 1);
  const long = sentences.filter((s) => (s.match(/\b[\w'’-]+\b/g) ?? []).length > 25);
  const fillers = (text.match(/\b(very|really|just|actually|basically|quite)\b/gi) ?? []).length;
  const avg = sentences.length ? Math.round(words.length / sentences.length) : 0;
  return { words: words.length, sentences: sentences.length, long, fillers, avg, minutes: Math.max(1, Math.round(words.length / 220)) };
};

const Writer = () => {
  const [title, setTitle] = useState("New opening hours");
  const [doc, setDoc] = useState(seedDoc);
  const [loaded, setLoaded] = useState(false);
  const [sel, setSel] = useState<[number, number]>([0, 0]);
  const [pending, setPending] = useState<Pending | null>(null);
  const [cont, setCont] = useState<{ text: string; full: string; streaming: boolean } | null>(null);
  const [said, setSaid] = useState("");
  const area = useRef<HTMLTextAreaElement>(null);
  const timers = useRef<number[]>([]);
  const contIdx = useRef(0);

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (s) { setDoc(s.doc); setTitle(s.title); }
    } catch {}
    setLoaded(true);
    return () => timers.current.forEach(clearTimeout);
  }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify({ doc, title })); }, [doc, title, loaded]);

  const s = useMemo(() => stats(doc), [doc]);
  const hasSel = sel[1] > sel[0];

  /** The selection, or the paragraph the cursor is in. */
  const target = (): [number, number] => {
    // read it from the textarea: it keeps its selection after a toolbar click
    const el = area.current;
    const a = el?.selectionStart ?? sel[0];
    const b = el?.selectionEnd ?? sel[1];
    if (b > a) return [a, b];
    const before = a > 0 ? doc.lastIndexOf("\n\n", a - 1) : -1;
    const after = doc.indexOf("\n\n", a);
    return [before < 0 ? 0 : before + 2, after < 0 ? doc.length : after];
  };

  const run = (action: Action, attempt = 0, range?: [number, number]) => {
    const [a, b] = range ?? target();
    const original = doc.slice(a, b);
    if (!original.trim()) return toast("Put the cursor in a paragraph or select some text first");
    setPending({ action, start: a, end: b, original, suggestion: original, attempt, busy: true });
    setSaid(`Writing a ${actions.find((x) => x.id === action)!.label.toLowerCase()} version…`);
    timers.current.push(window.setTimeout(() => {
      const suggestion = rewrite(original, action, attempt);
      setPending({ action, start: a, end: b, original, suggestion, attempt, busy: false });
      setSaid(suggestion === original ? "No changes needed." : "Suggestion ready. Review it below the toolbar.");
    }, 650));
  };

  const accept = () => {
    if (!pending) return;
    const next = doc.slice(0, pending.start) + pending.suggestion + doc.slice(pending.end);
    setDoc(next);
    setPending(null);
    setSaid("Change accepted.");
    requestAnimationFrame(() => {
      const el = area.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(pending.start, pending.start + pending.suggestion.length);
    });
  };

  const continueWriting = () => {
    const full = continuations[contIdx.current++ % continuations.length]!;
    const words = full.split(" ");
    setCont({ text: "", full, streaming: true });
    words.forEach((_, i) =>
      timers.current.push(window.setTimeout(() => setCont((c) => (c ? { ...c, text: words.slice(0, i + 1).join(" "), streaming: i < words.length - 1 } : c)), 60 * (i + 1))),
    );
  };

  const selectRange = (a: number, b: number) => {
    const el = area.current;
    if (!el) return;
    el.focus();
    el.setSelectionRange(a, b);
    setSel([a, b]);
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_20rem]">
      <main className="flex min-w-0 flex-col">
        <h1 className="sr-only">Quill writing</h1>
        <header className="sticky top-0 z-10 flex flex-col gap-2 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <p className="m-0 font-display text-lg font-extrabold"><span aria-hidden="true">🪶 </span>Quill</p>
            <span className="ms-auto text-xs text-fg-muted">Saved in this browser</span>
          </div>
          <div role="toolbar" aria-label="Writing help" aria-describedby="tb-hint" className="flex flex-wrap items-center gap-1.5">
            {actions.map((a) => (
              <button key={a.id} type="button" disabled={pending?.busy} onClick={() => run(a.id)} className="rounded-pill border-2 border-line bg-surface px-3 py-1 text-sm font-semibold outline-none hover:border-fg disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus transition">
                {a.label}
              </button>
            ))}
            <Button size="sm" variant="ghost" onClick={continueWriting} disabled={!!cont?.streaming}>✨ Continue writing</Button>
          </div>
          <p id="tb-hint" className="m-0 text-xs text-fg-muted">{hasSel ? `Works on your selection (${doc.slice(sel[0], sel[1]).split(/\s+/).filter(Boolean).length} words).` : "Works on the paragraph your cursor is in — or select some text."}</p>
        </header>

        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-8">
          {pending ? (
            <InlineSuggestion
              label={actions.find((a) => a.id === pending.action)!.label}
              original={pending.original}
              suggestion={pending.suggestion}
              busy={pending.busy}
              onAccept={accept}
              onReject={() => { setPending(null); setSaid("Suggestion dismissed."); area.current?.focus(); }}
              onRetry={() => run(pending.action, pending.attempt + 1, [pending.start, pending.end])}
            />
          ) : null}
          <label htmlFor="doc-title" className="sr-only">Title</label>
          <input id="doc-title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-transparent font-display text-4xl font-extrabold outline-none focus-visible:underline focus-visible:decoration-focus" />
          <label htmlFor="doc" className="sr-only">Document</label>
          <textarea
            id="doc"
            ref={area}
            value={doc}
            onChange={(e) => { setDoc(e.target.value); if (pending) setPending(null); }}
            onSelect={(e) => setSel([e.currentTarget.selectionStart, e.currentTarget.selectionEnd])}
            spellCheck
            className="field-sizing-content min-h-[50dvh] w-full resize-none bg-transparent font-serif text-lg leading-[1.8] outline-none"
          />
          {cont ? (
            <div className="flex flex-col gap-3 rounded-card border-2 border-dashed border-primary/60 p-4">
              <p className="m-0 text-xs font-bold uppercase tracking-[0.1em] text-fg-muted">Suggested next paragraph</p>
              <StreamingText className="font-serif text-lg leading-[1.8]" text={cont.text} streaming={cont.streaming} />
              <div className="flex gap-2">
                <Button size="sm" disabled={cont.streaming} onClick={() => { setDoc((d) => `${d.trimEnd()}\n\n${cont.full}`); setCont(null); toast.success("Paragraph added"); }}>Add it</Button>
                <Button size="sm" variant="ghost" onClick={() => { timers.current.forEach(clearTimeout); setCont(null); }}>Discard</Button>
              </div>
            </div>
          ) : null}
        </div>
      </main>

      <aside aria-label="Writing stats and checks" className="flex flex-col gap-5 border-t border-line bg-surface p-5 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-s lg:border-t-0">
        <section aria-labelledby="st" className="flex flex-col gap-2">
          <h2 id="st" className="m-0 text-sm font-bold">At a glance</h2>
          <dl className="m-0 grid grid-cols-2 gap-2 text-sm">
            {[["Words", s.words], ["Reading", `${s.minutes} min`], ["Sentences", s.sentences], ["Avg sentence", `${s.avg} words`]].map(([k, v]) => (
              <div key={k} className="rounded-[12px] bg-sunken p-2.5"><dt className="text-xs text-fg-muted">{k}</dt><dd className="m-0 font-display text-lg font-bold tabular-nums">{v}</dd></div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="ck" className="flex flex-col gap-2">
          <h2 id="ck" className="m-0 text-sm font-bold">Checks</h2>
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            {s.long.length === 0 && s.fillers === 0 ? <li className="text-success">✓ Nothing to fix. Nice.</li> : null}
            {s.long.map((x, i) => {
              const at = doc.indexOf(x.trim());
              return (
                <li key={i} className="flex flex-col gap-1 rounded-[12px] border-2 border-line p-2.5">
                  <span><strong>Long sentence</strong> · {(x.match(/\b[\w'’-]+\b/g) ?? []).length} words</span>
                  <span className="line-clamp-2 text-fg-muted">“{x.trim()}”</span>
                  <span className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={() => selectRange(at, at + x.trim().length)}>Select it</Button>
                    <Button size="sm" variant="paper" onClick={() => run("clearer", 0, [at, at + x.trim().length])}>Make clearer</Button>
                  </span>
                </li>
              );
            })}
            {s.fillers ? (
              <li className="flex flex-col gap-1 rounded-[12px] border-2 border-line p-2.5">
                <span><strong>Filler words</strong> · {s.fillers} (“very”, “really”…)</span>
                <Button size="sm" variant="paper" className="self-start" onClick={() => run("shorter", 0, [0, doc.length])}>Trim them all</Button>
              </li>
            ) : null}
          </ul>
        </section>
        <Button variant="ghost" className="mt-auto self-start" onClick={() => { setDoc(seedDoc); setTitle("New opening hours"); setPending(null); setCont(null); }}>Reset demo text</Button>
      </aside>
      <p role="status" className="sr-only">{said}</p>
    </div>
  );
};

const WriterPage = () => <ClientOnly fallback={<Skeleton className="m-6 h-[80dvh] rounded-card" />}><Writer /></ClientOnly>;

export default WriterPage;
