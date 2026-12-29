"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@yaykit/ui";

/* Who you are, as a crossword. Pick a clue and it fills itself in. */
const words = [
  { id: 1, word: "BREAD", row: 2, col: 0, down: false, clue: "What we do, mostly at four in the morning.", more: "Six loaves, no more. We'd rather sell out than bake too many." },
  { id: 2, word: "REPAIR", row: 2, col: 1, down: true, clue: "What we'd rather do than replace.", more: "The oven is from 1974. We know every screw in it by name." },
  { id: 3, word: "DOORS", row: 2, col: 4, down: true, clue: "They open at seven.", more: "And they're usually unlocked at ten to, if you look cold." },
  { id: 4, word: "FRIENDS", row: 5, col: 0, down: false, clue: "How the four of us started.", more: "Still are. Two of us even got married." },
  { id: 5, word: "FLOUR", row: 0, col: 3, down: true, clue: "Milled eleven kilometres from here.", more: "By Joana, who also picks the grain, and the arguments." },
  { id: 6, word: "ROSE", row: 7, col: 1, down: false, clue: "The name above the door.", more: "Our first customer. She still gets the end piece." },
];
const cells = words.flatMap((w) => [...w.word].map((c, i) => ({ key: `${w.row + (w.down ? i : 0)}-${w.col + (w.down ? 0 : i)}`, c, w: w.id, i })));

const Crossword = () => {
  const [found, setFound] = useState<Record<number, number>>({ 1: 5 });
  const [now, setNow] = useState(1);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  const solve = (id: number) => {
    const w = words.find((x) => x.id === id)!;
    clearInterval(timer.current);
    // finish a word that was still being written
    setFound((f) => ({ ...f, ...Object.fromEntries(Object.keys(f).map((k) => [k, 9])) }));
    setNow(id);
    if ((found[id] ?? 0) >= w.word.length || matchMedia("(prefers-reduced-motion: reduce)").matches) { setFound((f) => ({ ...f, [id]: 9 })); return; }
    let n = 0;
    timer.current = setInterval(() => { n++; setFound((f) => ({ ...f, [id]: n })); if (n >= w.word.length) clearInterval(timer.current); }, 110);
  };
  const at = words.find((w) => w.id === now)!;
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[minmax(0,30rem)_1fr] lg:gap-20">
        <div>
          <div role="img" aria-label={`Crossword. Filled in: ${words.filter((w) => found[w.id]).map((w) => w.word.toLowerCase()).join(", ")}`} className="grid grid-cols-7 gap-1 bg-fg p-1">
            {Array.from({ length: 56 }, (_, i) => {
              const key = `${Math.floor(i / 7)}-${i % 7}`, here = cells.filter((c) => c.key === key), first = words.find((w) => `${w.row}-${w.col}` === key);
              if (!here.length) return <span key={key} className="aspect-square" />;
              const lit = here.some((c) => c.w === now), show = here.some((c) => (found[c.w] ?? 0) > c.i);
              return <span key={key} className={cn("relative grid aspect-square place-items-center font-display text-[clamp(1.25rem,5vw,2.25rem)] font-extrabold transition-colors duration-300", lit ? "bg-accent text-on-accent" : "bg-surface")}>{first ? <span className="absolute start-1 top-0.5 font-body text-xs font-semibold">{first.id}</span> : null}<span className={cn("transition-[opacity,scale] duration-300 motion-reduce:transition-none", show ? "opacity-100" : "scale-50 opacity-0")}>{here[0]!.c}</span></span>;
            })}
          </div>
        </div>
        <div>
          <h2 className="m-0 max-w-[12ch] font-display text-[clamp(2.25rem,5.5vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Us, in six words</h2>
          <ol className="m-0 mt-8 list-none border-t-2 border-line p-0">
            {words.map((w) => (
              <li key={w.id} className="border-b-2 border-line">
                <button type="button" aria-expanded={now === w.id} onClick={() => solve(w.id)} className="grid w-full cursor-pointer grid-cols-[2rem_1fr_auto] items-baseline gap-2 rounded-[8px] py-3.5 text-start text-lg outline-none transition-colors hover:text-primary focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"><strong className="font-display">{w.id}</strong><span className="font-semibold">{w.clue}</span><span className="text-fg-muted">{w.down ? "down" : "across"}</span></button>
                {now === w.id ? <p className="m-0 pb-4 ps-10 text-lg text-fg-muted"><span className="sr-only">{at.word.toLowerCase()}. </span>{w.more}</p> : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Crossword;
