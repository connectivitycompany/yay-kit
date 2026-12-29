"use client";

import { useRef, useState } from "react";
import { cn } from "@yaykit/ui";

/* A headline set in wooden type. Visitors can set a word of their own and pull a print. */
const inks = [{ name: "Red", hex: "#c8402e" }, { name: "Blue", hex: "#23527c" }, { name: "Green", hex: "#2f6b4f" }, { name: "Black", hex: "#23201d" }];
const woods = ["#dcb27c", "#cf9f64", "#e3bd8b", "#c6945a"];

const TypeTray = () => {
  const [text, setText] = useState("HELLO");
  const [ink, setInk] = useState(0);
  const [prints, setPrints] = useState<{ id: number; text: string; ink: number }[]>([]);
  const bed = useRef<HTMLDivElement>(null);
  const word = text.trim() || "HELLO";
  const pull = () => {
    setPrints((all) => [{ id: Date.now(), text: word, ink }, ...all].slice(0, 3));
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) bed.current?.animate({ scale: [1, 0.975, 1] }, { duration: 340, easing: "ease-out" });
  };
  return (
    <section className="overflow-hidden bg-[#efe4cf] px-5 py-16 text-[#23201d] sm:px-12 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h1 className="m-0 max-w-[14ch] font-display text-[clamp(2.25rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Say it in wood and ink</h1>
          <p className="m-0 max-w-[34ch] text-xl">Posters, menus and wedding invitations, printed by hand on a press from 1931.</p>
        </div>
        <div ref={bed} className="rounded-[10px] border-[14px] border-[#5b3a22] bg-[#3a2517] p-3 shadow-[0_18px_30px_-18px_rgb(0_0_0/0.6)] sm:p-5">
          <span className="sr-only" aria-live="polite">{word}</span>
          <div aria-hidden="true" className="flex min-h-[clamp(5rem,19vw,14rem)] items-stretch justify-center gap-[3px]">
            {[...word].map((c, i) => (
              <span key={`${i}${c}`} className="grid min-w-0 max-w-36 flex-1 place-items-center overflow-hidden rounded-[3px] font-display font-extrabold leading-none shadow-[inset_0_-6px_0_rgb(0_0_0/0.18),inset_0_3px_0_rgb(255_255_255/0.35)] transition-colors duration-300" style={{ background: c === " " ? "#4c3220" : woods[(c.charCodeAt(0) + i) % 4], color: inks[ink]!.hex, fontSize: `min(${88 / word.length}vw, 9rem)` }}>{c}</span>
            ))}
          </div>
        </div>
        <form className="flex flex-wrap items-end gap-5" onSubmit={(e) => { e.preventDefault(); pull(); }}>
          <label className="flex min-w-56 flex-1 flex-col gap-2 font-semibold">Set your own word<input value={text} maxLength={10} onChange={(e) => setText(e.target.value.toUpperCase())} className="h-13 rounded-[8px] border-2 border-[#23201d] bg-[#fffaf0] px-4 text-xl font-bold outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#23201d]" /></label>
          <div role="group" aria-label="Ink" className="flex gap-2">{inks.map((x, i) => <button key={x.name} type="button" aria-pressed={i === ink} aria-label={x.name} onClick={() => setInk(i)} className={cn("size-13 cursor-pointer rounded-full border-4 border-[#efe4cf] outline-2 outline-offset-0 transition-[outline-color] focus-visible:outline-4 focus-visible:outline-[#23201d]", i === ink ? "outline-[#23201d]" : "outline-transparent hover:outline-[#23201d]/40")} style={{ background: x.hex }} />)}</div>
          <button type="submit" className="h-13 cursor-pointer rounded-[8px] bg-[#23201d] px-7 text-lg font-bold text-[#fffaf0] transition-colors hover:bg-[#4a4139] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#23201d]">Pull a print</button>
        </form>
        <ul aria-label="Your prints" className="m-0 grid min-h-32 list-none gap-5 p-0 sm:grid-cols-3">
          {[0, 1, 2].map((i) => { const p = prints[i]; return <li key={p?.id ?? `empty-${i}`} className={cn("grid h-32 place-items-center overflow-hidden rounded-[3px] px-4", p ? "animate-yay-pop-in bg-[#fffdf6] shadow-[0_2px_0_rgb(0_0_0/0.12)] motion-reduce:animate-none" : "border-2 border-dashed border-[#23201d]/25")}>{p ? <span className="whitespace-nowrap font-display font-extrabold tracking-[-0.03em]" style={{ color: inks[p.ink]!.hex, fontSize: `min(3.500rem, ${17 / p.text.length + 0.6}rem)` }}>{p.text}</span> : null}</li>; })}
        </ul>
      </div>
    </section>
  );
};

export default TypeTray;
