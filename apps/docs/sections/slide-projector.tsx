"use client";

import { useState } from "react";
import { Button, cn } from "@yaykit/ui";

/* Your story in holiday slides, on the living-room wall. Put your own photos in the frames. */
const slides = [
  { year: 1998, text: "Grandad's garage. The van didn't start, so the first customers came to us.", art: <><path d="M0 0h400v270H0z" fill="#f0b56b" /><path d="M0 200h400v70H0z" fill="#8a5a3a" /><path d="M70 90h260v120H70z" fill="#d8d2c4" /><path d="M50 96 200 34l150 62z" fill="#a34a34" /><path d="M120 126h150v70H120z" fill="#3b6f8a" /><path d="M210 138h44v24h-44z" fill="#cfe6ee" /><circle cx="150" cy="198" r="16" fill="#2b2623" /><circle cx="240" cy="198" r="16" fill="#2b2623" /></> },
  { year: 2007, text: "Our first real sign. It says OPEN FOR BUISNESS and we never fixed it.", art: <><path d="M0 0h400v270H0z" fill="#9cc7c0" /><path d="M0 220h400v50H0z" fill="#6f7f78" /><path d="M80 60h240v160H80z" fill="#c4643f" /><path d="M96 74h208v40H96z" fill="#fff6dc" /><text x="200" y="102" textAnchor="middle" fontSize="19" fontWeight="800" fill="#2b2623" fontFamily="var(--font-display)">OPEN FOR BUISNESS</text><path d="M108 132h76v66h-76zM216 132h76v88h-76z" fill="#fbe3a0" /></> },
  { year: 2016, text: "Forty people at the summer party. Somebody brought a goat. We hired them.", art: <><path d="M0 0h400v270H0z" fill="#f2cf7a" /><circle cx="318" cy="62" r="30" fill="#fff3cf" /><path d="M0 190c90-34 210-30 400 0v80H0z" fill="#6b9a63" /><path d="M40 60q80 40 160 0t160 0" fill="none" stroke="#a34a34" strokeWidth="3" /><path d="M80 78l10 18 10-14M150 74l10 18 10-20M240 70l10 20 10-16" fill="#c4513a" /><path d="M150 158h74l14-26 16 8-10 28v24h-10v26h-10v-26h-50v26h-10v-26h-10z" fill="#fffdf7" /><path d="M240 130l-4-20M250 132l4-20" stroke="#6b4a2f" strokeWidth="5" strokeLinecap="round" /></> },
  { year: 2026, text: "Same garage, more vans. Grandad still checks the oil.", art: <><path d="M0 0h400v270H0z" fill="#8fb6d9" /><path d="M0 196h400v74H0z" fill="#59636e" />{[24, 148, 272].map((x) => <g key={x} transform={`translate(${x} 0)`}><path d="M0 126h70l28 28v44H0z" fill="#e2ab35" /><path d="M62 134l22 22H62z" fill="#dff0f7" /><circle cx="24" cy="200" r="13" fill="#2b2623" /><circle cx="76" cy="200" r="13" fill="#2b2623" /></g>)}</> },
];

const SlideProjector = () => {
  const [at, setAt] = useState(0);
  const s = slides[at]!, go = (d: number) => setAt((at + d + slides.length) % slides.length);
  return (
    <section className="overflow-hidden bg-[#2a2320] px-5 py-20 text-[#fbf3e2] sm:px-12 lg:py-28">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-8">
        <h2 className="m-0 max-w-[16ch] text-center font-display text-[clamp(2.25rem,6vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.05em]">Sit down, we&apos;ll show you the slides</h2>
        <div className="relative w-full max-w-3xl bg-[#fffaf0] p-[4%] shadow-[0_0_90px_10px_rgb(255_236_190/0.28)]">
          <svg key={at} viewBox="0 0 400 270" role="img" aria-label={`Slide from ${s.year}`} className="block w-full rounded-[10px] animate-[yay-slide_420ms_ease-out] motion-reduce:animate-none">{s.art}</svg>
          <style>{"@keyframes yay-slide{0%{opacity:0;translate:0 -8%;filter:blur(6px)}60%{filter:blur(4px)}}"}</style>
        </div>
        <p aria-live="polite" className="m-0 min-h-24 max-w-[44ch] text-center text-xl sm:min-h-16"><strong className="font-display tabular-nums">{s.year}.</strong> {s.text}</p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button variant="paper" onClick={() => go(-1)}>Back</Button>
          <div role="group" aria-label="Slides" className="flex max-sm:order-first max-sm:w-full max-sm:justify-center">
            {slides.map((x, i) => <button key={x.year} type="button" aria-label={String(x.year)} aria-pressed={at === i} onClick={() => setAt(i)} className="grid size-9 cursor-pointer place-items-center border-0 bg-transparent p-0 outline-none focus-visible:outline-3 focus-visible:outline-dashed focus-visible:outline-[#fbf3e2]"><span className={cn("h-6 w-1.5 rounded-full", at === i ? "bg-[#ffcf5c]" : "bg-[#fbf3e2]/40")} /></button>)}
          </div>
          <Button onClick={() => go(1)}>Next slide</Button>
        </div>
      </div>
    </section>
  );
};

export default SlideProjector;
