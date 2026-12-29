"use client";

import { useState, type KeyboardEvent } from "react";
import { Button, cn } from "@yaykit/ui";

/* Case studies as records in a crate. Flip through; the front one plays. */
const records = [
  { who: "Halden Ferries", title: "Boarding in half the time", text: "One screen for the crew, one gate for the cars, and nobody shouting numbers.", year: "2026", bg: "#e4572e", art: <><circle cx="150" cy="150" r="98" fill="#f6c667" /><path d="M0 190q50-26 100 0t100 0 100 0v110H0z" fill="#17333d" /><path d="M86 172h128l-20 34H106z" fill="#fff6e3" /></> },
  { who: "Museu do Pão", title: "A museum you can smell", text: "Labels a child can read, an oven at the end, and a queue on rainy Tuesdays.", year: "2025", bg: "#2f6b5c", art: <><path d="M60 180c0-70 40-110 90-110s90 40 90 110z" fill="#d79c5e" /><path d="M110 92l-16 60M150 84v64M190 92l16 60" stroke="#fff1d6" strokeWidth="12" strokeLinecap="round" /><path d="M40 190h220v18H40z" fill="#fff6e3" /></> },
  { who: "Nine Trees", title: "Naming a forest", text: "A name, a stamp and one hundred and forty signposts that will outlive us.", year: "2025", bg: "#f0dfb8", art: <>{[60, 110, 160, 210, 250].map((x, i) => <path key={x} d={`M${x} ${70 + (i % 2) * 34}l34 150h-68z`} fill={["#2f6b4f", "#5c9a4d", "#24382f"][i % 3]} />)}<path d="M0 220h300v12H0z" fill="#8a5b36" /></> },
  { who: "Radio Lagoa", title: "Louder than the sea", text: "An identity that works on a van, a flag, a mug and the side of a boat.", year: "2024", bg: "#3b2a5e", art: <>{[104, 78, 52, 26].map((r, i) => <circle key={r} cx="150" cy="150" r={r} fill={["#c8285a", "#f3c33c", "#2f8f9b", "#fff6e3"][i]} />)}</> },
  { who: "Tante Emma", title: "The corner shop, online", text: "It knows your name, your usual, and that you're out of milk again.", year: "2024", bg: "#9ec5d6", art: <><path d="M60 130h180v110H60z" fill="#fff6e3" /><path d="M50 90h200v44a20 20 0 0 1-40 0 20 20 0 0 1-40 0 20 20 0 0 1-40 0 20 20 0 0 1-40 0 20 20 0 0 1-40 0z" fill="#c8402e" /><path d="M170 160h46v80h-46z" fill="#17333d" /><path d="M84 160h60v44H84z" fill="#f6c667" /></> },
];

const RecordCrate = () => {
  const [at, setAt] = useState(0);
  const n = records.length, r = records[at]!, go = (d: number) => setAt((at + d + n) % n);
  const keys = (e: KeyboardEvent) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(d); } };
  return (
    <section className="overflow-hidden bg-canvas px-5 py-20 text-fg sm:px-12 lg:py-28">
      <div role="group" aria-roledescription="carousel" aria-label="Our work" onKeyDown={keys} className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-12 lg:grid-cols-[minmax(0,30rem)_1fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-md pt-28">
          <div className="relative aspect-square [perspective:1200px]">
            <span aria-hidden="true" className="absolute inset-[4%] rounded-full bg-[repeating-radial-gradient(circle,#1d1a1a_0_3px,#2e2a2a_3px_4px)] transition-[translate] duration-600 ease-settle motion-reduce:transition-none max-sm:hidden" style={{ translate: "19% 0" }}><span className="absolute inset-[33%] grid place-items-center rounded-full" style={{ background: r.bg }}><span className="size-3 rounded-full bg-canvas" /></span></span>
            {records.map((x, i) => { const k = (i - at + n) % n, gone = k === n - 1; return <div key={x.who} aria-hidden="true" className="absolute inset-0 origin-bottom overflow-hidden rounded-[5px] shadow-[0_-1px_0_rgb(255_255_255/0.4),0_10px_24px_-10px_rgb(0_0_0/0.5)] transition-[transform,opacity] duration-600 ease-settle motion-reduce:transition-none" style={{ background: x.bg, zIndex: gone ? n + 1 : n - k, opacity: gone ? 0 : 1, pointerEvents: "none", transform: gone ? "rotateX(-64deg) translateY(30%)" : `translateY(${-k * 7.500}%) scale(${1 - k * 0.045})` }}><svg viewBox="0 0 300 300" className="size-full">{x.art}</svg></div>; })}
          </div>
          <div aria-hidden="true" className="relative z-10 -mt-24 h-32 rounded-[8px] bg-[#b98f5c] shadow-sticker"><span className="absolute inset-x-0 top-1/2 h-1 bg-[#8a6339]" /><span className="absolute left-1/2 top-4 h-7 w-24 -translate-x-1/2 rounded-pill bg-[#5d4125]" /></div>
        </div>
        <div>
          <h2 className="m-0 text-xl font-semibold text-fg-muted">From the crate</h2>
          <div aria-live="polite" className="min-h-72"><h3 className="m-0 mt-3 max-w-[12ch] font-display text-[clamp(2.25rem,5.5vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">{r.title}</h3><p className="m-0 mt-5 max-w-[38ch] text-xl">{r.text}</p><p className="m-0 mt-4 font-bold">{r.who}, {r.year}</p></div>
          <div className="mt-6 flex flex-wrap items-center gap-3"><Button variant="paper" size="lg" aria-label="Previous record" onClick={() => go(-1)}>←</Button><Button variant="paper" size="lg" aria-label="Next record" onClick={() => go(1)}>→</Button><div className="flex sm:ms-3">{records.map((x, i) => <button key={x.who} type="button" aria-label={x.who} aria-current={i === at || undefined} onClick={() => setAt(i)} className="grid size-9 cursor-pointer place-items-center rounded-full outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-focus"><span className={cn("h-2.5 rounded-pill transition-[width,background-color] duration-300", i === at ? "w-6 bg-fg" : "w-2.5 bg-fg-muted/50")} /></button>)}</div></div>
        </div>
      </div>
    </section>
  );
};

export default RecordCrate;
