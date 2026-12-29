"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, Input } from "@yaykit/ui";

/* A chat, passed as folded notes. New ones arrive folded: tap to open. */
const friend = "Ines";
const first: Note[] = [
  { id: 1, mine: false, text: "Is he still drawing the volcano?", open: true },
  { id: 2, mine: true, text: "It has legs now", open: true },
  { id: 3, mine: false, text: "Pass this on or I'll laugh out loud", open: false },
];
const replies = ["Volcanoes don't wear shoes", "Shh. He's looking at us", "Swap seats after lunch?", "I'm keeping this one forever", "You spelled lava wrong"];

type Note = { id: number; mine: boolean; text: string; open: boolean };

const PassingNotes = () => {
  const [notes, setNotes] = useState(first);
  const [draft, setDraft] = useState("");
  const [writing, setWriting] = useState(0);
  const said = useRef(0);
  const desk = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (!writing) return;
    const t = setTimeout(() => {
      const text = replies[said.current++ % replies.length]!;
      setNotes((n) => [...n, { id: Date.now(), mine: false, text, open: false }]);
      setWriting((w) => w - 1);
    }, 1600);
    return () => clearTimeout(t);
  }, [writing]);
  useEffect(() => {
    if (notes !== first) desk.current?.scrollTo({ top: desk.current.scrollHeight });
  }, [notes]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setNotes((n) => [...n, { id: Date.now(), mine: true, text, open: true }]);
    setDraft("");
    setWriting((w) => w + 1);
  };
  const folded = notes.filter((n) => !n.open).length;

  return (
    <div className="flex h-dvh flex-col bg-sunken text-fg">
      <header className="mx-auto flex w-full max-w-lg items-baseline justify-between gap-3 px-5 pb-3 pt-6">
        <h1 className="m-0 font-display text-3xl font-extrabold tracking-[-0.04em]">Notes with {friend}</h1>
        <p role="status" className="m-0 text-sm text-fg-muted">{writing ? `${friend} is writing` : folded ? `${folded} still folded` : "All read"}</p>
      </header>

      <ol ref={desk} tabIndex={0} aria-label="Notes" className="m-0 mx-auto flex w-full max-w-lg flex-1 list-none flex-col gap-4 overflow-y-auto px-5 py-4 outline-none focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-dashed focus-visible:outline-focus">
        {notes.map((n) => (
          <li key={n.id} className={`flex ${n.mine ? "justify-end" : "justify-start"}`}>
            {n.open ? (
              <p className={`relative m-0 max-w-[82%] origin-top animate-[unfold_320ms_ease-out] px-5 pb-5 pt-4 text-lg leading-7 shadow-sticker [overflow-wrap:anywhere] motion-reduce:animate-none ${n.mine ? "bg-accent text-on-accent" : "bg-surface"}`} style={{ clipPath: n.mine ? "polygon(0 0,100% 0,100% 100%,18px 100%,0 calc(100% - 18px))" : "polygon(0 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%)" }}>
                <span className="sr-only">{n.mine ? "You: " : `${friend}: `}</span>
                {n.text}
                <span aria-hidden="true" className={`absolute bottom-0 size-[18px] ${n.mine ? "left-0 bg-on-accent/25 [clip-path:polygon(0_0,100%_0,100%_100%)]" : "right-0 bg-fg/20 [clip-path:polygon(0_0,100%_0,0_100%)]"}`} />
              </p>
            ) : (
              <button type="button" onClick={() => setNotes((all) => all.map((x) => (x.id === n.id ? { ...x, open: true } : x)))} className="relative h-20 w-36 bg-surface shadow-sticker outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-offset-4 focus-visible:outline-focus">
                <svg viewBox="0 0 144 80" aria-hidden="true" className="absolute inset-0 size-full fill-none stroke-line" strokeWidth="2"><path d="M0 0 72 46 144 0M0 80 54 34M144 80 90 34" /></svg>
                <span className="relative mt-6 inline-block rounded-pill bg-primary px-3 py-0.5 font-display text-sm font-extrabold text-on-primary">Open<span className="sr-only"> the note from {friend}</span></span>
              </button>
            )}
          </li>
        ))}
      </ol>

      <form onSubmit={send} className="mx-auto flex w-full max-w-lg gap-2 px-5 pb-6 pt-3">
        <Input aria-label={`Write to ${friend}`} placeholder="Write small" autoComplete="off" value={draft} onChange={(e) => setDraft(e.target.value)} className="flex-1" />
        <Button type="submit" disabled={!draft.trim()}>Pass it</Button>
      </form>
      <style>{"@keyframes unfold{from{transform:scaleY(.15);opacity:.4}}"}</style>
    </div>
  );
};

export default PassingNotes;
