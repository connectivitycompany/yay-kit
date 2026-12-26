"use client";

import { useEffect, useRef, useState } from "react";
import { Button, useCalm } from "@yaykit/ui";

/* Voice messages on tape. The words light up as they're said. */
const tapes = [
  { id: 1, from: "Mum", when: "Today, 18:20", seconds: 9, says: "It's me. I found your blue jumper behind the piano. I'm not asking how it got there. Call me." },
  { id: 2, from: "Dentist", when: "Today, 14:05", seconds: 8, says: "Hello, your check-up is on Tuesday at nine. Please don't eat a whole onion before it this time." },
  { id: 3, from: "Jonas", when: "Yesterday, 23:48", seconds: 7, says: "Are you awake? I worked out the ending. The dog knew all along. Okay, goodnight." },
  { id: 4, from: "Bike shop", when: "Yesterday, 10:12", seconds: 8, says: "Your bike is ready. We also fixed the bell, because it was making everybody here sad." },
];

function Tape({ turn, live }: { turn: number; live: boolean }) {
  return (
    <svg viewBox="0 0 120 76" aria-hidden="true" className="w-24 shrink-0 sm:w-32">
      <rect width="120" height="76" rx="9" className={live ? "fill-on-primary" : "fill-fg"} />
      <rect x="10" y="9" width="100" height="42" rx="5" className={live ? "fill-accent" : "fill-canvas"} />
      <rect x="28" y="20" width="64" height="22" rx="11" className={live ? "fill-on-primary" : "fill-fg"} />
      {[40, 80].map((x) => (
        <g key={x} transform={`translate(${x} 31) rotate(${turn})`} className={live ? "stroke-primary" : "stroke-canvas"} strokeWidth="3" strokeLinecap="round">
          <path d="M-6 0H6M0-6V6" />
        </g>
      ))}
      <path d="M28 76l5-14h54l5 14Z" className={live ? "fill-accent" : "fill-fg-muted"} />
    </svg>
  );
}

export default function AnsweringMachine() {
  const ref = useRef<HTMLDivElement>(null);
  const calm = useCalm(ref);
  const [kept, setKept] = useState(tapes.map((t) => t.id));
  const [heard, setHeard] = useState([3, 4]);
  const [erased, setErased] = useState<number | null>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const tape = tapes.find((t) => t.id === playing);

  useEffect(() => {
    if (!tape) return;
    const id = setInterval(() => setTime((s) => s + 0.1), 100);
    return () => clearInterval(id);
  }, [tape]);
  useEffect(() => {
    if (tape && time >= tape.seconds) {
      setHeard((h) => [...new Set([...h, tape.id])]);
      setPlaying(null);
    }
  }, [tape, time]);

  const list = tapes.filter((t) => kept.includes(t.id));
  const fresh = list.filter((t) => !heard.includes(t.id)).length;
  const press = (id: number) => {
    setTime(0);
    setPlaying(playing === id ? null : id);
  };
  return (
    <div ref={ref} className="min-h-dvh bg-sunken px-4 py-8 text-fg sm:px-10 sm:py-12">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <header className="flex items-center gap-5">
          <span aria-hidden="true" className="grid h-24 min-w-20 place-items-center rounded-[16px] bg-fg px-4 font-mono text-6xl font-bold text-canvas tabular-nums">{fresh}</span>
          <h1 className="m-0 font-display text-3xl font-extrabold leading-none tracking-[-0.04em] sm:text-5xl"><span className="sr-only">{fresh} </span>{fresh === 1 ? "new message" : fresh ? "new messages" : "No new messages"}</h1>
        </header>
        <div role="status" className="flex min-h-11 items-center gap-3">
          {erased ? <>Erased the one from {tapes.find((t) => t.id === erased)!.from}. <Button size="sm" variant="ghost" onClick={() => { setKept((k) => [...k, erased]); setErased(null); }}>Undo</Button></> : <span className="text-fg-muted">{list.length ? "Press play. They're all short." : "The tape is blank."}</span>}
        </div>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {list.map((t) => {
            const live = playing === t.id;
            const words = t.says.split(" ");
            const said = live ? (time / t.seconds) * words.length : heard.includes(t.id) ? words.length : 0;
            return (
              <li key={t.id} className={`flex flex-col gap-4 rounded-[22px] p-4 transition-colors duration-300 sm:p-5 ${live ? "bg-primary text-on-primary" : "bg-surface"}`}>
                <div className="flex items-center gap-4">
                  <Tape live={live} turn={live && !calm ? Math.round(time * 160) : 0} />
                  <div className="min-w-0 flex-1">
                    <h2 className="m-0 font-display text-xl font-extrabold">{t.from}{heard.includes(t.id) ? null : <span className={`ms-2 inline-block size-2.5 rounded-full align-middle ${live ? "bg-on-primary" : "bg-accent"}`}><span className="sr-only">new</span></span>}</h2>
                    <p className={`m-0 text-sm ${live ? "" : "text-fg-muted"}`}>{t.when}</p>
                  </div>
                  <Button variant={live ? "sunny" : "solid"} className="w-20 px-0" onClick={() => press(t.id)}>{live ? "Stop" : "Play"}<span className="sr-only"> message from {t.from}</span></Button>
                </div>
                {live || heard.includes(t.id) ? (
                  <div className="flex items-end justify-between gap-3">
                    <p className="m-0 text-lg leading-snug">{words.map((w, i) => <span key={i} className={`transition-opacity duration-300 ${i < said ? "" : "opacity-80"}`}>{w} </span>)}</p>
                    {live ? null : <Button size="sm" variant="ghost" onClick={() => { setKept((k) => k.filter((x) => x !== t.id)); setErased(t.id); }}>Erase<span className="sr-only"> message from {t.from}</span></Button>}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
