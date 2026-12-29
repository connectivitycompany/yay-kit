"use client";

import { useEffect, useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Reviews left on the machine. Press play and the words come in as if spoken; swap in real recordings if you have them. */
const messages = [
  { from: "Aino, florist", when: "Mon 08:12", said: "Hi, it's Aino. The van came at seven, like you said. Seven! I'd only just put the kettle on. Anyway. Thank you." },
  { from: "Rui, two cafés", when: "Tue 17:40", said: "This is not a complaint. I wanted to say the oat milk was right this time, and that somebody drew a cow on the box." },
  { from: "Unknown number", when: "Wed 23:05", said: "I'm calling from my competitor's phone. Do you deliver to him too? You do. Fine. Put me first." },
];

const AnsweringMachine = () => {
  const [at, setAt] = useState(0);
  const [heard, setHeard] = useState(0);
  const [playing, setPlaying] = useState(false);
  const words = messages[at]!.said.split(" ");
  useEffect(() => {
    if (!playing) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setHeard(words.length); setPlaying(false); return; }
    const t = setInterval(() => setHeard((h) => { if (h + 1 >= words.length) setPlaying(false); return Math.min(words.length, h + 1); }), 230);
    return () => clearInterval(t);
  }, [playing, words.length]);
  const play = (i: number) => {
    setAt(i);
    setHeard(0);
    setPlaying(true);
  };
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="rounded-[26px] bg-fg p-5 text-canvas shadow-sticker-lift sm:p-7">
          <div className="flex items-center justify-between gap-4 rounded-[14px] bg-canvas/12 px-5 py-4 font-mono">
            <span className="text-5xl font-bold tabular-nums sm:text-6xl">{String(at + 1).padStart(2, "0")}</span>
            <span aria-hidden="true" className="flex h-12 items-center gap-1">{Array.from({ length: 14 }, (_, i) => <span key={i} className={cn("w-1.5 rounded-full bg-canvas transition-[height] duration-200 motion-reduce:transition-none", !playing && "opacity-60")} style={{ height: playing ? 6 + ((i * 17 + heard * 23) % 40) : 6 }} />)}</span>
          </div>
          <ul className="m-0 mt-5 flex list-none flex-col gap-2 p-0">
            {messages.map((m, i) => (
              <li key={m.from}>
                <button type="button" aria-pressed={at === i} onClick={() => play(i)} className={cn("flex w-full items-center gap-4 rounded-[14px] px-4 py-3 text-start outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-canvas", at === i ? "bg-accent text-on-accent" : "hover:bg-canvas/12")}>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 shrink-0" fill="currentColor"><path d="M7 4.500v15l13-7.500z" /></svg>
                  <span className="flex min-w-0 flex-1 flex-wrap justify-between gap-x-4"><span className="font-semibold">{m.from}</span><span className="tabular-nums">{m.when}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col items-start gap-8">
          <h2 className="m-0 font-display text-[clamp(2.25rem,5vw,3.75rem)] font-extrabold leading-[0.98] tracking-[-0.045em]">You have three new messages</h2>
          <blockquote className="m-0 min-h-[13.500rem] sm:min-h-44">
            <p className="sr-only" aria-live="polite">{messages[at]!.said}</p>
            <p aria-hidden="true" className="m-0 max-w-[34ch] text-2xl leading-snug sm:text-3xl">{words.map((w, i) => <span key={i} className={cn("transition-colors duration-200", playing && i >= heard ? "text-fg-muted/30" : "text-fg")}>{w} </span>)}</p>
          </blockquote>
          <Button size="lg" onClick={() => (playing ? setPlaying(false) : play(at))}>{playing ? "Stop" : "Play it"}</Button>
        </div>
      </div>
    </section>
  );
};

export default AnsweringMachine;
