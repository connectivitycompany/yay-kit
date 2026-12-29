"use client";

import { useEffect, useRef, useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* A gift finder. Move the claw, let it drop, and read about what you caught. */
const prizes = [
  { name: "Bear", price: "€24", text: "Knitted in Porto. Listens well.", art: <><circle cx="16" cy="16" r="10" /><circle cx="48" cy="16" r="10" /><circle cx="32" cy="34" r="25" /><circle cx="24" cy="31" r="3" fill="#23201d" /><circle cx="40" cy="31" r="3" fill="#23201d" /><ellipse cx="32" cy="43" rx="10" ry="8" fill="#f3dcc0" /><path d="M28 40h8l-4 5z" fill="#23201d" /></>, bg: "#a9713f" },
  { name: "Tin robot", price: "€38", text: "Walks for a minute, then thinks for a while.", art: <><path d="M30 0h4v12h-4z" /><circle cx="32" cy="3" r="5" /><rect x="8" y="12" width="48" height="46" rx="6" /><rect x="15" y="21" width="34" height="14" rx="4" fill="#23201d" /><circle cx="24" cy="28" r="4" fill="#ffd166" /><circle cx="40" cy="28" r="4" fill="#ffd166" /><path d="M20 46h24" stroke="#23201d" strokeWidth="5" strokeDasharray="4 3" /></>, bg: "#5b8fb0" },
  { name: "Rubber duck", price: "€9", text: "Solves problems if you explain them out loud.", art: <><path d="M6 36c10 4 16-2 18-6a16 16 0 1 1 24-2c8 4 12 10 10 18-3 11-16 13-28 13S4 52 6 36z" /><circle cx="42" cy="18" r="3" fill="#23201d" /><path d="M51 20l12 3-11 6z" fill="#e2722b" /></>, bg: "#f2bd32" },
  { name: "Space ball", price: "€14", text: "Glows after an hour on the windowsill.", art: <><circle cx="32" cy="32" r="26" /><path d="M7 26q25 14 50 0M9 44q23-12 46 0" stroke="#fff" strokeWidth="4" fill="none" /></>, bg: "#7a5aa8" },
  { name: "Cactus", price: "€18", text: "Felt. You can hug this one.", art: <><path d="M24 58V14a8 8 0 0 1 16 0v44zM10 22a5 5 0 0 1 10 0v8h6v9H15a5 5 0 0 1-5-5zM54 28a5 5 0 0 0-10 0v6h-6v9h11a5 5 0 0 0 5-5z" /><path d="M20 50h24l-3 13H23z" fill="#c8553d" /></>, bg: "#4b8a57" },
];
const spot = (i: number) => 14 + i * 18;

const ClawMachine = () => {
  const [x, setX] = useState(2);
  const [y, setY] = useState(0);
  const [held, setHeld] = useState(false);
  const [won, setWon] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const drop = () => {
    if (busy) return;
    setWon(null);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setWon(x); return; }
    setBusy(true);
    setY(1);
    timers.current = [setTimeout(() => setHeld(true), 800), setTimeout(() => setY(0), 1050), setTimeout(() => { setWon(x); setHeld(false); setBusy(false); }, 2000)];
  };
  const p = won === null ? null : prizes[won]!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div className="rounded-[26px] bg-[#c8402e] p-4 shadow-sticker-lift sm:p-6">
          <div className="mb-4 text-center font-display text-2xl font-extrabold text-[#fff3d6]">Lucky Claw</div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-[#fbe6bd] shadow-[inset_0_0_0_5px_#7d2218]">
            <span aria-hidden="true" className="absolute inset-x-0 top-5 h-2 bg-[#7b838b]" />
            <div aria-hidden="true" className="absolute top-3 w-0 transition-[left] duration-500 ease-in-out motion-reduce:transition-none" style={{ left: `${spot(x)}%` }}>
              <span className="absolute -left-5 h-6 w-10 rounded-[5px] bg-[#4b5259]" />
              <span className={cn("absolute -left-0.5 top-5 w-1 bg-[#7b838b] transition-[height] duration-800 ease-in-out motion-reduce:transition-none", y ? "h-[clamp(5.5rem,17vw,9rem)]" : "h-8")} />
              <span className={cn("absolute -left-9 top-5 block w-18 transition-[translate] duration-800 ease-in-out motion-reduce:transition-none", y ? "translate-y-[clamp(5.25rem,16.500vw,8.75rem)]" : "translate-y-7")}>
                <svg viewBox="0 0 72 60" fill="none" stroke="#4b5259" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><circle cx="36" cy="8" r="7" fill="#4b5259" /><path className="transition-[d] duration-200" d={held ? "M30 12C14 20 12 36 22 50M42 12c16 8 18 24 8 38M36 14v16" : "M30 12C10 18 4 34 6 50M42 12c20 6 26 22 24 38M36 14v16"} /></svg>
                {held ? <svg viewBox="0 0 64 64" className="absolute inset-x-1 top-6" fill={prizes[x]!.bg}>{prizes[x]!.art}</svg> : null}
              </span>
            </div>
            {prizes.map((q, i) => <svg key={q.name} aria-hidden="true" viewBox="0 0 64 64" className={cn("absolute bottom-3 w-[16%] -translate-x-1/2 transition-opacity duration-200", ((held && i === x) || won === i) && "opacity-0")} style={{ left: `${spot(i)}%`, rotate: `${[-8, 6, -4, 0, 5][i]}deg` }} fill={q.bg}>{q.art}</svg>)}
          </div>
          <div className="mt-5 flex items-center justify-center gap-3">
            <Button variant="paper" size="lg" aria-label="Move left" aria-disabled={busy || x === 0 || undefined} onClick={() => !busy && setX(Math.max(0, x - 1))}>←</Button>
            <Button variant="sunny" size="lg" aria-disabled={busy || undefined} onClick={drop}>Drop</Button>
            <Button variant="paper" size="lg" aria-label="Move right" aria-disabled={busy || x === prizes.length - 1 || undefined} onClick={() => !busy && setX(Math.min(prizes.length - 1, x + 1))}>→</Button>
          </div>
          <span aria-live="polite" className="sr-only">Over the {prizes[x]!.name.toLowerCase()}</span>
        </div>
        <div>
          <h2 className="m-0 max-w-[11ch] font-display text-[clamp(2.25rem,5.5vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Can&apos;t choose? Let the claw.</h2>
          <div aria-live="polite" className="mt-8 min-h-44">{p ? <><p className="m-0 flex items-baseline gap-4 font-display text-3xl font-extrabold">{p.name}<span className="text-xl text-fg-muted">{p.price}</span></p><p className="m-0 mt-2 max-w-[34ch] text-xl">{p.text}</p><Button className="mt-5" asChild><a href="#basket">Take it home</a></Button></> : <p className="m-0 max-w-[34ch] text-xl text-fg-muted">Five toys under forty euros. This machine lets you win every time.</p>}</div>
        </div>
      </div>
    </section>
  );
};

export default ClawMachine;
